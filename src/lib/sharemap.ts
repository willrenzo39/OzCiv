// The share card's maps (PHASES 5.2c, rulings 4 and 6; DESIGN.md §7): pure functions of the site
// files that return SVG strings, which the card shows as images from a data address. The region's
// map is the terrain view of 4.2a's fills with shade and grain, the settlement cores, every border
// of DESIGN.md §3.4 at the widths `s` gives, the inset hexes with their dashed rings, and the
// territory outlined as selected at fixed widths; no names, glyphs, sea dots or markers. The
// locator is every hex that has a region as a mark in flat `ink`, with a ring on the seat hex. The
// home card's map is the whole terrain view with state borders and coastline.
import { rgbCss } from "./colour";
import {
  KIND_COAST_RING,
  KIND_INSET,
  KIND_LAND,
  KIND_SEA_WONDER,
  type SiteData,
} from "./data";
import { coreDrawn, coreOpacity, terrainFill } from "./fills";
import { HEX_CORNERS, hexCentre, SQRT3 } from "./hex";
import {
  BORDERS,
  CORE,
  INSET_RING,
  lineWidth,
  MAP,
  UI,
  ZOOM,
  type LineWidth,
} from "./tokens";
import {
  buildTopology,
  regionBoundary,
  type Edge,
  type Topology,
} from "./topology";
import { territoryBox, zoomTier, type MapBox, type View } from "./view";

/**
 * The card's map box: `width` by `height` px, laid at the card's x = `left` (right of the left
 * side's 668 px). The middle of the territory's box is drawn at (`middleX`, `middleY`) in it, the
 * card's point (914, 315), as design/share-card.html draws it.
 */
export const SHARE_MAP = {
  left: 668,
  width: 532,
  height: 630,
  middleX: 246,
  middleY: 315,
  maxS: 46,
  /** The share of the box's width and height the territory's box may fill. */
  fill: 0.55,
} as const;

/** The selected outline's fixed widths on the card (DESIGN.md §7): the case, then the line. */
const SELECT_CASE_PX = 11;
const SELECT_PX = 5.5;
/** Each fill's corners sit this many px further out, so no sea shows between neighbours. */
const SEAM_PX = 0.5;

/** The locator (ruling 4): its inside, within a 3 px edge, and the room left on each side. */
export const LOCATOR = {
  width: 190,
  height: 170,
  spare: 9,
  /** The ring on the seat hex: 17 px across, a 2.5 px line and a 5 px dot. */
  ring: 17,
  ringLine: 2.5,
  dot: 5,
} as const;

const topologies = new WeakMap<SiteData, Topology>();

function topologyOf(data: SiteData): Topology {
  let topo = topologies.get(data);
  if (!topo) topologies.set(data, (topo = buildTopology(data)));
  return topo;
}

/**
 * The card's view of a region (ruling 4): the middle of the box round the territory's hex centres
 * at the box's middle point, and `s` 46 or less: the largest at which that box, grown by one map
 * unit on each side, fits 55% of the box across and down.
 */
export function shareMapView(data: SiteData, regionIndex: number): View {
  const box = territoryBox(data, topologyOf(data), regionIndex);
  const s = Math.min(
    SHARE_MAP.maxS,
    (SHARE_MAP.fill * SHARE_MAP.width) / (box.maxX - box.minX + 2),
    (SHARE_MAP.fill * SHARE_MAP.height) / (box.maxY - box.minY + 2),
  );
  return { cx: (box.minX + box.maxX) / 2, cy: (box.minY + box.maxY) / 2, s };
}

const n1 = (v: number) => {
  const t = v.toFixed(1);
  return t === "-0.0" ? "0.0" : t;
};

/** Draws map units onto an SVG box: a view, and the SVG point the view's (cx, cy) goes to. */
class Plot {
  constructor(
    private readonly view: View,
    private readonly ox: number,
    private readonly oy: number,
    private readonly width: number,
    private readonly height: number,
  ) {}

  get s() {
    return this.view.s;
  }

  x(mx: number) {
    return this.ox + (mx - this.view.cx) * this.view.s;
  }

  y(my: number) {
    return this.oy + (my - this.view.cy) * this.view.s;
  }

  /** Whether a point in map units is within `pad` px of the box. */
  near(mx: number, my: number, pad: number) {
    const x = this.x(mx);
    const y = this.y(my);
    return (
      x >= -pad && x <= this.width + pad && y >= -pad && y <= this.height + pad
    );
  }

  /** A hexagon of corner radius `k` × the true one, plus `extraPx` px, as one closed subpath. */
  hex(mx: number, my: number, k: number, extraPx: number) {
    const f = (k + (extraPx / this.view.s) * SQRT3) * this.view.s;
    const cx = this.x(mx);
    const cy = this.y(my);
    let d = "";
    for (let c = 0; c < 6; c++)
      d += `${c ? "L" : "M"}${n1(cx + HEX_CORNERS[c].x * f)},${n1(cy + HEX_CORNERS[c].y * f)}`;
    return `${d}Z`;
  }

  /** Side `side` of the hex centred at (mx, my), as one open subpath. */
  side(mx: number, my: number, side: number) {
    const a = HEX_CORNERS[side];
    const b = HEX_CORNERS[(side + 1) % 6];
    const s = this.view.s;
    const cx = this.x(mx);
    const cy = this.y(my);
    return `M${n1(cx + a.x * s)},${n1(cy + a.y * s)}L${n1(cx + b.x * s)},${n1(cy + b.y * s)}`;
  }
}

function centreOf(data: SiteData, id: number) {
  return hexCentre(data.hexes.q[id], data.hexes.r[id]);
}

const path = (fill: string, d: string, extra = "") =>
  d ? `<path fill="${fill}"${extra} d="${d}"/>` : "";

const stroke = (colour: string, widthPx: number, d: string, extra = "") =>
  d
    ? `<path fill="none" stroke="${colour}" stroke-width="${widthPx}" stroke-linecap="round" stroke-linejoin="round"${extra} d="${d}"/>`
    : "";

/** The kinds of line the terrain map draws, and the widths `s` gives them. */
type Lines = {
  territory: boolean;
  coastEdge: boolean;
};

/**
 * The terrain view inside an SVG of `width` by `height`, with the view's (cx, cy) at (ox, oy), in
 * DESIGN.md §3.2's order: sea, coast-ring cells, land fills, settlement cores, territory borders,
 * coast edges, coastline, state borders, inset hexes with their rings.
 */
function terrainBody(data: SiteData, plot: Plot, lines: Lines): string {
  const { count, kind, pop } = data.hexes;
  const topo = topologyOf(data);
  const s = plot.s;
  const reach = s; // a hex is drawn when its centre is within one hex width of the box
  const shallow: string[] = [];
  const fills = new Map<string, string[]>();
  const cores = new Map<string, string[]>();
  const coreK = zoomTier(s) === "national" ? CORE.widthNational : CORE.width;
  const insets: number[] = [];

  for (let id = 0; id < count; id++) {
    const k = kind[id];
    const c = centreOf(data, id);
    if (!plot.near(c.x, c.y, reach)) continue;
    if (k === KIND_COAST_RING || k === KIND_SEA_WONDER) {
      shallow.push(plot.hex(c.x, c.y, 1, SEAM_PX));
      continue;
    }
    if (k === KIND_INSET) {
      insets.push(id);
      continue;
    }
    if (k !== KIND_LAND) continue;
    const style = rgbCss(terrainFill(data, id));
    let group = fills.get(style);
    if (!group) fills.set(style, (group = []));
    group.push(plot.hex(c.x, c.y, 1, SEAM_PX));
    if (coreDrawn(pop[id])) {
      const alpha = (Math.round(coreOpacity(pop[id]) * 1000) / 1000).toString();
      let g = cores.get(alpha);
      if (!g) cores.set(alpha, (g = []));
      g.push(plot.hex(c.x, c.y, coreK, 0));
    }
  }

  const edges = (list: readonly Edge[]) => {
    let d = "";
    for (const e of list) {
      if (kind[e.hex] === KIND_INSET) continue; // drawn with the inset hexes
      const c = centreOf(data, e.hex);
      if (plot.near(c.x, c.y, reach)) d += plot.side(c.x, c.y, e.side);
    }
    return d;
  };
  const width = (w: LineWidth) => Number(lineWidth(w, s).toFixed(3));

  let svg = path(MAP.shallow, shallow.join(""));
  for (const [style, ds] of fills) svg += path(style, ds.join(""));
  for (const [alpha, ds] of cores)
    svg += path(MAP.lights, ds.join(""), ` fill-opacity="${alpha}"`);
  if (lines.territory && s >= ZOOM.territoryBordersFrom)
    svg += stroke(
      BORDERS.territory.colour,
      width(BORDERS.territory.width),
      edges(topo.edges.territory),
    );
  if (lines.coastEdge)
    svg += stroke(
      BORDERS.coastEdge.colour,
      width(BORDERS.coastEdge.width),
      edges(topo.edges.coastEdge),
    );
  svg += stroke(
    BORDERS.coastline.colour,
    width(BORDERS.coastline.width),
    edges(topo.edges.coastline),
  );
  svg += stroke(
    BORDERS.state.colour,
    width(BORDERS.state.width),
    edges(topo.edges.state),
  );

  // Inset hexes with their dashed rings (DESIGN.md §6.1), without their labels.
  const ring = Math.max(INSET_RING.radius * s, INSET_RING.minRadius);
  const small = s < ZOOM.stateFrom;
  for (const id of insets) {
    const c = centreOf(data, id);
    if (!plot.near(c.x, c.y, ring + s)) continue;
    svg += path(rgbCss(terrainFill(data, id)), plot.hex(c.x, c.y, 1, SEAM_PX));
    if (coreDrawn(pop[id]))
      svg += path(
        MAP.lights,
        plot.hex(c.x, c.y, coreK, 0),
        ` fill-opacity="${coreOpacity(pop[id]).toFixed(3)}"`,
      );
    let outline = "";
    for (let side = 0; side < 6; side++) outline += plot.side(c.x, c.y, side);
    svg += stroke(
      BORDERS.coastline.colour,
      width(BORDERS.coastline.width),
      outline,
    );
    const dash = (small ? INSET_RING.dashSmall : INSET_RING.dash).join(" ");
    svg += `<circle cx="${n1(plot.x(c.x))}" cy="${n1(plot.y(c.y))}" r="${n1(ring)}" fill="none" stroke="${MAP.frame}" stroke-width="${small ? INSET_RING.lineWidthSmall : INSET_RING.lineWidth}" stroke-dasharray="${dash}"/>`;
  }
  return svg;
}

function svgOf(width: number, height: number, body: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${MAP.sea}"/>${body}</svg>`;
}

/** A region's share map (ruling 4), the card's map box as an SVG string. */
export function shareMapSvg(data: SiteData, regionIndex: number): string {
  const { width, height, middleX, middleY } = SHARE_MAP;
  const plot = new Plot(
    shareMapView(data, regionIndex),
    middleX,
    middleY,
    width,
    height,
  );
  let body = terrainBody(data, plot, { territory: true, coastEdge: true });
  let outline = "";
  for (const e of regionBoundary(topologyOf(data), regionIndex)) {
    const c = centreOf(data, e.hex);
    outline += plot.side(c.x, c.y, e.side);
  }
  body += stroke(BORDERS.selectCase.colour, SELECT_CASE_PX, outline);
  body += stroke(BORDERS.select.colour, SELECT_PX, outline);
  return svgOf(width, height, body);
}

/** The box round the centres of every land and inset hex. */
function landBox(data: SiteData): MapBox {
  const box = {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
  };
  const { count, kind } = data.hexes;
  for (let id = 0; id < count; id++) {
    if (kind[id] !== KIND_LAND && kind[id] !== KIND_INSET) continue;
    const c = centreOf(data, id);
    box.minX = Math.min(box.minX, c.x);
    box.maxX = Math.max(box.maxX, c.x);
    box.minY = Math.min(box.minY, c.y);
    box.maxY = Math.max(box.maxY, c.y);
  }
  return box;
}

/**
 * The view that fits every land and inset hex, whole, inside `width` by `height` with `spare` px on
 * each side, centred.
 */
function fitAll(
  data: SiteData,
  width: number,
  height: number,
  spare: number,
): View {
  const box = landBox(data);
  const s = Math.min(
    (width - 2 * spare) / (box.maxX - box.minX + 1),
    (height - 2 * spare) / (box.maxY - box.minY + 2 / SQRT3),
  );
  return { cx: (box.minX + box.maxX) / 2, cy: (box.minY + box.maxY) / 2, s };
}

/**
 * The locator (ruling 4), its inside as an SVG string: every hex that has a region as a mark in
 * flat `ink`, fitted with 9 px to spare on each side, and the seat hex ringed in `pip`. At this
 * size a row of hexes reads as a bar, so each run of neighbouring hexes in a row is drawn as one.
 */
export function locatorSvg(data: SiteData, regionIndex: number): string {
  const { width, height, spare } = LOCATOR;
  const view = fitAll(data, width, height, spare);
  const plot = new Plot(view, width / 2, height / 2, width, height);
  const { count, q, r, region } = data.hexes;
  const rows = new Map<number, number[]>();
  for (let id = 0; id < count; id++) {
    if (region[id] < 0) continue;
    let row = rows.get(r[id]);
    if (!row) rows.set(r[id], (row = []));
    row.push(q[id]);
  }
  const half = (SQRT3 / 4) * view.s; // rows are √3 ÷ 2 apart: each bar is that tall
  let d = "";
  for (const [row, qs] of rows) {
    qs.sort((a, b) => a - b);
    for (let i = 0; i < qs.length;) {
      let j = i;
      while (j + 1 < qs.length && qs[j + 1] === qs[j] + 1) j++;
      const y = plot.y((row * SQRT3) / 2);
      const x0 = plot.x(qs[i] + row / 2 - 0.5);
      const x1 = plot.x(qs[j] + row / 2 + 0.5);
      d += `M${n1(x0)},${n1(y - half)}H${n1(x1)}V${n1(y + half)}H${n1(x0)}Z`;
      i = j + 1;
    }
  }
  const seat = centreOf(data, data.regions.regions[regionIndex].seatHex);
  const sx = n1(plot.x(seat.x));
  const sy = n1(plot.y(seat.y));
  const ring = `<circle cx="${sx}" cy="${sy}" r="${LOCATOR.ring / 2}" fill="none" stroke="${UI.pip}" stroke-width="${LOCATOR.ringLine}"/><circle cx="${sx}" cy="${sy}" r="${LOCATOR.dot / 2}" fill="${UI.pip}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${UI.panel}"/>${path(UI.ink, d)}${ring}</svg>`;
}

/**
 * The home card's map (ruling 6): the whole map on the terrain view, with state borders and
 * coastline, fitted to `width` by `height` with 20 px to spare on each side.
 */
export function homeMapSvg(
  data: SiteData,
  width: number,
  height: number,
): string {
  const view = fitAll(data, width, height, 20);
  const plot = new Plot(view, width / 2, height / 2, width, height);
  return svgOf(
    width,
    height,
    terrainBody(data, plot, { territory: false, coastEdge: false }),
  );
}
