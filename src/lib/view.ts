// The national and region views with their limits (PHASES 4.2, shared rulings 1 and 4).
// A view is (cx, cy, s): (cx, cy) is the map point at the middle of the map element, and s is the
// drawn hex width in CSS pixels. The map area is the map element less the bands a layout reserves.
import type { HexFile, FirstStage } from "./data";
import { hexCentre, SQRT3, type Point } from "./hex";
import type { Topology } from "./topology";
import { ZOOM } from "./tokens";

export type View = { cx: number; cy: number; s: number };

/** A box in map units. */
export type MapBox = { minX: number; maxX: number; minY: number; maxY: number };

/**
 * The bands reserved from the map element, in CSS pixels: at the top and foot by the layout, and at
 * the right by the panel while it shows (5.1b; §7, shared ruling 3).
 */
export type Bands = { top: number; right: number; bottom: number };

export type Viewport = {
  /** The map element's size in CSS pixels. */
  width: number;
  height: number;
  bands: Bands;
  /** The window's width: under 900 px the margins and the region view's cap are smaller. */
  windowWidth: number;
};

export type ZoomTier = "national" | "state" | "city";

/** The box round every cell's centre in the committed grid: x from −68 to 76, y from r = 45 to r = 200. */
export const CELL_BOX: MapBox = {
  minX: -68,
  maxX: 76,
  minY: (45 * SQRT3) / 2,
  maxY: (200 * SQRT3) / 2,
};

const NARROW_WINDOW = 900;
const REGION_SHARE = 0.55;
/** The region view's largest s (56 under a 900 px window). */
export const REGION_MAX_S = 62;
const REGION_MAX_S_NARROW = 56;

/** The box round the centres of the given hexes. */
function boxOf(hexes: HexFile, ids: Iterable<number>): MapBox {
  const box = {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
  };
  for (const id of ids) {
    const c = hexCentre(hexes.q[id], hexes.r[id]);
    box.minX = Math.min(box.minX, c.x);
    box.maxX = Math.max(box.maxX, c.x);
    box.minY = Math.min(box.minY, c.y);
    box.maxY = Math.max(box.maxY, c.y);
  }
  return box;
}

/** The box round every cell's centre. For the committed grid it is CELL_BOX. */
export function cellBox(hexes: HexFile): MapBox {
  return boxOf(hexes, hexes.q.keys());
}

/** The box round a region's hex centres. */
export function territoryBox(
  data: FirstStage,
  topo: Topology,
  regionIndex: number,
): MapBox {
  return boxOf(data.hexes, topo.regionHexes[regionIndex]);
}

/**
 * The map area: its width and height, and how far its middle is right of and below the map
 * element's middle, in CSS pixels.
 */
function mapArea(vp: Viewport) {
  return {
    width: vp.width - vp.bands.right,
    height: vp.height - vp.bands.top - vp.bands.bottom,
    shiftX: -vp.bands.right / 2,
    shiftY: (vp.bands.top - vp.bands.bottom) / 2,
  };
}

/** A view that puts the map point `p` at the middle of the map area, at hex width `s`. */
export function viewWithAreaMiddleAt(vp: Viewport, p: Point, s: number): View {
  const { shiftX, shiftY } = mapArea(vp);
  return { cx: p.x - shiftX / s, cy: p.y - shiftY / s, s };
}

/** The map point at the middle of the map area. */
export function areaMiddle(vp: Viewport, view: View): Point {
  const { shiftX, shiftY } = mapArea(vp);
  return { x: view.cx + shiftX / view.s, y: view.cy + shiftY / view.s };
}

/** A view that puts the middle of `box` at the middle of the map area, at hex width `s`. */
function centredOn(vp: Viewport, box: MapBox, s: number): View {
  return viewWithAreaMiddleAt(
    vp,
    { x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 },
    s,
  );
}

/** The largest s at which `box`, grown by one map unit on each side, fits a space of w × h px. */
function fitS(box: MapBox, w: number, h: number): number {
  return Math.min(w / (box.maxX - box.minX + 2), h / (box.maxY - box.minY + 2));
}

/**
 * The national view: the largest s at which the cell box, grown by one map unit on each side, fits
 * the map area less 20 px on each side (8 px under a 900 px window); centred.
 */
export function nationalView(vp: Viewport, box: MapBox = CELL_BOX): View {
  const { width, height } = mapArea(vp);
  const margin = vp.windowWidth < NARROW_WINDOW ? 8 : 20;
  return centredOn(vp, box, fitS(box, width - 2 * margin, height - 2 * margin));
}

/**
 * A region's view: centred on the middle of its territory's box, at the largest s at which that box,
 * grown by one map unit on each side, fits 55% of the map area's width and height; s held between
 * the national view's and 62 (56 under a 900 px window).
 */
export function regionView(
  vp: Viewport,
  territory: MapBox,
  box: MapBox = CELL_BOX,
): View {
  const { width, height } = mapArea(vp);
  const cap =
    vp.windowWidth < NARROW_WINDOW ? REGION_MAX_S_NARROW : REGION_MAX_S;
  const s = Math.min(
    cap,
    Math.max(
      nationalView(vp, box).s,
      fitS(territory, REGION_SHARE * width, REGION_SHARE * height),
    ),
  );
  return centredOn(vp, territory, s);
}

/**
 * The limits: s from the national view's to 90, and the map point at the middle of the map area
 * inside the cell box (§7, shared ruling 3; with no bands that is the map element's middle).
 */
export function clampView(
  view: View,
  vp: Viewport,
  box: MapBox = CELL_BOX,
): View {
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));
  const s = clamp(view.s, nationalView(vp, box).s, ZOOM.maxS);
  const mid = areaMiddle(vp, { ...view, s });
  const x = clamp(mid.x, box.minX, box.maxX);
  const y = clamp(mid.y, box.minY, box.maxY);
  const held = viewWithAreaMiddleAt(vp, { x, y }, s);
  // An axis that was not held keeps its exact number.
  return {
    cx: x === mid.x ? view.cx : held.cx,
    cy: y === mid.y ? view.cy : held.cy,
    s,
  };
}

/** Whether two hex widths are equal as the address writes them, to two decimals. */
function sameS(a: number, b: number): boolean {
  return a.toFixed(2) === b.toFixed(2);
}

/**
 * 5.1f, ruling 4: the view after a resize. The map point at the middle of the map area before is at
 * the middle after. s becomes the new national view's if it was the old one's, else the region
 * view's of `regionBox` (the selected region's, or null) if it was the old one's, else it is kept;
 * "was" is to two decimals. Then the limits.
 */
export function viewAfterResize(
  view: View,
  before: Viewport,
  after: Viewport,
  regionBox: MapBox | null,
  box: MapBox = CELL_BOX,
): View {
  let s = view.s;
  if (sameS(s, nationalView(before, box).s)) s = nationalView(after, box).s;
  else if (regionBox && sameS(s, regionView(before, regionBox, box).s))
    s = regionView(after, regionBox, box).s;
  const mid = areaMiddle(before, view);
  return clampView(viewWithAreaMiddleAt(after, mid, s), after, box);
}

/** On load: `v` if given, brought inside the limits; else the region view of `r`; else the national view. */
export function initialView(
  vp: Viewport,
  v: View | null,
  regionBox: MapBox | null,
  box: MapBox = CELL_BOX,
): View {
  if (v) return clampView(v, vp, box);
  if (regionBox) return regionView(vp, regionBox, box);
  return nationalView(vp, box);
}

/** The zoom tier of a hex width (DESIGN.md §3.1). */
export function zoomTier(s: number): ZoomTier {
  return s < ZOOM.stateFrom ? "national" : s < ZOOM.cityFrom ? "state" : "city";
}

/** A map point on screen, in CSS pixels from the map element's top left. */
export function mapToScreen(
  view: View,
  vp: Pick<Viewport, "width" | "height">,
  x: number,
  y: number,
): Point {
  return {
    x: (x - view.cx) * view.s + vp.width / 2,
    y: (y - view.cy) * view.s + vp.height / 2,
  };
}

/** The map point under a screen point. */
export function screenToMap(
  view: View,
  vp: Pick<Viewport, "width" | "height">,
  px: number,
  py: number,
): Point {
  return {
    x: (px - vp.width / 2) / view.s + view.cx,
    y: (py - vp.height / 2) / view.s + view.cy,
  };
}
