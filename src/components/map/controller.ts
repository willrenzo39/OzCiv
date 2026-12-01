// The map's controller (sessions 4.2b to 4.2d): owns the view, the layer, the selection and hover,
// the gestures, the frame loop that draws the three canvases, the root's data attributes (shared
// ruling 6) and the URL. The names canvas is kept, moved and redrawn exactly as the base is.
// It works on the DOM directly, outside React, so a gesture frame costs no render; it tells React
// when the layer changes and when the base is redrawn (for the legend and its on-map note).
import { KIND_INSET, KIND_LAND, type SiteData } from "../../lib/data";
import { layerForKey, type LayerChoice } from "../../lib/layers";
import { MOTION } from "../../lib/tokens";
import {
  buildTopology,
  hexAtPoint,
  regionIndexOf,
  type Topology,
} from "../../lib/topology";
import {
  parseUrlState,
  writeUrlState,
  type UrlState,
} from "../../lib/urlstate";
import {
  clampView,
  initialView,
  nationalView,
  regionView,
  screenToMap,
  territoryBox,
  zoomTier,
  type View,
  type Viewport,
} from "../../lib/view";
import {
  baseTransform,
  CLICK_SLOP,
  easeOut,
  forcedRedraw,
  isDoubleClick,
  marginFor,
  panBy,
  wheelFactor,
  ZOOM_STEP_FACTOR,
  zoomAbout,
  type Margin,
  type Size,
  type Tap,
} from "./camera";
import { drawBase, drawOverlay } from "./draw";
import { bandsFor, zoomButtonPoint } from "./layout";
import { NamesLayer } from "./names";
import { buildScene, type Scene } from "./scene";

type BaseReason = "first" | "settle" | "resize" | "forced" | "layer";

/** What the controller tells React: the layer shown, and the view each time the base is redrawn. */
export type MapListener = {
  choice(choice: LayerChoice): void;
  view(view: View, viewport: Viewport): void;
  /**
   * Asked first on every tap or click on the map (4.2f, ruling 1): true when the page used it (the
   * pill's open legend card closed), and then the map does nothing else with it.
   */
  tap(): boolean;
};

/** One recorded frame, with `perf=1` only (ruling 8). */
export type PerfFrame = {
  /** The animation frame's timestamp. */
  t: number;
  /** From the start of the frame callback to its end, in ms. */
  dur: number;
  /** Whether a gesture was under way. */
  gesture: boolean;
  /** Why the base canvas was redrawn in this frame, or "" if it was not. */
  base: BaseReason | "";
};
export type PerfLog = { frames: PerfFrame[] };

type Pointer = {
  x: number;
  y: number;
  startX: number;
  startY: number;
  type: string;
};

type Animation = {
  from: View;
  px: number;
  py: number;
  factor: number;
  start: number | null;
  duration: number;
};

const two = (n: number) => {
  const t = n.toFixed(2);
  return t === "-0.00" ? "0.00" : t;
};

function sameView(a: View, b: View) {
  return (
    two(a.cx) === two(b.cx) && two(a.cy) === two(b.cy) && two(a.s) === two(b.s)
  );
}

export class MapController {
  private readonly topo: Topology;
  private scene: Scene;
  private readonly scenes = new Map<string, Scene>();
  private url: UrlState;
  private readonly perf: PerfLog | null;
  private readonly baseCtx: CanvasRenderingContext2D;
  private readonly overlayCtx: CanvasRenderingContext2D;
  /** Null with the test switch `names=0` in the URL on load (ruling 3's last paragraph). */
  private readonly names: NamesLayer | null;

  private size: Size = { width: 0, height: 0 };
  private margin: Margin = { x: 0, y: 0 };
  private dpr = 1;
  private view: View = { cx: 0, cy: 0, s: 1 };
  /** The view the base canvas was last drawn at; null before the first draw. */
  private drawn: View | null = null;

  private selected = -1;
  private hover = -1;
  private mouse: { x: number; y: number } | null = null;

  private pointers = new Map<number, Pointer>();
  private dragging = false;
  private multiTouch = false;
  private panAnchor: { x: number; y: number } | null = null;
  private pinchPrev: { mid: { x: number; y: number }; dist: number } | null =
    null;
  private lastTap: Tap | null = null;
  private animation: Animation | null = null;

  private inGesture = false;
  private settleTimer: ReturnType<typeof setTimeout> | null = null;
  private frameId = 0;
  private pendingBase: BaseReason | null = null;
  private viewDirty = false;
  private overlayDirty = false;
  private ready = false;
  /** A copy of the last base drawing, fading out over the new layer (ruling 1); null when none. */
  private fade: HTMLCanvasElement | null = null;
  private readonly resizeObserver: ResizeObserver;
  private readonly cleanups: (() => void)[] = [];

  constructor(
    private readonly root: HTMLElement,
    private readonly base: HTMLCanvasElement,
    private readonly overlay: HTMLCanvasElement,
    private readonly namesCanvas: HTMLCanvasElement,
    private readonly data: SiteData,
    private readonly listener: MapListener,
  ) {
    this.topo = buildTopology(data);
    const regions = data.regions.regions;
    const badges = [...data.badges.badges, ...data.badges.fallbacks].flatMap(
      (b) => (b.variant ? [b.id, b.variant.id] : [b.id]),
    );
    const search = window.location.search;
    this.url = parseUrlState(search, {
      badges: new Set(badges),
      regions: new Set(regions.map((r) => r.code)),
    });
    const choice: LayerChoice = {
      layer: this.url.layer,
      hz: this.url.hz,
      badge: this.url.badge,
    };
    this.scene = this.sceneFor(choice);
    const params = new URLSearchParams(search);
    this.perf = params.get("perf") === "1" ? { frames: [] } : null;
    if (this.perf)
      (window as unknown as { __ozcivPerf: PerfLog }).__ozcivPerf = this.perf;
    this.selected = this.url.r ? regionIndexOf(this.topo, this.url.r) : -1;

    const baseCtx = base.getContext("2d", { alpha: false });
    const overlayCtx = overlay.getContext("2d");
    const namesCtx = namesCanvas.getContext("2d");
    if (!baseCtx || !overlayCtx || !namesCtx) throw new Error("no 2D canvas");
    this.baseCtx = baseCtx;
    this.overlayCtx = overlayCtx;
    // `names=0` is read only here and never written back: writeUrl builds the query from `url`.
    if (params.get("names") === "0") {
      this.names = null;
      namesCanvas.style.display = "none";
    } else this.names = new NamesLayer(namesCtx, data, choice);

    this.measure();
    this.view = initialView(
      this.viewport(),
      this.url.v,
      this.selected >= 0 ? this.regionBox(this.selected) : null,
    );
    this.root.dataset.layer = choice.layer;
    this.listener.choice(choice);
    this.pendingBase = "first";
    this.viewDirty = true;
    this.overlayDirty = true;
    this.requestFrame();

    this.listen(root, "pointerdown", this.onPointerDown);
    this.listen(root, "pointermove", this.onPointerMove);
    this.listen(root, "pointerup", this.onPointerUp);
    this.listen(root, "pointercancel", this.onPointerCancel);
    this.listen(root, "pointerleave", this.onPointerLeave);
    this.listen(root, "wheel", this.onWheel, { passive: false });
    this.listen(window, "keydown", this.onKeyDown);
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(root);
  }

  destroy() {
    this.endFade();
    cancelAnimationFrame(this.frameId);
    if (this.settleTimer) clearTimeout(this.settleTimer);
    this.resizeObserver.disconnect();
    for (const off of this.cleanups) off();
  }

  /** What the map is showing now. */
  get choice(): LayerChoice {
    return { layer: this.url.layer, hz: this.url.hz, badge: this.url.badge };
  }

  /**
   * Shows another layer, Hazards choice or chosen badge (rulings 1 to 3): the base and names are
   * redrawn with 4.2a's fills and the last drawing cross-fades out over `layer`; the URL is rewritten.
   */
  setChoice(next: LayerChoice) {
    const now = this.choice;
    if (
      next.layer === now.layer &&
      next.hz === now.hz &&
      next.badge === now.badge
    )
      return;
    this.url = { ...this.url, ...next };
    this.scene = this.sceneFor(next);
    this.names?.setChoice(next);
    this.root.dataset.layer = next.layer;
    this.startFade();
    this.pendingBase = "layer";
    this.requestFrame();
    this.writeUrl();
    this.listener.choice(next);
  }

  /** A zoom button (4.2e, ruling 3): s times `factor` about the middle of the map area. */
  zoomButton(factor: number) {
    const vp = this.viewport();
    const p = zoomButtonPoint(vp.width, vp.height, vp.bands);
    this.zoomStep(p.x, p.y, factor);
  }

  /** One scene per layer, Hazards choice (on Hazards) and badge (on Badges), built when first shown. */
  private sceneFor(choice: LayerChoice): Scene {
    const key = [
      choice.layer,
      choice.layer === "hazards" ? choice.hz : "",
      choice.layer === "badges" ? (choice.badge ?? "") : "",
    ].join("|");
    let scene = this.scenes.get(key);
    if (!scene) this.scenes.set(key, (scene = buildScene(this.data, choice)));
    return scene;
  }

  /**
   * Lays a copy of the base canvas over it and fades the copy out over `layer` (180 ms; none under
   * reduced motion). Only from a base at rest: mid-gesture the copy would not line up.
   */
  private startFade() {
    this.endFade();
    if (!this.drawn || !sameExact(this.drawn, this.view) || reducedMotion())
      return;
    const copy = document.createElement("canvas");
    copy.width = this.base.width;
    copy.height = this.base.height;
    copy.getContext("2d")?.drawImage(this.base, 0, 0);
    copy.className = this.base.className;
    copy.style.width = this.base.style.width;
    copy.style.height = this.base.style.height;
    copy.style.transform = this.base.style.transform;
    copy.style.pointerEvents = "none";
    this.base.after(copy);
    this.fade = copy;
    const anim = copy.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: MOTION.layer,
      easing: MOTION.ease,
      fill: "forwards",
    });
    anim.onfinish = () => {
      if (this.fade === copy) this.endFade();
    };
  }

  private endFade() {
    this.fade?.remove();
    this.fade = null;
  }

  private listen<K extends keyof HTMLElementEventMap>(
    target: HTMLElement | Window,
    type: K,
    handler: (e: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ) {
    const fn = handler.bind(this) as EventListener;
    target.addEventListener(type, fn, options);
    this.cleanups.push(() => target.removeEventListener(type, fn, options));
  }

  // ---- geometry ----

  private viewport(): Viewport {
    return {
      width: this.size.width,
      height: this.size.height,
      // 4.2e, ruling 4: the bands of the layout the window's width chooses.
      bands: bandsFor(window.innerWidth),
      windowWidth: window.innerWidth,
    };
  }

  private regionBox(index: number) {
    return territoryBox(this.data, this.topo, index);
  }

  /** Reads the map element's size and sizes both canvases (ruling 5: backing = CSS × min(2, dpr)). */
  private measure() {
    const rect = this.root.getBoundingClientRect();
    this.size = { width: rect.width, height: rect.height };
    this.margin = marginFor(this.size);
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    sizeCanvas(
      this.base,
      this.size.width + 2 * this.margin.x,
      this.size.height + 2 * this.margin.y,
      this.dpr,
    );
    sizeCanvas(this.overlay, this.size.width, this.size.height, this.dpr);
    if (this.names)
      sizeCanvas(
        this.namesCanvas,
        this.size.width + 2 * this.margin.x,
        this.size.height + 2 * this.margin.y,
        this.dpr,
      );
  }

  /** The region of the land or inset hex under a point of the map element, or −1. */
  private regionAt(px: number, py: number): number {
    const m = screenToMap(this.view, this.size, px, py);
    const id = hexAtPoint(this.topo, m.x, m.y);
    if (id < 0) return -1;
    const kind = this.data.hexes.kind[id];
    return kind === KIND_LAND || kind === KIND_INSET
      ? this.data.hexes.region[id]
      : -1;
  }

  private local(e: PointerEvent | WheelEvent) {
    const rect = this.root.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  // ---- changing what is shown ----

  private setView(next: View) {
    if (
      next.cx === this.view.cx &&
      next.cy === this.view.cy &&
      next.s === this.view.s
    )
      return;
    this.view = next;
    this.viewDirty = true;
    this.gestureMoved();
    this.requestFrame();
  }

  /** A gesture moved the map: the base settles 120 ms after the last movement (ruling 2). */
  private gestureMoved() {
    this.inGesture = true;
    if (this.settleTimer) clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => this.onSettle(), MOTION.settle);
  }

  private onSettle() {
    this.settleTimer = null;
    if (this.animation) {
      this.gestureMoved();
      return;
    }
    this.inGesture = false;
    if (!this.drawn || !sameExact(this.drawn, this.view))
      this.pendingBase = "settle";
    this.requestFrame();
    this.writeUrl();
  }

  private select(index: number) {
    if (index === this.selected) return;
    this.selected = index;
    this.root.dataset.selected =
      index >= 0 ? this.data.regions.regions[index].code : "";
    this.overlayDirty = true;
    this.requestFrame();
    this.writeUrl();
  }

  private setHover(index: number) {
    if (index === this.hover) return;
    this.hover = index;
    this.overlayDirty = true;
    this.requestFrame();
  }

  /** Zooms by `factor` about a point over `zoom-step` (0 under reduced motion). */
  private zoomStep(px: number, py: number, factor: number) {
    const reduced = reducedMotion();
    // A step taken while one is running starts from where the map is, towards the running
    // step's target times this factor, so two quick presses zoom by 1.5².
    const from = this.view;
    const aimed = this.animation
      ? this.animation.from.s * this.animation.factor
      : from.s;
    const target = zoomAbout(
      this.viewport(),
      from,
      px,
      py,
      (aimed * factor) / from.s,
    );
    const anim: Animation = {
      from,
      px,
      py,
      factor: target.s / from.s,
      start: null,
      duration: reduced ? 0 : MOTION.zoomStep,
    };
    if (anim.duration === 0) {
      this.animation = null;
      this.setView(target);
      return;
    }
    this.animation = anim;
    this.gestureMoved();
    this.requestFrame();
  }

  private currentAnimatedView(now: number): View {
    const a = this.animation!;
    if (a.start === null) a.start = now;
    const t = Math.min(1, (now - a.start) / a.duration);
    return zoomAbout(
      this.viewport(),
      a.from,
      a.px,
      a.py,
      a.factor ** easeOut(t),
    );
  }

  private writeUrl() {
    const regions = this.data.regions.regions;
    const r = this.selected >= 0 ? regions[this.selected].code : null;
    // `v` is left out when it is the view the URL would give without it (a default).
    const vp = this.viewport();
    const fallback =
      this.selected >= 0
        ? regionView(vp, this.regionBox(this.selected))
        : nationalView(vp);
    const state: UrlState = {
      ...this.url,
      r,
      v: sameView(this.view, fallback) ? null : this.view,
    };
    let query = writeUrlState(state);
    if (this.perf) query += `${query ? "&" : "?"}perf=1`;
    if (query === window.location.search) return;
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query}${window.location.hash}`,
    );
  }

  // ---- the frame loop ----

  private requestFrame() {
    if (!this.frameId)
      this.frameId = requestAnimationFrame((t) => this.frame(t));
  }

  private frame(t: number) {
    this.frameId = 0;
    const start = performance.now();
    if (this.size.width === 0 || this.size.height === 0) return;
    if (this.animation) {
      const a = this.animation;
      const next = this.currentAnimatedView(start);
      if (start - a.start! >= a.duration) this.animation = null;
      if (
        next.cx !== this.view.cx ||
        next.cy !== this.view.cy ||
        next.s !== this.view.s
      ) {
        this.view = next;
        this.viewDirty = true;
        this.gestureMoved();
      }
    }

    let baseReason: BaseReason | "" = "";
    if (this.pendingBase) {
      baseReason = this.pendingBase;
    } else if (this.viewDirty && this.drawn) {
      const tr = baseTransform(this.drawn, this.margin, this.view, this.size);
      if (forcedRedraw(this.drawn.s, this.view.s, tr, this.margin, this.size))
        baseReason = "forced";
      else
        this.setBaseTransform(
          `translate(${tr.tx}px, ${tr.ty}px) scale(${tr.k})`,
        );
    }
    if (baseReason) {
      // A redraw for any other reason moves the picture: the fading copy would not line up.
      if (baseReason !== "layer") this.endFade();
      drawBase(this.baseCtx, this.scene, this.topo, this.data.hexes.kind, {
        view: this.view,
        size: this.size,
        margin: this.margin,
        dpr: this.dpr,
      });
      this.names?.draw({
        view: this.view,
        size: this.size,
        margin: this.margin,
        dpr: this.dpr,
      });
      this.drawn = { ...this.view };
      this.setBaseTransform(
        `translate(${-this.margin.x}px, ${-this.margin.y}px)`,
      );
      this.pendingBase = null;
      this.listener.view({ ...this.view }, this.viewport());
    }

    const drewOverlay = this.viewDirty || this.overlayDirty;
    if (this.viewDirty && this.mouse && this.pointers.size === 0)
      this.hover = this.regionAt(this.mouse.x, this.mouse.y);
    if (drewOverlay) {
      drawOverlay(this.overlayCtx, this.scene, this.topo, {
        view: this.view,
        size: this.size,
        dpr: this.dpr,
        hover: this.hover,
        selected: this.selected,
      });
    }

    if (this.viewDirty || !this.ready) {
      const d = this.root.dataset;
      d.s = two(this.view.s);
      d.cx = two(this.view.cx);
      d.cy = two(this.view.cy);
      d.tier = zoomTier(this.view.s);
      if (!this.ready) {
        d.selected =
          this.selected >= 0
            ? this.data.regions.regions[this.selected].code
            : "";
        d.ready = "true";
        this.ready = true;
      }
    }
    const gesture = this.inGesture || this.animation !== null;
    this.viewDirty = false;
    this.overlayDirty = false;
    if (this.animation) this.requestFrame();

    if (this.perf && (baseReason || drewOverlay)) {
      this.perf.frames.push({
        t,
        dur: performance.now() - start,
        gesture,
        base: baseReason,
      });
    }
  }

  /** The base and names canvases always share one transform (ruling 3). */
  private setBaseTransform(transform: string) {
    this.base.style.transform = transform;
    if (this.fade) this.fade.style.transform = transform;
    if (this.names) this.namesCanvas.style.transform = transform;
  }

  // ---- input ----

  private onPointerDown(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const p = this.local(e);
    this.root.setPointerCapture?.(e.pointerId);
    this.pointers.set(e.pointerId, {
      x: p.x,
      y: p.y,
      startX: p.x,
      startY: p.y,
      type: e.pointerType,
    });
    if (e.pointerType !== "mouse") this.setHover(-1);
    if (this.pointers.size === 1) {
      this.dragging = false;
      this.multiTouch = false;
      this.panAnchor = null;
    } else {
      this.multiTouch = true;
      this.dragging = true;
      this.pinchPrev = this.pinchState();
    }
  }

  private pinchState() {
    const [a, b] = [...this.pointers.values()];
    return {
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    };
  }

  private onPointerMove(e: PointerEvent) {
    const p = this.local(e);
    const pointer = this.pointers.get(e.pointerId);
    if (!pointer) {
      if (e.pointerType === "mouse" && e.buttons === 0) {
        this.mouse = p;
        this.setHover(this.regionAt(p.x, p.y));
      }
      return;
    }
    pointer.x = p.x;
    pointer.y = p.y;
    const vp = this.viewport();
    if (this.pointers.size >= 2) {
      const now = this.pinchState();
      const prev = this.pinchPrev ?? now;
      let next = zoomAbout(
        vp,
        this.view,
        prev.mid.x,
        prev.mid.y,
        now.dist / prev.dist,
      );
      next = panBy(vp, next, now.mid.x - prev.mid.x, now.mid.y - prev.mid.y);
      this.pinchPrev = now;
      this.setView(next);
      return;
    }
    if (!this.dragging) {
      if (Math.hypot(p.x - pointer.startX, p.y - pointer.startY) < CLICK_SLOP)
        return;
      this.dragging = true;
      this.panAnchor = { x: pointer.startX, y: pointer.startY };
    }
    const anchor = this.panAnchor ?? p;
    this.panAnchor = p;
    this.setView(panBy(vp, this.view, p.x - anchor.x, p.y - anchor.y));
  }

  private onPointerUp(e: PointerEvent) {
    const pointer = this.pointers.get(e.pointerId);
    if (!pointer) return;
    this.pointers.delete(e.pointerId);
    if (this.pointers.size === 1) {
      // A pinch became a one-finger drag.
      const [rest] = [...this.pointers.values()];
      this.panAnchor = { x: rest.x, y: rest.y };
      this.pinchPrev = null;
      return;
    }
    if (this.pointers.size > 1) {
      this.pinchPrev = this.pinchState();
      return;
    }
    if (!this.dragging && !this.multiTouch)
      this.onClick(pointer.startX, pointer.startY, e.timeStamp);
    this.dragging = false;
    this.panAnchor = null;
    this.pinchPrev = null;
    if (pointer.type === "mouse") {
      this.mouse = this.local(e);
      this.setHover(this.regionAt(this.mouse.x, this.mouse.y));
    }
  }

  private onPointerCancel(e: PointerEvent) {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size === 0) {
      this.dragging = false;
      this.panAnchor = null;
      this.pinchPrev = null;
    }
  }

  private onPointerLeave(e: PointerEvent) {
    if (e.pointerType !== "mouse" || this.pointers.size > 0) return;
    this.mouse = null;
    this.setHover(-1);
  }

  /** Ruling 5: a click selects the region of a land or inset hex, and clears it anywhere else. */
  private onClick(x: number, y: number, t: number) {
    // 4.2f, ruling 1: a tap that closes the legend card selects nothing and starts no double click.
    if (this.listener.tap()) {
      this.lastTap = null;
      return;
    }
    this.select(this.regionAt(x, y));
    const tap = { t, x, y };
    if (isDoubleClick(this.lastTap, tap)) {
      this.lastTap = null;
      this.zoomStep(x, y, ZOOM_STEP_FACTOR);
    } else this.lastTap = tap;
  }

  private onWheel(e: WheelEvent) {
    e.preventDefault();
    const p = this.local(e);
    this.animation = null;
    this.setView(
      zoomAbout(
        this.viewport(),
        this.view,
        p.x,
        p.y,
        wheelFactor(e.deltaY, e.deltaMode, e.ctrlKey),
      ),
    );
  }

  private onKeyDown(e: KeyboardEvent) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (
      target &&
      (target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
    )
      return;
    const { width, height } = this.size;
    if (e.key === "+" || e.key === "=")
      this.zoomStep(width / 2, height / 2, ZOOM_STEP_FACTOR);
    else if (e.key === "-")
      this.zoomStep(width / 2, height / 2, 1 / ZOOM_STEP_FACTOR);
    else if (e.key === "Escape") this.select(-1);
    else {
      // Ruling 2: the keys 1 to 9 choose the nine layers.
      const layer = layerForKey(e.key);
      if (!layer) return;
      this.setChoice({ ...this.choice, layer });
    }
    e.preventDefault();
  }

  /** Ruling 7: resizing keeps the map point at the middle and s, then applies the limits. */
  private onResize() {
    const before = this.size;
    this.measure();
    if (
      before.width === this.size.width &&
      before.height === this.size.height &&
      this.drawn
    )
      return;
    this.view = clampView(this.view, this.viewport());
    this.viewDirty = true;
    this.overlayDirty = true;
    this.pendingBase = this.drawn ? "resize" : "first";
    this.requestFrame();
  }
}

/** Sets a canvas's CSS size and backing store; leaves it alone (and so not cleared) when unchanged. */
function sizeCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  dpr: number,
) {
  const w = Math.max(1, Math.round(width * dpr));
  const h = Math.max(1, Math.round(height * dpr));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function sameExact(a: View, b: View) {
  return a.cx === b.cx && a.cy === b.cy && a.s === b.s;
}
