// Markers (PHASES 4.2c, ruling 6; DESIGN.md §2.6): which facilities and wonders a hex shows, in
// what order, and where the row sits on screen. Drawn at the city tier only.
import type { HexFile, Point, PointKind, PointsFile } from "./data";
import { hexCentre } from "./hex";
import type { IconName } from "./icons";
import { MARKER } from "./tokens";
import { mapToScreen, zoomTier, type View } from "./view";

export type MarkerIcon = { icon: IconName; reversed: boolean };

/** One hex's markers: the first three points in order, and how many are not drawn. */
export type HexMarkers = {
  hex: number;
  points: Point[];
  icons: MarkerIcon[];
  more: number;
};

/** A rectangle in CSS px of the map element: what is drawn is what falls inside it. */
export type Area = { x0: number; y0: number; x1: number; y1: number };

export type PlacedMarkers = {
  hex: number;
  /** The marker's diameter in CSS px. */
  d: number;
  row: { x: number; y: number; icon: IconName; reversed: boolean }[];
  /** "+n" after the third marker: its left end, its middle and its size (0.7 × d). */
  more: { text: string; x: number; y: number; size: number } | null;
};

const KIND_ORDER: Record<PointKind, number> = {
  wonder: 0,
  campus: 1,
  research_facility: 2,
  power_station: 3,
  mine: 4,
};

/** The icon of a point: a wonder's marker is reversed (ink ground, panel icon). */
export function markerIcon(p: Point): MarkerIcon {
  switch (p.kind) {
    case "wonder":
      return {
        icon: p.group === "built" ? "wonder_built" : "wonder",
        reversed: true,
      };
    case "power_station":
      return { icon: "power", reversed: false };
    case "research_facility":
      return { icon: "research", reversed: false };
    default:
      return { icon: p.kind, reversed: false };
  }
}

/** Wonders, campuses, research facilities, power stations (most megawatts first, none after), mines; then id as text. */
function comparePoints(a: Point, b: Point): number {
  const k = KIND_ORDER[a.kind] - KIND_ORDER[b.kind];
  if (k) return k;
  if (a.kind === "power_station") {
    const am = a.mw ?? -Infinity;
    const bm = b.mw ?? -Infinity;
    if (am !== bm) return bm - am;
  }
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** Every hex that holds a point, with its markers in order. Worked out once, after loading. */
export function buildMarkers(file: PointsFile): HexMarkers[] {
  const byHex = new Map<number, Point[]>();
  for (const p of file.points) {
    let list = byHex.get(p.hex);
    if (!list) byHex.set(p.hex, (list = []));
    list.push(p);
  }
  return [...byHex].map(([hex, list]) => {
    const sorted = [...list].sort(comparePoints);
    const points = sorted.slice(0, MARKER.maxShown);
    return {
      hex,
      points,
      icons: points.map(markerIcon),
      more: sorted.length - points.length,
    };
  });
}

/** The diameter of a marker at hex width `s`: 15 px, or 0.3 × s if that is smaller. */
export function markerDiameter(s: number): number {
  return Math.min(MARKER.diameter, MARKER.maxShare * s);
}

/**
 * The markers whose hex centre falls inside `area` (CSS px of the map element), at the city tier
 * only: a row centred 0.27 × s below the hex's centre, d + 2 px apart, then "+n" 2 px after the third.
 */
export function markersInView(
  markers: readonly HexMarkers[],
  hexes: Pick<HexFile, "q" | "r">,
  view: View,
  size: { width: number; height: number },
  area: Area,
): PlacedMarkers[] {
  if (zoomTier(view.s) !== "city") return [];
  const d = markerDiameter(view.s);
  const step = d + MARKER.gap;
  const out: PlacedMarkers[] = [];
  for (const m of markers) {
    const c = hexCentre(hexes.q[m.hex], hexes.r[m.hex]);
    const at = mapToScreen(view, size, c.x, c.y);
    if (at.x < area.x0 || at.x > area.x1 || at.y < area.y0 || at.y > area.y1)
      continue;
    const y = at.y + MARKER.rowBelow * view.s;
    const n = m.icons.length;
    const row = m.icons.map((ic, k) => ({
      x: at.x + (k - (n - 1) / 2) * step,
      y,
      icon: ic.icon,
      reversed: ic.reversed,
    }));
    const last = row[row.length - 1];
    out.push({
      hex: m.hex,
      d,
      row,
      more:
        m.more > 0
          ? {
              text: `+${m.more}`,
              x: last.x + d / 2 + MARKER.gap,
              y,
              size: MARKER.iconShare * d,
            }
          : null,
    });
  }
  return out;
}
