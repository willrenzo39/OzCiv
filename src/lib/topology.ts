// The neighbour table, the four classes of border and a region's boundary (PHASES 4.2a, ruling 2).
// Worked out once, after loading.
import {
  KIND_COAST_RING,
  KIND_INSET,
  KIND_LAND,
  KIND_SEA_WONDER,
  type HexFile,
  type Region,
} from "./data";
import { HEX_DIRECTIONS, pointToHex } from "./hex";

/** One side of one hex: side `k` is shared with neighbour `k` (HEX_DIRECTIONS). */
export type Edge = { readonly hex: number; readonly side: number };

export type Edges = {
  /** Land (or an inset hex) against a coast-ring cell, a sea wonder or no cell. */
  coastline: Edge[];
  /** Two land hexes on different landmasses. Listed once. */
  coastEdge: Edge[];
  /** Two land hexes on one landmass, in regions of different states. Listed once. */
  state: Edge[];
  /** Two land hexes in one state, in different regions. Listed once. */
  territory: Edge[];
};

export type Topology = {
  /** `neighbours[id * 6 + k]` is the cell across side `k` of cell `id`, or −1 where there is none. */
  neighbours: Int32Array;
  /** The four classes of border. */
  edges: Edges;
  /** The hex ids of each region, by region index. */
  regionHexes: number[][];
  /** Looks up a cell by axial coordinates; −1 where there is none. */
  cellAt: (q: number, r: number) => number;
  /** Region index by code. */
  regionIndex: ReadonlyMap<string, number>;
  /** Region boundaries worked out so far, by region index. */
  boundaries: Map<number, Edge[]>;
};

const OFFSET = 1 << 15;
const cellKey = (q: number, r: number) =>
  (q + OFFSET) * (1 << 16) + (r + OFFSET);

/** What the topology is worked out from: the map's own data, or the game's places in the regions' stead. */
export type Ground = {
  hexes: Pick<HexFile, "count" | "q" | "r" | "kind" | "landmass" | "region">;
  regions: { regions: readonly Pick<Region, "code" | "state">[] };
};

export function buildTopology(data: Ground): Topology {
  const { q, r, kind, landmass, region, count } = data.hexes;
  const regions = data.regions.regions;

  const cells = new Map<number, number>();
  for (let id = 0; id < count; id++) cells.set(cellKey(q[id], r[id]), id);
  const cellAt = (cq: number, cr: number) => cells.get(cellKey(cq, cr)) ?? -1;

  const neighbours = new Int32Array(count * 6);
  for (let id = 0; id < count; id++) {
    for (let k = 0; k < 6; k++) {
      neighbours[id * 6 + k] = cellAt(
        q[id] + HEX_DIRECTIONS[k][0],
        r[id] + HEX_DIRECTIONS[k][1],
      );
    }
  }

  const edges: Edges = {
    coastline: [],
    coastEdge: [],
    state: [],
    territory: [],
  };
  for (let id = 0; id < count; id++) {
    if (kind[id] === KIND_INSET) {
      for (let side = 0; side < 6; side++)
        edges.coastline.push({ hex: id, side });
      continue;
    }
    if (kind[id] !== KIND_LAND) continue;
    for (let side = 0; side < 6; side++) {
      const n = neighbours[id * 6 + side];
      if (
        n < 0 ||
        kind[n] === KIND_COAST_RING ||
        kind[n] === KIND_SEA_WONDER ||
        kind[n] === KIND_INSET
      ) {
        // An inset hex never touches land in the committed grid; were one to, the land side is coastline.
        edges.coastline.push({ hex: id, side });
        continue;
      }
      if (n < id) continue; // a land–land edge is listed once, from the lower id
      if (landmass[n] !== landmass[id]) edges.coastEdge.push({ hex: id, side });
      else if (regions[region[n]].state !== regions[region[id]].state)
        edges.state.push({ hex: id, side });
      else if (region[n] !== region[id])
        edges.territory.push({ hex: id, side });
    }
  }

  const regionIndex = new Map(regions.map((reg, i) => [reg.code, i]));

  return {
    neighbours,
    edges,
    regionHexes: regionHexes(data),
    cellAt,
    regionIndex,
    boundaries: new Map(),
  };
}

/**
 * The hex ids of each region, by region index, in ascending order: every cell that has a region
 * (a land hex or an inset hex; PLAN §7 gives coast-ring cells and sea wonders region −1).
 * The one place a region's territory is worked out (ticket L3).
 */
export function regionHexes(data: Ground): number[][] {
  const { region, count } = data.hexes;
  const lists: number[][] = data.regions.regions.map(() => []);
  for (let id = 0; id < count; id++)
    if (region[id] >= 0) lists[region[id]].push(id);
  return lists;
}

/** The region index of a code, or −1. */
export function regionIndexOf(topo: Topology, code: string): number {
  return topo.regionIndex.get(code) ?? -1;
}

/**
 * A region's boundary, for hover and selection: every side of one of its hexes whose neighbour is
 * not a hex of that region. Cached on the topology.
 */
export function regionBoundary(topo: Topology, regionIndex: number): Edge[] {
  const cached = topo.boundaries.get(regionIndex);
  if (cached) return cached;
  const own = topo.regionHexes[regionIndex] ?? [];
  const mine = new Set(own);
  const boundary: Edge[] = [];
  for (const hex of own) {
    for (let side = 0; side < 6; side++) {
      if (!mine.has(topo.neighbours[hex * 6 + side]))
        boundary.push({ hex, side });
    }
  }
  topo.boundaries.set(regionIndex, boundary);
  return boundary;
}

/** The cell under map point (x, y), by cube rounding, or −1 where there is none. */
export function hexAtPoint(topo: Topology, x: number, y: number): number {
  const { q, r } = pointToHex(x, y);
  return topo.cellAt(q, r);
}
