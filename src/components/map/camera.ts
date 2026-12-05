// The arithmetic of moving the map (session 4.2b, rulings 2, 4 and 5): panning, zooming about a
// point, the wheel, the base canvas moved and scaled as a bitmap, and when it must be redrawn.
// Pure functions: the component in HexMap.tsx calls them and touches the DOM.
import {
  clampView,
  mapToScreen,
  nationalView,
  screenToMap,
  type View,
  type Viewport,
} from "../../lib/view";
import { ZOOM } from "../../lib/tokens";

export type Size = { width: number; height: number };
export type Margin = { x: number; y: number };
/** The base canvas's CSS transform: `translate(tx, ty) scale(k)` from its top left. */
export type BaseTransform = { tx: number; ty: number; k: number };

/** A press that moves less than this many CSS px before release is a click (ruling 5). */
export const CLICK_SLOP = 6;
/** Two clicks this close in time (ms) and space (px) are a double click. */
export const DOUBLE_CLICK_MS = 300;
const DOUBLE_CLICK_PX = 20;
/** The zoom of a double click and of the `+` and `-` keys (ruling 4). */
export const ZOOM_STEP_FACTOR = 1.5;
/** The wheel zooms by e^(−deltaY × this) for a delta in pixels; a trackpad pinch by the second. */
export const WHEEL_ZOOM_PER_PX = 0.002;
export const PINCH_ZOOM_PER_PX = 0.01;

/** The view after a drag of (dx, dy) CSS px, held to the limits. */
export function panBy(vp: Viewport, view: View, dx: number, dy: number): View {
  return clampView(
    { cx: view.cx - dx / view.s, cy: view.cy - dy / view.s, s: view.s },
    vp,
  );
}

/**
 * The view after zooming by `factor` about the screen point (px, py) in CSS px from the map
 * element's top left: s is held between the national view's and 90 first, then the map point
 * under (px, py) is kept there, then the middle is held inside the cell box.
 */
export function zoomAbout(
  vp: Viewport,
  view: View,
  px: number,
  py: number,
  factor: number,
): View {
  const s = Math.min(ZOOM.maxS, Math.max(nationalView(vp).s, view.s * factor));
  const p = screenToMap(view, vp, px, py);
  return clampView(
    {
      cx: p.x - (px - vp.width / 2) / s,
      cy: p.y - (py - vp.height / 2) / s,
      s,
    },
    vp,
  );
}

/**
 * 5.1f, ruling 5: a zoom by `factor` that brings the map point `at` to the screen point (px, py),
 * `k` of the way (0 to 1): s goes by equal ratios and `at`'s place on screen in a straight line from
 * where it is in `view`. s is held between the national view's and 90 first; then the limits.
 */
export function zoomBringing(
  vp: Viewport,
  view: View,
  at: { x: number; y: number },
  px: number,
  py: number,
  factor: number,
  k = 1,
): View {
  const s = Math.min(
    ZOOM.maxS,
    Math.max(nationalView(vp).s, view.s * factor ** k),
  );
  const q = mapToScreen(view, vp, at.x, at.y);
  const qx = q.x + (px - q.x) * k;
  const qy = q.y + (py - q.y) * k;
  return clampView(
    {
      cx: at.x - (qx - vp.width / 2) / s,
      cy: at.y - (qy - vp.height / 2) / s,
      s,
    },
    vp,
  );
}

/** The zoom factor of one wheel event. `deltaMode` 1 is lines (16 px each); `ctrlKey` marks a trackpad pinch. */
export function wheelFactor(
  deltaY: number,
  deltaMode: number,
  ctrlKey: boolean,
): number {
  const px =
    deltaMode === 1 ? deltaY * 16 : deltaMode === 2 ? deltaY * 400 : deltaY;
  return Math.exp(-px * (ctrlKey ? PINCH_ZOOM_PER_PX : WHEEL_ZOOM_PER_PX));
}

/** Safari on iOS and iPadOS up to 17 refuses a canvas of more pixels than this (AUDIT B2). */
export const CANVAS_MAX_PIXELS = 16_777_216;

/** A canvas side's backing length for a CSS length at `scale`, as the controller sizes it. */
export function backingPixels(css: number, scale: number): number {
  return Math.max(1, Math.round(css * scale));
}

/**
 * The canvases' backing scale (6.3a-2, ruling 4), from the largest canvas's CSS size, the screen's
 * density and whether the primary pointer is coarse: `min(2, density)`, and on a coarse pointer no
 * more than keeps that canvas, its sides rounded as the controller rounds them, within
 * CANVAS_MAX_PIXELS. The square root of the limit over the area can round over by a row; the scale
 * then comes down a backing pixel at a time on the longer side until it fits.
 */
export function backingScale(
  css: Size,
  density: number,
  coarse: boolean,
): number {
  let scale = Math.min(2, density);
  const fits = (s: number) =>
    backingPixels(css.width, s) * backingPixels(css.height, s) <=
    CANVAS_MAX_PIXELS;
  if (!coarse || fits(scale)) return scale;
  scale = Math.sqrt(CANVAS_MAX_PIXELS / (css.width * css.height));
  const longer = Math.max(css.width, css.height);
  while (!fits(scale)) scale = (backingPixels(longer, scale) - 1) / longer;
  return scale;
}

/**
 * The base canvas's margin round the map element, in CSS px: half the map element on each side,
 * so the bitmap covers the element until a drag passes half its size, or until s falls to half the
 * s it was drawn at (the same moment ruling 2's scale limit forces a redraw).
 */
export function marginFor(size: Size): Margin {
  return { x: Math.round(size.width / 2), y: Math.round(size.height / 2) };
}

/**
 * Where the base canvas goes for `view`, given the view it was drawn at. The canvas is (W + 2mx)
 * by (H + 2my) CSS px, and at rest sits at (−mx, −my).
 */
export function baseTransform(
  drawn: View,
  margin: Margin,
  view: View,
  size: Size,
): BaseTransform {
  const k = view.s / drawn.s;
  return {
    tx:
      (-margin.x - size.width / 2) * k +
      (drawn.cx - view.cx) * view.s +
      size.width / 2,
    ty:
      (-margin.y - size.height / 2) * k +
      (drawn.cy - view.cy) * view.s +
      size.height / 2,
    k,
  };
}

/** Whether the moved and scaled base still covers the whole map element. */
export function baseCovers(
  t: BaseTransform,
  margin: Margin,
  size: Size,
): boolean {
  const eps = 1e-6;
  return (
    t.tx <= eps &&
    t.ty <= eps &&
    t.tx + t.k * (size.width + 2 * margin.x) >= size.width - eps &&
    t.ty + t.k * (size.height + 2 * margin.y) >= size.height - eps
  );
}

/** Ruling 2's redraw forced mid-gesture: s past twice or half the drawn s, or the base no longer covering. */
export function forcedRedraw(
  drawnS: number,
  s: number,
  t: BaseTransform,
  margin: Margin,
  size: Size,
): boolean {
  return s > 2 * drawnS || s < drawnS / 2 || !baseCovers(t, margin, size);
}

export type Tap = { t: number; x: number; y: number };

export function isDoubleClick(last: Tap | null, now: Tap): boolean {
  return (
    last !== null &&
    now.t - last.t <= DOUBLE_CLICK_MS &&
    Math.hypot(now.x - last.x, now.y - last.y) <= DOUBLE_CLICK_PX
  );
}

/** DESIGN.md §2.7's `ease`, cubic-bezier(0.2, 0.8, 0.2, 1), as a function of time from 0 to 1. */
export function easeOut(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const [x1, y1, x2, y2] = [0.2, 0.8, 0.2, 1];
  const bez = (u: number, a: number, b: number) =>
    3 * (1 - u) * (1 - u) * u * a + 3 * (1 - u) * u * u * b + u * u * u;
  // x(u) rises monotonically for these control points: find u with x(u) = t by bisection.
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (bez(mid, x1, x2) < t) lo = mid;
    else hi = mid;
  }
  return bez((lo + hi) / 2, y1, y2);
}
