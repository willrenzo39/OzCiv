import { describe, expect, it } from "vitest";
import { hexCentre } from "./hex";
import { buildTopology, regionIndexOf } from "./topology";
import {
  CELL_BOX,
  cellBox,
  clampView,
  initialView,
  mapToScreen,
  nationalView,
  regionView,
  screenToMap,
  territoryBox,
  zoomTier,
  type Viewport,
} from "./view";
import { siteData } from "../test/site-files";

const data = siteData();
const topo = buildTopology(data);
const vp: Viewport = {
  width: 1000,
  height: 800,
  bands: { top: 0, right: 0, bottom: 0 },
  windowWidth: 1000,
};
const two = (n: number) => n.toFixed(2);
const sydneyInner = () =>
  territoryBox(data, topo, regionIndexOf(topo, "11703"));

describe("the box round every cell's centre", () => {
  it("runs x from -68 to 76 and y from 38.97 to 173.21, as the committed hexes do", () => {
    const box = cellBox(data.hexes);
    expect(box.minX).toBe(-68);
    expect(box.maxX).toBe(76);
    expect(box.minY).toBeCloseTo(CELL_BOX.minY, 12);
    expect(box.maxY).toBeCloseTo(CELL_BOX.maxY, 12);
    expect([two(CELL_BOX.minY), two(CELL_BOX.maxY)]).toEqual([
      "38.97",
      "173.21",
    ]);
  });
});

describe("acceptance row 15: the views", () => {
  it("fits the national view at s = 5.58 centred on (4.00, 106.09), the height deciding it", () => {
    const v = nationalView(vp);
    expect(two(v.s)).toBe("5.58");
    expect([two(v.cx), two(v.cy)]).toEqual(["4.00", "106.09"]);
    // The height decides it: the width alone would allow more.
    expect((1000 - 40) / (144 + 2)).toBeGreaterThan(v.s);
  });

  it("centres the region view of 11703 on (63.00, 136.83) with s = 62", () => {
    const v = regionView(vp, sydneyInner());
    expect([two(v.cx), two(v.cy), two(v.s)]).toEqual([
      "63.00",
      "136.83",
      "62.00",
    ]);
  });

  it("brings a view of s = 500 to 90, and one centred on (500, 500) to (76.00, 173.21)", () => {
    expect(clampView({ cx: 4, cy: 106, s: 500 }, vp).s).toBe(90);
    const v = clampView({ cx: 500, cy: 500, s: 30 }, vp);
    expect([two(v.cx), two(v.cy)]).toEqual(["76.00", "173.21"]);
    expect(clampView({ cx: 4, cy: 106, s: 1 }, vp).s).toBeCloseTo(
      nationalView(vp).s,
      12,
    );
  });

  it("applies the limits to a view from the URL", () => {
    expect(initialView(vp, { cx: 500, cy: 500, s: 500 }, null)).toEqual({
      cx: 76,
      cy: CELL_BOX.maxY,
      s: 90,
    });
  });

  it("uses v if given, else the region view of r, else the national view", () => {
    const v = { cx: 10, cy: 100, s: 30 };
    expect(initialView(vp, v, sydneyInner())).toEqual(v);
    expect(initialView(vp, null, sydneyInner())).toEqual(
      regionView(vp, sydneyInner()),
    );
    expect(initialView(vp, null, null)).toEqual(nationalView(vp));
  });

  it("uses an 8 px margin and holds the region view at 56 under 900 px wide", () => {
    const phone: Viewport = {
      width: 390,
      height: 844,
      bands: { top: 0, right: 0, bottom: 0 },
      windowWidth: 390,
    };
    expect(nationalView(phone).s).toBeCloseTo((390 - 16) / 146, 12);
    expect(regionView(phone, sydneyInner()).s).toBe(56);
  });

  it("holds the region view's s at no less than the national view's", () => {
    const whole = {
      minX: CELL_BOX.minX,
      maxX: CELL_BOX.maxX,
      minY: CELL_BOX.minY,
      maxY: CELL_BOX.maxY,
    };
    expect(regionView(vp, whole).s).toBeCloseTo(nationalView(vp).s, 12);
  });

  it("centres the view in the map area when the bands are unequal", () => {
    const banded: Viewport = {
      width: 1000,
      height: 800,
      bands: { top: 96, right: 0, bottom: 52 },
      windowWidth: 800,
    };
    const v = nationalView(banded);
    expect(v.s).toBeCloseTo(
      (800 - 96 - 52 - 16) / (CELL_BOX.maxY - CELL_BOX.minY + 2),
      12,
    );
    // The box's middle sits at the middle of the map area, 22 px below the element's middle.
    const mid = mapToScreen(v, banded, 4, (CELL_BOX.minY + CELL_BOX.maxY) / 2);
    expect(mid.x).toBeCloseTo(500, 9);
    expect(mid.y).toBeCloseTo(96 + (800 - 96 - 52) / 2, 9);
  });
});

describe("5.1b: the right band (§7, shared ruling 3)", () => {
  // The desktop project at 1,440 × 900: the map element is 1,268 × 848; the panel takes 404.
  const panelled: Viewport = {
    width: 1268,
    height: 848,
    bands: { top: 0, right: 404, bottom: 0 },
    windowWidth: 1440,
  };

  it("centres the region view of 11703 in the map area the panel leaves", () => {
    const v = regionView(panelled, sydneyInner());
    expect([two(v.s), two(v.cx), two(v.cy)]).toEqual([
      "62.00",
      "66.26",
      "136.83",
    ]);
  });

  it("does the same in the compact layout at 1,024 × 768", () => {
    const compact: Viewport = {
      width: 1024,
      height: 716,
      bands: { top: 48, right: 404, bottom: 52 },
      windowWidth: 1024,
    };
    const v = regionView(compact, sydneyInner());
    expect([two(v.s), two(v.cx), two(v.cy)]).toEqual([
      "62.00",
      "66.26",
      "136.86",
    ]);
  });

  it("fits the national view to the map area's width and centres it there", () => {
    const narrow: Viewport = {
      width: 1000,
      height: 2000,
      bands: { top: 0, right: 404, bottom: 0 },
      windowWidth: 1440,
    };
    const v = nationalView(narrow);
    expect(v.s).toBeCloseTo((596 - 40) / 146, 12);
    const mid = mapToScreen(v, narrow, 4, 106);
    expect(mid.x).toBeCloseTo(298, 9);
  });

  it("holds the map point at the middle of the map area inside the box, not the element's", () => {
    const v = clampView({ cx: 500, cy: 500, s: 30 }, panelled);
    expect(v.s).toBe(30);
    const areaMid = screenToMap(v, panelled, (1268 - 404) / 2, 424);
    expect(areaMid.x).toBeCloseTo(CELL_BOX.maxX, 9);
    expect(areaMid.y).toBeCloseTo(CELL_BOX.maxY, 9);
    expect(v.cx).toBeCloseTo(CELL_BOX.maxX + 202 / 30, 9);
  });

  it("holds the middle of a banded phone's map area too", () => {
    const phone: Viewport = {
      width: 390,
      height: 844,
      bands: { top: 96, right: 0, bottom: 52 },
      windowWidth: 390,
    };
    const v = clampView({ cx: -500, cy: -500, s: 20 }, phone);
    const areaMid = screenToMap(v, phone, 195, 96 + (844 - 148) / 2);
    expect(areaMid.x).toBeCloseTo(CELL_BOX.minX, 9);
    expect(areaMid.y).toBeCloseTo(CELL_BOX.minY, 9);
  });
});

describe("map and screen", () => {
  it("puts (cx, cy) at the middle of the map element, and inverts", () => {
    const v = { cx: 63, cy: (158 * Math.sqrt(3)) / 2, s: 62 };
    expect(mapToScreen(v, vp, v.cx, v.cy)).toEqual({ x: 500, y: 400 });
    const c = hexCentre(1, 0);
    const p = mapToScreen(v, vp, c.x, c.y);
    const back = screenToMap(v, vp, p.x, p.y);
    expect(back.x).toBeCloseTo(c.x, 12);
    expect(back.y).toBeCloseTo(c.y, 12);
  });

  it("names the zoom tier from s", () => {
    expect([
      zoomTier(13.99),
      zoomTier(14),
      zoomTier(43.99),
      zoomTier(44),
    ]).toEqual(["national", "state", "state", "city"]);
  });
});
