// 5.1f, ruling 4: the view after a resize, from the view and the viewports before and after.
import { describe, expect, it } from "vitest";
import { buildTopology, regionIndexOf } from "./topology";
import {
  areaMiddle,
  nationalView,
  regionView,
  territoryBox,
  viewAfterResize,
  type Viewport,
} from "./view";
import { siteData } from "../test/site-files";

const data = siteData();
const topo = buildTopology(data);
const box11703 = territoryBox(data, topo, regionIndexOf(topo, "11703"));
const two = (n: number) => n.toFixed(2);

const upright: Viewport = {
  width: 440,
  height: 763,
  bands: { top: 96, right: 0, bottom: 449 },
  windowWidth: 440,
};
const sideways: Viewport = {
  width: 888,
  height: 378,
  bands: { top: 96, right: 344, bottom: 52 },
  windowWidth: 888,
};
const wide: Viewport = {
  width: 1440,
  height: 852,
  bands: { top: 0, right: 404, bottom: 0 },
  windowWidth: 1440,
};
const compact: Viewport = {
  width: 1100,
  height: 852,
  bands: { top: 48, right: 404, bottom: 52 },
  windowWidth: 1100,
};

describe("5.1f, ruling 4: a resize", () => {
  it("keeps the map point at the middle of the map area, and s", () => {
    const view = { cx: 16, cy: 76.21, s: 30 };
    for (const [a, b] of [
      [upright, sideways],
      [sideways, upright],
      [wide, compact],
    ]) {
      const next = viewAfterResize(view, a, b, null);
      expect(next.s).toBe(30);
      const m0 = areaMiddle(a, view);
      const m1 = areaMiddle(b, next);
      expect(m1.x).toBeCloseTo(m0.x, 9);
      expect(m1.y).toBeCloseTo(m0.y, 9);
    }
  });

  it("keeps the national view the national view", () => {
    for (const [a, b] of [
      [upright, sideways],
      [sideways, upright],
    ]) {
      const next = viewAfterResize(nationalView(a), a, b, null);
      const want = nationalView(b);
      expect([two(next.cx), two(next.cy), two(next.s)]).toEqual([
        two(want.cx),
        two(want.cy),
        two(want.s),
      ]);
    }
  });

  it("takes the national s when s was the old one's, as the address writes it", () => {
    const n = nationalView(upright);
    const view = { cx: n.cx + 3, cy: n.cy - 2, s: n.s + 0.004 };
    const next = viewAfterResize(view, upright, sideways, null);
    expect(next.s).toBe(nationalView(sideways).s);
  });

  it("keeps a selected region's view its region view", () => {
    for (const [a, b] of [
      [upright, sideways],
      [sideways, upright],
      [wide, compact],
    ]) {
      const next = viewAfterResize(regionView(a, box11703), a, b, box11703);
      const want = regionView(b, box11703);
      expect([two(next.cx), two(next.cy), two(next.s)]).toEqual([
        two(want.cx),
        two(want.cy),
        two(want.s),
      ]);
    }
  });

  it("keeps s otherwise, even at the region view's s with no region selected", () => {
    const r = regionView(upright, box11703);
    const next = viewAfterResize(r, upright, sideways, null);
    expect(next.s).toBe(r.s);
  });

  it("then applies the limits", () => {
    const view = { cx: 200, cy: 76.21, s: 30 };
    const next = viewAfterResize(view, wide, compact, null);
    expect(areaMiddle(compact, next).x).toBe(76);
  });
});
