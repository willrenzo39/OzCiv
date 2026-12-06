// The map's controller (sessions 4.2b to 4.2d): owns the view, the layer, the selection and hover,
// the gestures, the frame loop that draws the three canvases, the root's data attributes (shared
// ruling 6) and the URL. The names canvas is kept, moved and redrawn exactly as the base is.
// It works on the DOM directly, outside React, so a gesture frame costs no render; it tells React
// when the layer changes and when the base is redrawn (for the legend and its on-map note).
// PHASES 6.1d, ruling 5: it is made from the first stage and draws the first frame (`data-first`),
// and answers a pointer, the wheel or a key only once the page has the rest and wakes it
// (`data-ready`). It reads nothing the first stage lacks (ruling 9).
import {
  ARROW_KEYS,
  arrowTarget,
  nearestRegionTo,
  type ArrowKey,
} from "../../lib/arrows";
import { KIND_INSET, KIND_LAND, type FirstStage } from "../../lib/data";
import { hexCentre } from "../../lib/hex";
import { layerForKey, type LayerChoice } from "../../lib/layers";
import { MOTION } from "../../lib/tokens";
import {
  buildTopology,
  hexAtPoint,
  regionIndexOf,
  type Topology,
} from "../../lib/topology";
import { parseAddress, writeAddress, type UrlState } from "../../lib/urlstate";
import {
  areaMiddle,
  clampView,
  initialView,
  mapToScreen,
  nationalView,
  regionView,
  screenToMap,
  territoryBox,
  viewAfterResize,
  viewWithAreaMiddleAt,
  zoomTier,
  type Bands,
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
  isDoubleClick,
  marginFor,
  panBy,
  wheelFactor,
  ZOOM_STEP_FACTOR,
  zoomAbout,
  zoomBringing,
  type Margin,
  type Size,
  type Tap,
} from "./camera";
import { drawBase, drawOverlay } from "./draw";
import {
  bandsFor,
  SHEET_QUERY,
  zoomButtonPoint,
  type Arrangement,
  type SheetHeight,
} from "./layout";
import { NamesLayer } from "./names";
import { buildScene, type Scene } from "./scene";

type BaseReason = "first" | "settle" | "resize" | "forced" | "layer" | "bands";

/** What the controller tells React: the layer shown, and the view each time the base is redrawn. */
export type MapListener = {
  choice(choice: LayerChoice): void;
  view(view: View, viewport: Viewport): void;
  /**
   * The selected region's index and its anchor hex (5.1b, ruling 1; §7, shared ruling 4), each
   * time the selection changes, and once as the map starts; −1 and −1 when none is selected.
   */
  select(regionIndex: number, anchorHex: number): void;
  /**
   * Whether the visitor is picking a second tile, and B's index or −1 (5.1e), each time either
   * changes, and once as the map starts.
   */
  compare(picking: boolean, regionIndex: number): void;
  /**
   * Asked first on every tap or click on the map (4.2f, ruling 1): true when the page used it (the
   * pill's open legend card closed), and then the map does nothing else with it.
   */
  tap(): boolean;
  /**
   * Whether the address names a region or carries `v` (6.3a-6, ruling 4: Whole map shows exactly
   * then), each time the address is written; during a fly, the address it ends at.
   */
  address(named: boolean): void;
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
  /**
   * Set for a pan that keeps the selection in view, or for 5.1f's slide (ruling 1): the view it
   * ends at. s changes only when the limits of a new map area hold it.
   */
  to?: View;
  /** 5.1f: how many px of the move are the slide, carried on if the move is stopped part-way. */
  slidePx?: number;
  /** 5.1f, ruling 5: a zoom step that brings this map point to (px, py) as it zooms. */
  at?: { x: number; y: number };
  /** How far the move has got, eased, from 0 to 1, as of the last frame. */
  k?: number;
  /**
   * Set for a search result's fly (5.1d, ruling 4): s changes by equal ratios and the map point at
   * the middle of the map area moves in a straight line, from `from` to `to`, ending at `end`.
   */
  fly?: {
    from: { x: number; y: number };
    to: { x: number; y: number };
    end: View;
  };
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
  /** The selection's anchor hex (§7, shared ruling 4), or −1. */
  private anchor = -1;
  /** 5.1e: whether the visitor is picking a second tile (ruling 2). */
  private picking = false;
  /** 5.1e: B, the second region of a comparison, or −1; never the selection itself (ruling 3). */
  private compare = -1;
  /** B's anchor hex, which shared ruling 4 keeps in view while comparing (ruling 5), or −1. */
  private compareAnchor = -1;
  /** 5.1c, ruling 13: the media query that says the panel is a sheet. */
  private readonly sheetQuery = window.matchMedia(SHEET_QUERY);
  /** The arrangement the bands were last worked out for. */
  private arranged: Arrangement = this.arrangement();
  /**
   * The sheet's height as the page last said it settled (5.1c, ruling 6; §7, shared ruling 3): half
   * when a region is selected as the page loads, when a selection is made with none before, and
   * when the window comes to show the sheet (ruling 2).
   */
  private sheet: SheetHeight = "half";
  /** A check of shared ruling 4, or a slide, that waits for the gesture under way to end. */
  private keepPending = false;
  /**
   * 5.1f, ruling 1: px the map has still to slide left (negative: right) because the right band
   * changed, as a change of cx times s. keepInView makes the move.
   */
  private slideBy = 0;
  /** The bands last written to `data-bands`, and the window's width last measured (5.1f, ruling 4). */
  private bands: Bands = { top: 0, right: 0, bottom: 0 };
  private windowWidth = 0;
  /** 5.1f, ruling 5: the map point under the first click of a possible double click. */
  private lastTapAt: { x: number; y: number } | null = null;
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
  /** Whether the first frame has been drawn (`data-first`). */
  private drawnFirst = false;
  /** Whether the page has woken the map: its listeners are on (`data-ready`, 6.1d, ruling 5). */
  private awake = false;
  /** A copy of the last base drawing, fading out over the new layer (ruling 1); null when none. */
  private fade: HTMLCanvasElement | null = null;
  private readonly resizeObserver: ResizeObserver;
  private readonly cleanups: (() => void)[] = [];

  constructor(
    private readonly root: HTMLElement,
    private readonly base: HTMLCanvasElement,
    private readonly overlay: HTMLCanvasElement,
    private readonly namesCanvas: HTMLCanvasElement,
    private readonly data: FirstStage,
    private readonly listener: MapListener,
  ) {
    this.topo = buildTopology(data);
    const regions = data.regions.regions;
    const badges = [...data.badges.badges, ...data.badges.fallbacks].flatMap(
      (b) => (b.variant ? [b.id, b.variant.id] : [b.id]),
    );
    const search = window.location.search;
    // 5.2c, ruling 2: the selected region is in the path, `/r/<slug>`; an `r=` in the query wins.
    this.url = parseAddress(window.location.pathname, search, regions, {
      badges: new Set(badges),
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
    // A selection from the address is anchored at the region's seat hex.
    this.anchor = this.selected >= 0 ? regions[this.selected].seatHex : -1;
    // 5.1e, ruling 6: `vs` with no `r`, and `vs` equal to `r`, are dropped here (urlstate.ts keeps
    // parsing it as it did); the address written below then leaves them out.
    const vs = this.url.vs ? regionIndexOf(this.topo, this.url.vs) : -1;
    if (this.selected >= 0 && vs >= 0 && vs !== this.selected) {
      this.compare = vs;
      this.compareAnchor = regions[vs].seatHex;
    }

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
    // A cold open is not shared ruling 4: its view is `v`, else the region view, for the map area
    // the open panel leaves.
    this.view = initialView(
      this.viewport(),
      this.url.v,
      this.selected >= 0 ? this.regionBox(this.selected) : null,
    );
    this.bands = this.viewport().bands;
    this.root.dataset.bands = bandsText(this.bands);
    this.root.dataset.layer = choice.layer;
    this.listener.choice(choice);
    this.listener.select(this.selected, this.anchor);
    this.root.dataset.compare = this.codeOf(this.compare);
    this.listener.compare(false, this.compare);
    this.pendingBase = "first";
    this.viewDirty = true;
    this.overlayDirty = true;
    this.requestFrame();
    // 5.1e, ruling 6: the address is written once when the map first loads.
    this.writeUrl();

    // The map follows a change of the window's size from the start (6.1d, ruling 5).
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(root);
  }

  /**
   * 6.1d, ruling 5: the page has the rest. The map answers a pointer, the wheel and a key from now,
   * and the map element carries `data-ready` (at once, or with the first frame if it is still to
   * come). Nothing is redrawn.
   */
  wake() {
    if (this.awake) return;
    this.awake = true;
    const root = this.root;
    this.listen(root, "pointerdown", this.onPointerDown);
    this.listen(root, "pointermove", this.onPointerMove);
    this.listen(root, "pointerup", this.onPointerUp);
    this.listen(root, "pointercancel", this.onPointerCancel);
    this.listen(root, "pointerleave", this.onPointerLeave);
    this.listen(root, "wheel", this.onWheel, { passive: false });
    this.listen(window, "keydown", this.onKeyDown);
    if (this.drawnFirst) root.dataset.ready = "true";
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

  /** A zoom button (4.2e, ruling 3), and the `+` and `−` keys: s times `factor` about the middle of the map area. */
  zoomButton(factor: number) {
    const vp = this.viewport();
    const p = zoomButtonPoint(vp.width, vp.height, vp.bands);
    this.zoomStep(p.x, p.y, factor);
  }

  /**
   * Selects a region, or none with −1 (5.1b, ruling 1): the panel's Close button, and from 5.1d
   * search and the arrow keys. A selection made so is anchored at the region's seat hex.
   */
  selectRegion(index: number) {
    const regions = this.data.regions.regions;
    if (index >= regions.length) return;
    if (index < 0) this.select(-1, -1);
    else this.select(index, regions[index].seatHex);
  }

  /**
   * A search result (5.1d, ruling 4): selects the region, anchored at its seat hex, puts the sheet
   * at half whatever height it had, and flies the map to the region's view for the map area the
   * open panel leaves, over `fly` (a cut under reduced motion). The fly takes the place of shared
   * ruling 4's pan; choosing the region already selected flies too.
   */
  flyTo(index: number) {
    const regions = this.data.regions.regions;
    if (index < 0 || index >= regions.length) return;
    this.stopPan();
    this.keepPending = false;
    // 5.1f, ruling 3: a fly takes the place of the slide.
    this.slideBy = 0;
    this.sheet = "half";
    if (index !== this.selected)
      this.select(index, regions[index].seatHex, false);
    else {
      this.anchor = regions[index].seatHex;
      this.applyBands();
    }
    const vp = this.viewport();
    const target = regionView(vp, this.regionBox(index));
    if (reducedMotion()) {
      this.setView(target);
      this.writeUrl();
      return;
    }
    this.animation = {
      from: this.view,
      px: 0,
      py: 0,
      factor: 1,
      fly: {
        from: areaMiddle(vp, this.view),
        to: areaMiddle(vp, target),
        end: target,
      },
      start: null,
      duration: MOTION.fly,
    };
    this.gestureMoved();
    this.requestFrame();
    // 5.3b, ruling 2: from the moment a result is chosen, the address is the one the fly ends at.
    this.writeUrl();
  }

  /**
   * Whole map and the wordmark (6.3a-6, rulings 4 and 5): ends picking and the comparison, clears
   * the selection, and flies the map to the national view for the map area the closed panel leaves,
   * over `fly` (a cut under reduced motion). The fly takes the place of the closing panel's slide;
   * from the press the address is the one the fly ends at. With nothing selected and the map at the
   * national view it changes nothing. True when it did something.
   */
  wholeMap(): boolean {
    // At the national view already, or flying there (a second press), with nothing selected.
    const national = nationalView(this.viewport());
    const fly = this.animation?.fly;
    if (
      this.selected < 0 &&
      (fly
        ? sameView(fly.end, national)
        : !this.animation && sameView(this.view, national))
    )
      return false;
    this.stopPan();
    this.animation = null;
    this.keepPending = false;
    this.slideBy = 0;
    this.select(-1, -1, false);
    const vp = this.viewport();
    const target = nationalView(vp);
    if (reducedMotion()) {
      this.setView(target);
      this.writeUrl();
      return true;
    }
    this.animation = {
      from: this.view,
      px: 0,
      py: 0,
      factor: 1,
      fly: {
        from: areaMiddle(vp, this.view),
        to: areaMiddle(vp, target),
        end: target,
      },
      start: null,
      duration: MOTION.fly,
    };
    this.gestureMoved();
    this.requestFrame();
    this.writeUrl();
    return true;
  }

  /** Whether the visitor is picking a second tile or comparing (5.1e). */
  get pairing(): boolean {
    return this.picking || this.compare >= 0;
  }

  /**
   * Compare (5.1e, rulings 2 and 3: the `c` key, the head's button, the footer's button): with a
   * region selected, starts picking; while picking, ends it; while comparing, closes the compare
   * view. A is kept in each case.
   */
  toggleCompare() {
    if (this.selected < 0) return;
    if (this.pairing) this.setPair(false, -1, -1);
    else this.setPair(true, -1, -1);
  }

  /**
   * A search result while picking or comparing (5.1e, ruling 9): it becomes B, anchored at its seat
   * hex, and the map moves only by shared ruling 4. A, or a result while doing neither, does nothing
   * here. True when B was set.
   */
  chooseCompare(index: number): boolean {
    const regions = this.data.regions.regions;
    if (!this.pairing || index < 0 || index >= regions.length) return false;
    if (index === this.selected) return false;
    this.setPair(false, index, regions[index].seatHex);
    return true;
  }

  private codeOf(index: number): string {
    return index >= 0 ? this.data.regions.regions[index].code : "";
  }

  /**
   * Sets picking and B (5.1e). B is anchored at `anchor`; choosing B checks shared ruling 4 with
   * B's anchor hex. Another hex of the same B moves its anchor and nothing else.
   */
  private setPair(picking: boolean, compare: number, anchor: number) {
    this.compareAnchor = compare >= 0 ? anchor : -1;
    if (picking === this.picking && compare === this.compare) return;
    // A pan towards the last B stops where it is: its target was worked out for that one. Picking
    // alone leaves a pan that keeps A in view running.
    if (compare !== this.compare) this.stopPan();
    const wasPicking = this.picking;
    this.picking = picking;
    this.compare = compare;
    this.root.dataset.compare = this.codeOf(compare);
    this.listener.compare(picking, compare);
    // Ruling 2: when picking ends or B is chosen the sheet goes back to half. As for a first
    // selection (5.1c, ruling 6), the bands are the half sheet's at once, while it rises.
    let bandsChanged = false;
    if (!picking && (wasPicking || compare >= 0)) {
      this.sheet = "half";
      bandsChanged = this.applyBands();
    }
    this.overlayDirty = true;
    this.requestFrame();
    this.writeUrl();
    // Shared ruling 4, with B's anchor hex while comparing, else A's; and a slide that a stopped
    // move left part-way.
    if (compare >= 0 || bandsChanged || this.slideBy !== 0) this.keepInView();
  }

  /**
   * The page says the sheet has settled at a height (5.1c, ruling 6): the bands change then, and
   * not while the sheet is dragged; shared ruling 4 then keeps the tile in view.
   */
  setSheet(height: SheetHeight) {
    if (height === this.sheet) return;
    this.sheet = height;
    if (this.applyBands()) this.keepInView();
  }

  private arrangement(): Arrangement {
    return this.sheetQuery.matches ? "sheet" : "side";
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
      // §7, shared ruling 3: the bands are the controller's own, from the window's width, whether
      // a region is selected and, on a phone, the panel's arrangement and the sheet's height. The
      // map element fills the app's own box under 900 px, so its height is the box's.
      bands: bandsFor(window.innerWidth, this.selected >= 0, {
        arrangement: this.arranged,
        sheet: this.sheet,
        appHeight: this.size.height,
      }),
      windowWidth: window.innerWidth,
    };
  }

  private regionBox(index: number) {
    return territoryBox(this.data, this.topo, index);
  }

  /**
   * Reads the map element's size and sizes the three canvases at one backing scale (ruling 5:
   * CSS × min(2, dpr); 6.3a-2, ruling 4: on a coarse pointer, no more than keeps the largest canvas,
   * the base, within Safari's limit). The layer change's copy is made from the base as sized here.
   */
  private measure() {
    const rect = this.root.getBoundingClientRect();
    this.size = { width: rect.width, height: rect.height };
    this.windowWidth = window.innerWidth;
    this.margin = marginFor(this.size);
    const outer = {
      width: this.size.width + 2 * this.margin.x,
      height: this.size.height + 2 * this.margin.y,
    };
    this.dpr = backingScale(
      outer,
      window.devicePixelRatio || 1,
      window.matchMedia("(pointer: coarse)").matches,
    );
    sizeCanvas(this.base, outer.width, outer.height, this.dpr);
    sizeCanvas(this.overlay, this.size.width, this.size.height, this.dpr);
    if (this.names)
      sizeCanvas(this.namesCanvas, outer.width, outer.height, this.dpr);
  }

  /** The land or inset hex under a point of the map element, or −1. */
  private regionHexAt(px: number, py: number): number {
    const m = screenToMap(this.view, this.size, px, py);
    const id = hexAtPoint(this.topo, m.x, m.y);
    if (id < 0) return -1;
    const kind = this.data.hexes.kind[id];
    return kind === KIND_LAND || kind === KIND_INSET ? id : -1;
  }

  /** The region of the land or inset hex under a point of the map element, or −1. */
  private regionAt(px: number, py: number): number {
    const id = this.regionHexAt(px, py);
    return id < 0 ? -1 : this.data.hexes.region[id];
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
    if (this.keepPending) this.keepInView();
    if (this.animation) return;
    if (!this.drawn || !sameExact(this.drawn, this.view))
      this.pendingBase = "settle";
    this.requestFrame();
    this.writeUrl();
  }

  /**
   * Selects a region, or none with −1, anchored at `anchor` (§7, shared ruling 4). `keep` false
   * leaves the view and the address to the caller (a search result's fly).
   */
  private select(index: number, anchor: number, keep = true) {
    if (index === this.selected) {
      // Another hex of the same region: the selection has not changed, so nothing moves.
      if (index >= 0) this.anchor = anchor;
      return;
    }
    // A pan for the last selection stops where it is: its target was worked out for that one.
    this.stopPan();
    // 5.1c, ruling 2: a selection made with none before opens the sheet at half; choosing another
    // tile keeps the height it has.
    if (this.selected < 0 && index >= 0) this.sheet = "half";
    this.selected = index;
    this.anchor = index >= 0 ? anchor : -1;
    this.root.dataset.selected =
      index >= 0 ? this.data.regions.regions[index].code : "";
    // 5.1e: a new A, or none, ends picking and the comparison (the panel's Close button clears both).
    if (this.pairing) {
      this.picking = false;
      this.compare = -1;
      this.compareAnchor = -1;
      this.root.dataset.compare = "";
      this.listener.compare(false, -1);
    }
    this.listener.select(this.selected, this.anchor);
    // 5.1f, ruling 1: when the panel opens or closes at the right the map slides with it, in one
    // move with shared ruling 4 (ruling 2). A fly (keep false) is its own move (ruling 3).
    this.applyBands(keep);
    if (keep) this.keepInView();
    this.overlayDirty = true;
    this.requestFrame();
    // A fly (keep false) writes the address once its end is known (5.3b, ruling 2).
    if (keep) this.writeUrl();
  }

  /**
   * Writes `data-bands` and, when the bands have changed, brings the view inside the limits of the
   * new map area (§7, shared ruling 3). With `slide`, a change of the right band is instead added to
   * the slide still to make (5.1f, ruling 1), whose target keepInView brings inside the limits.
   * True when they changed.
   */
  private applyBands(slide = false): boolean {
    const vp = this.viewport();
    const text = bandsText(vp.bands);
    if (this.root.dataset.bands === text) return false;
    this.root.dataset.bands = text;
    const right = vp.bands.right - this.bands.right;
    this.bands = vp.bands;
    // A running pan's target was worked out for the old map area.
    this.stopPan();
    if (slide && right !== 0) {
      this.slideBy += right / 2;
      return true;
    }
    const held = clampView(this.view, vp);
    if (!sameExact(held, this.view)) {
      this.view = held;
      this.viewDirty = true;
      if (this.drawn && !this.pendingBase) this.pendingBase = "bands";
      this.requestFrame();
    }
    return true;
  }

  /**
   * Stops the pan of shared ruling 4, 5.1f's slide, or a search result's fly, where it is, if one is
   * running. The part of a slide not yet made is kept, to be made with the next move.
   */
  private stopPan() {
    const a = this.animation;
    if (!a?.to && !a?.fly) return;
    if (a.slidePx) this.slideBy += a.slidePx * (1 - (a.k ?? 0));
    this.animation = null;
  }

  /**
   * The visitor has taken the map (a drag, a pinch, the wheel): no pan, no slide (5.1f, ruling 3),
   * and no check waiting.
   */
  private visitorTookMap() {
    this.stopPan();
    this.keepPending = false;
    this.slideBy = 0;
  }

  /**
   * §7, shared ruling 4, with 5.1f's slide: once no gesture is under way, the target is the view
   * slid by what is still to slide (5.1f, ruling 1), inside the limits. If the anchor hex's centre
   * would be outside the map area drawn in by s px on each side (by half its width or height where
   * that is smaller), the target is instead the view that puts that centre at the middle of the map
   * area (ruling 2). The map makes one move to the target, over `sheet`.
   */
  private keepInView() {
    // 5.1e, ruling 5: while comparing, the anchor kept in view is B's.
    const anchor = this.compare >= 0 ? this.compareAnchor : this.anchor;
    const keeps = this.selected >= 0 && anchor >= 0;
    if (!keeps && this.slideBy === 0) {
      this.keepPending = false;
      return;
    }
    if (this.inGesture || this.animation || this.pointers.size > 0) {
      this.keepPending = true;
      return;
    }
    this.keepPending = false;
    const vp = this.viewport();
    const slidePx = this.slideBy;
    this.slideBy = 0;
    let to = slidePx
      ? clampView(
          { ...this.view, cx: this.view.cx + slidePx / this.view.s },
          vp,
        )
      : this.view;
    const centred = keeps ? this.centredIfHidden(to, anchor, vp) : null;
    if (centred) to = centred;
    if ((!slidePx && !centred) || sameExact(to, this.view)) return;
    if (reducedMotion()) {
      this.setView(to);
      return;
    }
    this.animation = {
      from: this.view,
      px: 0,
      py: 0,
      factor: 1,
      to,
      slidePx,
      start: null,
      duration: MOTION.sheet,
    };
    this.gestureMoved();
    this.requestFrame();
  }

  /**
   * Shared ruling 4's test: if the anchor hex's centre is outside the map area drawn in by s px on
   * each side (by half its width or height where that is smaller) at `view`, the view at the same
   * s that puts that centre at the middle of the map area, inside the limits; else null.
   */
  private centredIfHidden(view: View, anchor: number, vp: Viewport) {
    const { top, right, bottom } = vp.bands;
    const area = { top, right: vp.width - right, bottom: vp.height - bottom };
    const inX = Math.min(view.s, area.right / 2);
    const inY = Math.min(view.s, (area.bottom - area.top) / 2);
    const hexes = this.data.hexes;
    const c = hexCentre(hexes.q[anchor], hexes.r[anchor]);
    const p = mapToScreen(view, vp, c.x, c.y);
    const inside =
      p.x >= inX &&
      p.x <= area.right - inX &&
      p.y >= area.top + inY &&
      p.y <= area.bottom - inY;
    return inside ? null : clampView(viewWithAreaMiddleAt(vp, c, view.s), vp);
  }

  private setHover(index: number) {
    if (index === this.hover) return;
    this.hover = index;
    this.overlayDirty = true;
    this.requestFrame();
  }

  /**
   * Zooms by `factor` about a point over `zoom-step` (0 under reduced motion); with `at`, bringing
   * that map point to the point as it zooms (5.1f, ruling 5).
   */
  private zoomStep(
    px: number,
    py: number,
    factor: number,
    at?: { x: number; y: number },
  ) {
    const reduced = reducedMotion();
    // 5.1d, ruling 4: a zoom ends a fly where it is, and starts from there; as for the pan of
    // shared ruling 4 (5.1b, ruling 5), the selection is checked again once the map settles. A
    // slide cut short so is made with that check (5.1f).
    if (this.animation?.fly || this.animation?.to) {
      this.stopPan();
      this.keepPending = true;
    }
    // A step taken while one is running starts from where the map is, towards the running
    // step's target times this factor, so two quick presses zoom by 1.5².
    const from = this.view;
    const aimed = this.animation
      ? this.animation.from.s * this.animation.factor
      : from.s;
    const vp = this.viewport();
    const by = (aimed * factor) / from.s;
    const target = at
      ? zoomBringing(vp, from, at, px, py, by)
      : zoomAbout(vp, from, px, py, by);
    const anim: Animation = {
      from,
      px,
      py,
      at,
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
    if (a.fly) {
      const { from, to, end } = a.fly;
      if (t >= 1) return end;
      const k = easeOut(t);
      return viewWithAreaMiddleAt(
        this.viewport(),
        { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k },
        a.from.s * (end.s / a.from.s) ** k,
      );
    }
    if (a.to) {
      const k = easeOut(t);
      a.k = k;
      return {
        cx: a.from.cx + (a.to.cx - a.from.cx) * k,
        cy: a.from.cy + (a.to.cy - a.from.cy) * k,
        s: a.from.s + (a.to.s - a.from.s) * k,
      };
    }
    if (a.at)
      return zoomBringing(
        this.viewport(),
        a.from,
        a.at,
        a.px,
        a.py,
        a.factor,
        easeOut(t),
      );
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
    // 5.3b, ruling 2: during a search's fly the address is the one the page has when it has ended.
    const view = this.animation?.fly?.end ?? this.view;
    const state: UrlState = {
      ...this.url,
      r,
      // 5.1e, ruling 6: B is `vs`.
      vs: this.compare >= 0 ? regions[this.compare].code : null,
      v: sameView(view, fallback) ? null : view,
    };
    // 6.3a-6, ruling 4: the same judgment drives Whole map, so the control and the address agree.
    this.listener.address(state.r !== null || state.v !== null);
    // 5.2c, ruling 2: the whole address, `/r/<slug>` or `/`, then the query.
    let address = writeAddress(state, regions);
    if (this.perf) address += `${address.includes("?") ? "&" : "?"}perf=1`;
    const { pathname, search, hash } = window.location;
    if (address === `${pathname}${search}`) return;
    window.history.replaceState(null, "", `${address}${hash}`);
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
        compare: this.compare,
      });
    }

    if (this.viewDirty || !this.drawnFirst) {
      const d = this.root.dataset;
      d.s = two(this.view.s);
      d.cx = two(this.view.cx);
      d.cy = two(this.view.cy);
      d.tier = zoomTier(this.view.s);
      if (!this.drawnFirst) {
        d.selected =
          this.selected >= 0
            ? this.data.regions.regions[this.selected].code
            : "";
        d.first = "true";
        if (this.awake) d.ready = "true";
        this.drawnFirst = true;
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
    // 5.1d, ruling 4: a press on the map ends a fly where it is.
    if (this.animation?.fly) this.animation = null;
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
      this.visitorTookMap();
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
      this.visitorTookMap();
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
    // A check or a slide that waited for this press (Esc while it was held, say) is made now; one
    // that waits for a gesture to settle is made then.
    if (this.keepPending) this.keepInView();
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
    const tap = { t, x, y };
    if (isDoubleClick(this.lastTap, tap)) {
      // The second click of a double click only zooms: the first selected, and the slide or pan it
      // started may have moved another region under this point. 5.1f, ruling 5: it zooms about the
      // map point under the first click, ending with it under the pointer, and ends the slide;
      // shared ruling 4 checks the selection once the map settles, as for a pan cut short.
      const at = this.lastTapAt ?? undefined;
      this.lastTap = null;
      this.lastTapAt = null;
      if (this.animation?.to) this.keepPending = true;
      this.stopPan();
      this.slideBy = 0;
      this.zoomStep(x, y, ZOOM_STEP_FACTOR, at);
      return;
    }
    this.lastTap = tap;
    this.lastTapAt = screenToMap(this.view, this.size, x, y);
    // The hex clicked is the selection's anchor (§7, shared ruling 4).
    const hex = this.regionHexAt(x, y);
    const region = hex < 0 ? -1 : this.data.hexes.region[hex];
    // 5.1e, rulings 2 and 3: while picking or comparing, another region's tile becomes B; A's own
    // tile does nothing; the sea ends picking, or closes the compare view, and keeps A.
    if (this.pairing) {
      if (region < 0) this.setPair(false, -1, -1);
      else if (region !== this.selected) this.setPair(false, region, hex);
      return;
    }
    this.select(region, hex);
  }

  private onWheel(e: WheelEvent) {
    e.preventDefault();
    const p = this.local(e);
    this.animation = null;
    this.keepPending = false;
    this.slideBy = 0;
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
    // 5.1b, ruling 6: + and − zoom about the middle of the map area, as the zoom buttons do.
    if (e.key === "+" || e.key === "=") this.zoomButton(ZOOM_STEP_FACTOR);
    else if (e.key === "-") this.zoomButton(1 / ZOOM_STEP_FACTOR);
    // Shared ruling 8: Esc ends picking, then closes the compare view, then clears the selection.
    else if (e.key === "Escape") {
      if (this.pairing) this.setPair(false, -1, -1);
      else this.select(-1, -1);
    }
    // 5.1e, ruling 2: `c` starts picking, ends it, or closes the compare view (not in a text field).
    else if (e.key === "c" || e.key === "C") {
      // A held key does not toggle again and again.
      if (this.selected < 0 || e.repeat) return;
      this.toggleCompare();
    } else if (ARROW_KEYS.includes(e.key)) {
      // 5.1e, rulings 2 and 3: the arrow keys do nothing while picking or comparing.
      if (this.pairing) return;
      // 5.3b, ruling 1 (replacing 5.1d's "or on nothing"): the arrow keys move the selection only
      // while the focus is on the map element itself. Anywhere else, the page's body included, they
      // are the browser's: after a click on the panel's text they scroll the panel.
      if (target !== this.root) return;
      this.arrowKey(e.key as ArrowKey);
    } else {
      // Ruling 2: the keys 1 to 9 choose the nine layers.
      const layer = layerForKey(e.key);
      if (!layer) return;
      this.setChoice({ ...this.choice, layer });
    }
    e.preventDefault();
  }

  /**
   * 5.1d, ruling 5: an arrow key selects the nearest region in its quarter, anchored at its seat
   * hex (shared ruling 4 keeps it in view); with none selected, the region whose seat hex centre is
   * nearest the middle of the map area. A selection ends a fly where it is (select → stopPan); a
   * key whose quarter is empty does nothing.
   */
  private arrowKey(key: ArrowKey) {
    const next =
      this.selected >= 0
        ? arrowTarget(this.data, this.selected, key)
        : nearestRegionTo(this.data, areaMiddle(this.viewport(), this.view));
    if (next >= 0) this.selectRegion(next);
  }

  /**
   * A resize (5.1f, ruling 4, amending 4.2b's ruling 7): the map point at the middle of the map area
   * stays there; s stays, but for the national view's and the selected region's view's, which become
   * the new map area's; then the limits; then shared ruling 4. A cut.
   */
  private onResize() {
    const before = this.size;
    const was: Viewport = {
      width: before.width,
      height: before.height,
      bands: this.bands,
      windowWidth: this.windowWidth,
    };
    this.measure();
    if (
      before.width === this.size.width &&
      before.height === this.size.height &&
      this.drawn
    )
      return;
    // 5.1c, ruling 13: a window that comes to show the sheet shows it at half (ruling 2).
    const arrangement = this.arrangement();
    if (arrangement !== this.arranged) {
      this.arranged = arrangement;
      if (arrangement === "sheet") this.sheet = "half";
    }
    // A slide under way was worked out for the old size: it stops, and what is left of it is made
    // with shared ruling 4's check below. A fly works its frames out afresh, and a pan of shared
    // ruling 4 alone is left as it was before 5.1f.
    const sliding = !!this.animation?.slidePx;
    if (sliding) this.stopPan();
    const now = this.viewport();
    this.view =
      was.width > 0 && was.height > 0
        ? viewAfterResize(
            this.view,
            was,
            now,
            this.selected >= 0 ? this.regionBox(this.selected) : null,
          )
        : clampView(this.view, now);
    this.viewDirty = true;
    this.overlayDirty = true;
    this.pendingBase = this.drawn ? "resize" : "first";
    // A window that crosses 900 or 1,280 px, or turns between upright and sideways, changes the
    // bands: shared ruling 4 then applies.
    if (this.applyBands() || sliding) this.keepInView();
    this.requestFrame();
  }
}

/** `data-bands`: the bands as `top,right,bottom` in whole px (§7, shared ruling 3). */
function bandsText(b: Bands): string {
  return `${Math.round(b.top)},${Math.round(b.right)},${Math.round(b.bottom)}`;
}

/** Sets a canvas's CSS size and backing store; leaves it alone (and so not cleared) when unchanged. */
function sizeCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  dpr: number,
) {
  const w = backingPixels(width, dpr);
  const h = backingPixels(height, dpr);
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
