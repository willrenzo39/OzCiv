// The game's map (GAME-TICKETS.md, G2): the map's base and overlay drawing, its camera and its
// gestures, over the board instead of the map's layers. Three canvases, as on the map
// (src/components/map/controller.ts): the base and the names move as bitmaps while a gesture lasts and
// are redrawn when it settles; the overlay, with the outlines, is redrawn every frame.
import type { Look } from "../../game/look";
import type { PlanMarks } from "../../game/plan";
import { MOTION } from "../../lib/tokens";
import {
  clampView,
  mapToScreen,
  nationalView,
  screenToMap,
  viewAfterResize,
  zoomTier,
  type View,
  type Viewport,
} from "../../lib/view";
import {
  backingPixels,
  backingScale,
  baseTransform,
  CLICK_SLOP,
  easeOut,
  forcedRedraw,
  marginFor,
  panBy,
  wheelFactor,
  zoomAbout,
  type Margin,
  type Size,
} from "../map/camera";
import { drawBase, drawOverlay } from "../map/draw";
import { drawPlate } from "../map/plate";
import {
  boardNames,
  boardScene,
  isOnMap,
  namePlate,
  placeAt,
  placePlates,
  type BoardMap,
  type BoardNames,
} from "./board-scene";
import { drawAbove, drawGround, drawRings, measureOn } from "./draw-board";

const RING_MS = 900;
const NO_BANDS = { top: 0, right: 0, bottom: 0 };

type Zoom = { from: View; to: View; start: number };

export class BoardController {
  private readonly ctx: Record<
    "base" | "overlay" | "names",
    CanvasRenderingContext2D
  >;
  private readonly measureText;
  private size: Size = { width: 0, height: 0 };
  private margin: Margin = { x: 0, y: 0 };
  private dpr = 1;
  private view: View = { cx: 0, cy: 0, s: 1 };
  /** The view the base and names canvases were drawn at. */
  private drawn: View | null = null;
  private stale = true;
  private scene;
  private names: BoardNames;
  private plan: PlanMarks = { routes: [], steps: [], down: [], up: [] };
  private picked = -1;
  /** The place a route from the picked one is priced to, or -1. */
  private other = -1;
  /** The place last clicked on the map, until `pick` hears what came of it. */
  private clicked = -1;
  private hover = -1;
  private press: { x: number; y: number; dragging: boolean } | null = null;
  private zoom: Zoom | null = null;
  private rings: { places: readonly number[]; start: number } | null = null;
  private settle: ReturnType<typeof setTimeout> | undefined;
  private frameId = 0;
  private readonly leave = new AbortController();
  private readonly resize = new ResizeObserver(() => this.onResize());

  constructor(
    private readonly root: HTMLElement,
    private readonly canvas: Record<
      "base" | "overlay" | "names",
      HTMLCanvasElement
    >,
    private readonly map: BoardMap,
    private look: Look,
    private readonly onPick: (place: number) => void,
  ) {
    const context = (c: HTMLCanvasElement) => {
      const ctx = c.getContext("2d");
      if (!ctx) throw new Error("no 2D canvas");
      return ctx;
    };
    this.ctx = {
      base: context(canvas.base),
      overlay: context(canvas.overlay),
      names: context(canvas.names),
    };
    this.measureText = measureOn(this.ctx.names);
    this.scene = boardScene(map, look);
    this.names = boardNames(map, look);
    this.describe();
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      handle: (e: HTMLElementEventMap[K]) => void,
      passive = true,
    ) =>
      root.addEventListener(type, handle, {
        passive,
        signal: this.leave.signal,
      });
    on("pointerdown", (e) => this.onDown(e));
    on("pointermove", (e) => this.onMove(e));
    on("pointerup", (e) => this.onUp(e));
    on("pointercancel", () => (this.press = null));
    on("pointerleave", () => this.setHover(-1));
    on("wheel", (e) => this.onWheel(e), false);
    this.resize.observe(root);
  }

  destroy() {
    this.leave.abort();
    this.resize.disconnect();
    clearTimeout(this.settle);
    cancelAnimationFrame(this.frameId);
  }

  /** The game moved on, or only the plan changed. What is newly struck or warned is ringed once. */
  show(look: Look, plan: PlanMarks) {
    const turned = look.turn !== this.look.turn;
    if (look !== this.look) {
      this.look = look;
      this.scene = boardScene(this.map, look);
      this.names = boardNames(this.map, look);
    }
    this.plan = plan;
    this.describe();
    if (turned && !reducedMotion())
      this.rings = {
        places: [...look.newlyStruck, ...look.warned],
        start: performance.now(),
      };
    this.stale = true;
    this.request();
  }

  /**
   * The place picked and the one a route is priced to, or -1. One that is off the edge is brought to
   * the middle, unless it was picked on the map (`onUp`), which leaves the view where it is.
   */
  pick(place: number, other: number) {
    const second = other >= 0 && other !== this.other;
    const fresh = second ? other : place === this.picked ? -1 : place;
    const { clicked } = this;
    this.picked = place;
    this.other = other;
    this.clicked = -1;
    if (fresh >= 0 && fresh !== clicked && this.size.width > 0) {
      const { x, y } = this.map.centres[fresh];
      if (!isOnMap(mapToScreen(this.view, this.size, x, y), this.size)) {
        const { s } = this.zoom?.to ?? this.view;
        this.zoom = null;
        this.setView(clampView({ cx: x, cy: y, s }, this.vp()));
      }
    }
    this.request();
  }

  zoomBy(factor: number) {
    const from = this.view;
    const { width, height } = this.size;
    const aimed = this.zoom ? this.zoom.to : from;
    const to = zoomAbout(this.vp(), aimed, width / 2, height / 2, factor);
    if (reducedMotion()) return this.setView(to);
    this.zoom = { from, to, start: performance.now() };
    this.request();
  }

  /** What is drawn, for the tests: a canvas cannot be read. */
  private describe() {
    const codes = (is: (place: Look["places"][number]) => boolean) =>
      this.map.board.places
        .filter((_, i) => is(this.look.places[i]))
        .map((p) => p.code)
        .join(" ");
    const data = this.root.dataset;
    data.turn = String(this.look.turn);
    data.struck = codes((p) => p.struck);
    data.warned = codes((p) => p.warned && !p.struck);
    data.outOfUse = String(this.look.routes.filter((r) => !r.inUse).length);
    const { plan } = this;
    const named = (places: readonly number[]) =>
      places.map((i) => this.map.board.places[i].code);
    data.planned = plan.routes
      .map(({ from, to }) => named([from, to]).join("-"))
      .join(" ");
    data.steps = named(plan.steps).join(" ");
    data.down = named(plan.down).join(" ");
    data.up = named(plan.up).join(" ");
  }

  private vp(size = this.size): Viewport {
    return { ...size, bands: NO_BANDS, windowWidth: window.innerWidth };
  }

  private onResize() {
    const { width, height } = this.root.getBoundingClientRect();
    // Hidden, under 1,280 px: the view is kept for when the window is wide again.
    if (width === 0 || height === 0) return;
    const before = this.size;
    if (width === before.width && height === before.height) return;
    this.size = { width, height };
    this.margin = marginFor(this.size);
    const outer = {
      width: width + 2 * this.margin.x,
      height: height + 2 * this.margin.y,
    };
    this.dpr = backingScale(
      outer,
      window.devicePixelRatio || 1,
      window.matchMedia("(pointer: coarse)").matches,
    );
    for (const [name, css] of [
      ["base", outer],
      ["names", outer],
      ["overlay", this.size],
    ] as const) {
      const canvas = this.canvas[name];
      canvas.style.width = `${css.width}px`;
      canvas.style.height = `${css.height}px`;
      canvas.width = backingPixels(css.width, this.dpr);
      canvas.height = backingPixels(css.height, this.dpr);
    }
    this.view =
      before.width === 0
        ? nationalView(this.vp())
        : viewAfterResize(this.view, this.vp(before), this.vp(), null);
    this.zoom = null;
    this.stale = true;
    this.request();
  }

  private setView(view: View) {
    this.view = view;
    clearTimeout(this.settle);
    this.settle = setTimeout(() => {
      this.stale = true;
      this.request();
    }, MOTION.settle);
    this.request();
  }

  private request() {
    if (!this.frameId)
      this.frameId = requestAnimationFrame(() => {
        this.frameId = 0;
        if (this.size.width > 0) this.frame(performance.now());
      });
  }

  private frame(now: number) {
    if (this.zoom) {
      const { from, to, start } = this.zoom;
      const t = Math.min(1, (now - start) / MOTION.zoomStep);
      const k = easeOut(t);
      if (t >= 1) this.zoom = null;
      // It zooms about the middle of the map, so the middle stays and the scale goes by equal ratios.
      this.setView({ ...to, s: from.s * (to.s / from.s) ** k });
    }

    const { view, size, margin, dpr, map, look, plan } = this;
    const frame = { view, size, margin, dpr };
    const t = this.drawn && baseTransform(this.drawn, margin, view, size);
    if (
      this.stale ||
      !t ||
      forcedRedraw(this.drawn!.s, view.s, t, margin, size)
    ) {
      drawBase(this.ctx.base, this.scene, map.topo, map.kind, frame);
      drawGround(this.ctx.base, map, look, plan, frame);
      const plates = placePlates(this.names, view, size, this.measureText);
      drawAbove(this.ctx.names, map, look, plan, plates, frame);
      this.drawn = { ...view };
      this.stale = false;
      this.move(`translate(${-margin.x}px, ${-margin.y}px)`);
      const data = this.root.dataset;
      data.s = String(view.s);
      data.cx = String(view.cx);
      data.cy = String(view.cy);
      data.ready = "true";
    } else this.move(`translate(${t.tx}px, ${t.ty}px) scale(${t.k})`);

    const overlay = this.ctx.overlay;
    drawOverlay(overlay, this.scene, map.topo, {
      view,
      size,
      dpr,
      hover: this.hover,
      selected: this.picked,
      compare: this.other,
    });
    this.nameOne();
    if (this.rings) {
      const k = Math.min(1, (now - this.rings.start) / RING_MS);
      drawRings(overlay, map, this.rings.places, k, frame);
      if (k >= 1) this.rings = null;
    }
    if (this.zoom || this.rings) this.request();
  }

  /** Names the place pointed at, or else the one picked, far out (`namePlate`). */
  private nameOne() {
    const { view, size, dpr, map, hover } = this;
    const place = hover >= 0 ? hover : this.picked;
    if (
      place < 0 ||
      map.board.places[place].capital ||
      zoomTier(view.s) !== "national"
    )
      return;
    const plate = namePlate(
      map,
      { place, pointedAt: place === hover },
      view,
      size,
      this.measureText,
      placePlates(this.names, view, size, this.measureText).capitals,
    );
    if (!plate) return;
    const { overlay } = this.ctx;
    overlay.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPlate(overlay, plate, false);
    overlay.letterSpacing = "0em";
  }

  private move(transform: string) {
    this.canvas.base.style.transform = transform;
    this.canvas.names.style.transform = transform;
  }

  private local(e: PointerEvent | WheelEvent) {
    const rect = this.root.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  private under(p: { x: number; y: number }): number {
    const at = screenToMap(this.view, this.size, p.x, p.y);
    return placeAt(this.map, at.x, at.y);
  }

  private setHover(place: number) {
    if (place === this.hover) return;
    this.hover = place;
    this.request();
  }

  private onDown(e: PointerEvent) {
    if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    this.zoom = null;
    this.press = { ...this.local(e), dragging: false };
    this.root.setPointerCapture(e.pointerId);
  }

  private onMove(e: PointerEvent) {
    if (!e.isPrimary) return;
    const p = this.local(e);
    const { press } = this;
    if (!press) {
      if (e.pointerType === "mouse") this.setHover(this.under(p));
      return;
    }
    const [dx, dy] = [p.x - press.x, p.y - press.y];
    if (!press.dragging && Math.hypot(dx, dy) < CLICK_SLOP) return;
    this.press = { ...p, dragging: true };
    this.hover = -1;
    this.setView(panBy(this.vp(), this.view, dx, dy));
  }

  private onUp(e: PointerEvent) {
    const { press } = this;
    if (!e.isPrimary || !press) return;
    this.press = null;
    if (press.dragging) return;
    this.clicked = this.under(press);
    this.onPick(this.clicked);
  }

  private onWheel(e: WheelEvent) {
    e.preventDefault();
    const { x, y } = this.local(e);
    const factor = wheelFactor(e.deltaY, e.deltaMode, e.ctrlKey);
    this.zoom = null;
    this.setView(zoomAbout(this.vp(), this.view, x, y, factor));
  }
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
