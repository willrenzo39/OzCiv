import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  KIND_COAST_RING,
  KIND_INSET,
  KIND_LAND,
  type FirstStage,
} from "./data";
import { HEX_DIRECTIONS } from "./hex";
import {
  buildTopology,
  regionBoundary,
  regionHexes,
  regionIndexOf,
  type Edge,
} from "./topology";
import { siteData } from "../test/site-files";

const data = siteData();
const topo = buildTopology(data);
const { kind } = data.hexes;

const key = (e: Edge) => `${e.hex}:${e.side}`;
/** The same edge seen from the other side. */
const mirror = (e: Edge): Edge => ({
  hex: topo.neighbours[e.hex * 6 + e.side],
  side: (e.side + 3) % 6,
});

describe("the neighbour table", () => {
  it("is six entries a cell, -1 where there is no cell, and symmetric", () => {
    expect(topo.neighbours).toHaveLength(data.hexes.count * 6);
    for (let id = 0; id < data.hexes.count; id++) {
      for (let k = 0; k < 6; k++) {
        const n = topo.neighbours[id * 6 + k];
        if (n >= 0) expect(topo.neighbours[n * 6 + ((k + 3) % 6)]).toBe(id);
      }
    }
  });

  it("follows the axial steps of hexmath.py", () => {
    const id = data.regions.regions[regionIndexOf(topo, "11703")].seatHex;
    HEX_DIRECTIONS.forEach(([dq, dr], k) => {
      const n = topo.neighbours[id * 6 + k];
      expect([
        data.hexes.q[n] - data.hexes.q[id],
        data.hexes.r[n] - data.hexes.r[id],
      ]).toEqual([dq, dr]);
    });
  });
});

describe("acceptance row 4: the borders", () => {
  it("has 1,462 coastline edges, 12 coast edges, 639 state borders and 3,035 territory borders", () => {
    expect(topo.edges.coastline).toHaveLength(1462);
    expect(topo.edges.coastEdge).toHaveLength(12);
    expect(topo.edges.state).toHaveLength(639);
    expect(topo.edges.territory).toHaveLength(3035);
  });

  it("has no land hex with a side that has no cell", () => {
    let open = 0;
    for (let id = 0; id < data.hexes.count; id++) {
      if (kind[id] !== KIND_LAND) continue;
      for (let k = 0; k < 6; k++) if (topo.neighbours[id * 6 + k] < 0) open++;
    }
    expect(open).toBe(0);
  });

  it("lists an edge between two land hexes once, not from both sides", () => {
    for (const list of [
      topo.edges.coastEdge,
      topo.edges.state,
      topo.edges.territory,
    ]) {
      const seen = new Set(list.map(key));
      expect(seen.size).toBe(list.length);
      for (const e of list) expect(seen.has(key(mirror(e)))).toBe(false);
    }
  });

  it("gives each of the four inset hexes six coastline edges", () => {
    const insets = data.map.insets.map((i) => i.hex);
    expect(insets.every((h) => kind[h] === KIND_INSET)).toBe(true);
    for (const h of insets) {
      expect(
        topo.edges.coastline
          .filter((e) => e.hex === h)
          .map((e) => e.side)
          .sort(),
      ).toEqual([0, 1, 2, 3, 4, 5]);
    }
  });

  it("puts every edge of every land and inset hex in one class, or none for the same region", () => {
    const classed = new Set(
      [
        ...topo.edges.coastline,
        ...topo.edges.coastEdge,
        ...topo.edges.state,
        ...topo.edges.territory,
      ].flatMap((e) => {
        const n = topo.neighbours[e.hex * 6 + e.side];
        return n >= 0 && (kind[n] === KIND_LAND || kind[n] === KIND_INSET)
          ? [key(e), key(mirror(e))]
          : [key(e)];
      }),
    );
    for (let id = 0; id < data.hexes.count; id++) {
      if (kind[id] !== KIND_LAND && kind[id] !== KIND_INSET) continue;
      for (let k = 0; k < 6; k++) {
        const n = topo.neighbours[id * 6 + k];
        // A region can span two landmasses: that side is a coast edge, not "nothing".
        const nothing =
          n >= 0 &&
          kind[id] === KIND_LAND &&
          kind[n] === KIND_LAND &&
          data.hexes.region[n] === data.hexes.region[id] &&
          data.hexes.landmass[n] === data.hexes.landmass[id];
        expect(classed.has(`${id}:${k}`)).toBe(!nothing);
      }
    }
  });
});

describe("acceptance row 5: a region's boundary", () => {
  it("gives Sydney Inner City (11703), one hex, six edges", () => {
    const i = regionIndexOf(topo, "11703");
    expect(data.regions.regions[i].hexCount).toBe(1);
    expect(regionBoundary(topo, i)).toHaveLength(6);
  });

  it("gives each of the four inset regions six edges", () => {
    for (const inset of data.map.insets) {
      expect(
        regionBoundary(topo, regionIndexOf(topo, inset.region)),
      ).toHaveLength(6);
    }
  });

  it("has 6 × hexCount less twice the edges between its own hexes, for every region", () => {
    data.regions.regions.forEach((region, i) => {
      const own = topo.regionHexes[i];
      expect(own).toHaveLength(region.hexCount);
      const mine = new Set(own);
      let inner = 0;
      for (const h of own)
        for (let k = 0; k < 6; k++)
          if (mine.has(topo.neighbours[h * 6 + k])) inner++;
      inner /= 2;
      const boundary = regionBoundary(topo, i);
      expect(boundary, region.code).toHaveLength(
        6 * region.hexCount - 2 * inner,
      );
      // No edge inside the territory.
      for (const e of boundary)
        expect(mine.has(topo.neighbours[e.hex * 6 + e.side])).toBe(false);
    });
  });

  it("reads a region index as a position in regions.v1.json, which is sorted by code", () => {
    const codes = data.regions.regions.map((reg) => reg.code);
    expect(codes).toEqual([...codes].sort());
    expect(codes).toHaveLength(340);
  });

  it("returns -1 for a code that is no region", () => {
    expect(regionIndexOf(topo, "99999")).toBe(-1);
  });
});

describe("ticket L3: the hexes of each region, from one function", () => {
  const lists = regionHexes(data);
  const regions = data.regions.regions;
  const listOf = (code: string) => lists[regionIndexOf(topo, code)];

  it("acceptance row 1: one list a region, by region index, ids ascending, every cell with a region", () => {
    expect(lists).toHaveLength(340);
    lists.forEach((list, i) => {
      expect(list).toHaveLength(regions[i].hexCount);
      for (let j = 1; j < list.length; j++)
        expect(list[j]).toBeGreaterThan(list[j - 1]);
      expect(list).toContain(regions[i].seatHex);
    });
    expect(lists.reduce((n, list) => n + list.length, 0)).toBe(11333);
    expect(lists.filter((list) => list.length === 1)).toHaveLength(234);
    expect(listOf("11703")).toEqual([11169]);
    expect(listOf("51103")).toHaveLength(1056);
    expect(listOf("10803")).toEqual([12059]);
    expect(listOf("90101")).toEqual([12060]);
    expect(listOf("90102")).toEqual([12061]);
    expect(listOf("90104")).toEqual([12062]);
    expect(
      createHash("sha256").update(JSON.stringify(lists)).digest("hex"),
    ).toBe("14f85e6861ae405fb6b28fce38277e7d4664ab096b750382225de5b6777be96f");
  });

  it("acceptance row 2: the topology's regionHexes is the function's, list for list", () => {
    expect(topo.regionHexes).toEqual(lists);
  });
});

describe("ticket L5, acceptance rows 3 and 4: a made-up grid where the two filters differ", () => {
  // Four cells in one row. Cell 1 is a coast-ring cell that has a region, which PLAN §7 never
  // writes: "the cell has a region" keeps it, "a land hex or an inset hex" drops it.
  const made = {
    hexes: {
      count: 4,
      q: [0, 1, 2, 3],
      r: [0, 0, 0, 0],
      kind: [KIND_LAND, KIND_COAST_RING, KIND_COAST_RING, KIND_INSET],
      region: [0, 0, -1, 1],
      landmass: [0, -1, -1, -1],
    },
    regions: {
      regions: [
        { code: "A", state: "NSW" },
        { code: "B", state: "OT" },
      ],
    },
  } as unknown as FirstStage;

  it("regionHexes keeps the coast-ring cell that has a region", () => {
    expect(regionHexes(made)).toEqual([[0, 1], [3]]);
  });

  it("buildTopology's regionHexes keeps it too", () => {
    expect(buildTopology(made).regionHexes).toEqual([[0, 1], [3]]);
  });
});
