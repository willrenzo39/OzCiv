import { describe, expect, it } from "vitest";
import {
  HEX_CORNERS,
  HEX_DIRECTIONS,
  hexCentre,
  pointToHex,
  SQRT3,
} from "./hex";
import { buildTopology, hexAtPoint } from "./topology";
import { siteData } from "../test/site-files";

describe("acceptance row 3: geometry", () => {
  it("puts hex (0, 0) at (0, 0) and hex (1, 1) at (1.5, 0.866)", () => {
    expect(hexCentre(0, 0)).toEqual({ x: 0, y: 0 });
    const c = hexCentre(1, 1);
    expect(c.x).toBeCloseTo(1.5, 10);
    expect(c.y).toBeCloseTo(0.866, 3);
  });

  it("has y growing to the south: the north-east neighbour is up and to the right", () => {
    const [, ne] = HEX_DIRECTIONS;
    const c = hexCentre(ne[0], ne[1]);
    expect(c.x).toBeCloseTo(0.5, 10);
    expect(c.y).toBeCloseTo(-SQRT3 / 2, 10);
  });

  it("rounds in cube coordinates, not per axis", () => {
    // Fractional (q, r) = (0.40, 0.48): rounding each axis gives (0, 0), but the point is
    // 0.47 from the centre of (0, 1) and 0.76 from the centre of (0, 0).
    expect(pointToHex(0.64, (0.48 * SQRT3) / 2)).toEqual({ q: 0, r: 1 });
    expect(pointToHex(0.1, -0.1)).toEqual({ q: 0, r: 0 });
  });

  it("has corners 1 ÷ √3 from the centre, pointy-top, edge k shared with neighbour k", () => {
    for (const c of HEX_CORNERS)
      expect(Math.hypot(c.x, c.y)).toBeCloseTo(1 / SQRT3, 10);
    expect(HEX_CORNERS.some((c) => Math.abs(c.x) < 1e-12 && c.y < 0)).toBe(
      true,
    ); // a corner points north
    HEX_DIRECTIONS.forEach(([dq, dr], k) => {
      const a = HEX_CORNERS[k];
      const b = HEX_CORNERS[(k + 1) % 6];
      const n = hexCentre(dq, dr);
      // The edge's midpoint is halfway to neighbour k.
      expect((a.x + b.x) / 2).toBeCloseTo(n.x / 2, 10);
      expect((a.y + b.y) / 2).toBeCloseTo(n.y / 2, 10);
    });
  });

  it("finds every one of the 12,064 cells from its centre and from 0.49 towards each neighbour", () => {
    const data = siteData();
    const topo = buildTopology(data);
    const { q, r, count } = data.hexes;
    expect(count).toBe(12064);
    let misses = 0;
    for (let id = 0; id < count; id++) {
      const c = hexCentre(q[id], r[id]);
      if (hexAtPoint(topo, c.x, c.y) !== id) misses++;
      for (const [dq, dr] of HEX_DIRECTIONS) {
        const n = hexCentre(q[id] + dq, r[id] + dr);
        const x = c.x + 0.49 * (n.x - c.x);
        const y = c.y + 0.49 * (n.y - c.y);
        if (hexAtPoint(topo, x, y) !== id) misses++;
      }
    }
    expect(misses).toBe(0);
  });

  it("finds no cell in open sea", () => {
    const topo = buildTopology(siteData());
    expect(hexAtPoint(topo, 500, 500)).toBe(-1);
  });
});
