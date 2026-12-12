// Session 4.2c's acceptance rows 1 to 5: which names are drawn, and where, on the committed site
// files, with text widths from a made-up measure of 6 px a character.
import { describe, expect, it } from "vitest";
import {
  buildNameIndex,
  hexNameColour,
  hexNameLines,
  insetLabelLines,
  layoutNames,
  placeNames,
  wrapHexName,
  type Box,
  type Measure,
} from "./names";
import { ZOOM } from "./tokens";
import {
  mapToScreen,
  nationalView,
  REGION_MAX_S,
  zoomTier,
  type View,
} from "./view";
import { madeUpGrid } from "../test/made-up-grid";
import { siteData } from "../test/site-files";

const data = siteData();
const index = buildNameIndex(data);
const measure: Measure = (text) => text.length * 6;
const size = { width: 1440, height: 900 };
const national = nationalView({
  ...size,
  bands: { top: 0, right: 0, bottom: 0 },
  windowWidth: 1440,
});
const regionName = (i: number) => data.regions.regions[i].name;

/** Whether two boxes come nearer than `gap` px (overlap when gap is 0). */
const near = (a: Box, b: Box, gap: number) =>
  a[0] - gap < b[2] &&
  a[2] + gap > b[0] &&
  a[1] - gap < b[3] &&
  a[3] + gap > b[1];

describe("acceptance row 1: who can be named", () => {
  it("has 12 cities, 210 regions in them, 126 other regions and 4 inset", () => {
    expect(index.cities).toHaveLength(12);
    expect(index.cityRegions.size).toBe(210);
    expect(index.others).toHaveLength(126);
    expect(index.insets).toHaveLength(4);
  });

  it("puts Geelong, Townsville and Toowoomba first among the other regions", () => {
    expect(index.others.slice(0, 3).map((r) => r.name)).toEqual([
      "Geelong",
      "Townsville",
      "Toowoomba",
    ]);
  });

  it("gives no banner to a city's region at the national tier", () => {
    const placed = placeNames(index, national, size, measure);
    expect(placed.banners.length).toBeGreaterThan(0);
    for (const b of placed.banners)
      expect(index.cityRegions.has(b.region)).toBe(false);
  });

  it("names, at the city tier, every region that is not inset: 234 inside the hex, 102 by banner", () => {
    expect(index.inHex).toHaveLength(234);
    expect(index.cityTierBanners).toHaveLength(102);
  });
});

describe("acceptance row 2: the caps", () => {
  const atState: View = { cx: national.cx, cy: national.cy, s: 30 };

  it("places at most 12 city labels and 22 banners at the national view", () => {
    const placed = placeNames(index, national, size, measure);
    expect(placed.tier).toBe("national");
    expect(placed.cityLabels.length).toBeLessThanOrEqual(12);
    expect(placed.banners.length).toBeLessThanOrEqual(22);
  });

  it("places at most 90 banners at s = 30", () => {
    const placed = placeNames(index, atState, size, measure);
    expect(placed.tier).toBe("state");
    expect(placed.banners.length).toBeLessThanOrEqual(90);
  });

  for (const [label, view, gap] of [
    ["the national view", national, 16],
    ["s = 30", atState, 4],
    ["s = 60 over Sydney", { cx: 61.25, cy: 136, s: 60 }, 4],
  ] as const) {
    it(`keeps every placed banner the tier's distance from the boxes placed before it, at ${label}`, () => {
      const placed = placeNames(index, view, size, measure);
      const before: Box[] = placed.cityLabels.map((c) => c.box);
      for (const b of placed.banners) {
        for (const o of before) expect(near(b.box, o, gap)).toBe(false);
        before.push(b.box);
      }
      const labels = placed.cityLabels;
      for (let i = 0; i < labels.length; i++)
        for (let j = i + 1; j < labels.length; j++)
          expect(near(labels[i].box, labels[j].box, 0)).toBe(false);
    });
  }

  it("does not count a dropped banner towards the cap", () => {
    // At the national view some banners are dropped; placing goes on down the list past them,
    // so the cap is reached or every candidate has been tried.
    const placed = placeNames(index, national, size, measure);
    expect(placed.dropped).toBeGreaterThan(0);
    expect(
      placed.banners.length === 22 ||
        placed.banners.length + placed.dropped === index.others.length,
    ).toBe(true);
  });
});

describe("acceptance row 3: Sydney's label", () => {
  const sydney = () => index.cities.find((c) => c.shortName === "Sydney")!;

  it("is centred on x = 61.25 above the top row at y = 132.50", () => {
    expect(sydney().x.toFixed(2)).toBe("61.25");
    expect(sydney().top.toFixed(2)).toBe("132.50");
  });

  for (const [label, view] of [
    ["national", national],
    ["state", { cx: 61.25, cy: 136, s: 20 }],
  ] as const) {
    it(`reads "SYDNEY" with the chip "×2.6" at the ${label} tier, foot 0.7 × s + 4 px above its top row`, () => {
      const placed = placeNames(index, view, size, measure);
      expect(placed.tier).toBe(label);
      const l = placed.cityLabels.find((c) => c.text === "SYDNEY")!;
      expect(l).toBeDefined();
      expect(l.chip?.text).toBe("×2.6");
      // 132.50 is the top row's y to two decimals (r = 153: 153 × √3 ÷ 2 = 132.504).
      const at = mapToScreen(view, size, 61.25, sydney().top);
      expect(l.anchorX).toBeCloseTo(at.x, 9);
      expect(l.x0 + l.w / 2).toBeCloseTo(at.x, 9);
      expect(l.foot).toBeCloseTo(at.y - (0.7 * view.s + 4), 9);
      expect(l.y0 + l.h).toBeCloseTo(l.foot, 9);
      expect(l.pointer).not.toBeNull();
      const darwin = placed.cityLabels.find((c) => c.text === "DARWIN");
      if (darwin) expect(darwin.chip).toBeNull();
    });
  }

  it("gives Darwin's label no chip, and every enlarged city its factor to one decimal", () => {
    for (const c of index.cities) {
      const city = data.map.cities.find((m) => m.shortName === c.shortName)!;
      expect(c.chip).toBe(city.enlarged ? `×${city.factor.toFixed(1)}` : null);
    }
    expect(index.cities.find((c) => c.shortName === "Darwin")!.chip).toBeNull();
  });

  it("has no city label at the city tier", () => {
    const view = { cx: 61.25, cy: 136, s: 44 };
    expect(zoomTier(view.s)).toBe("city");
    expect(placeNames(index, view, size, measure).cityLabels).toEqual([]);
  });
});

describe("acceptance row 4: names inside hexes", () => {
  it('writes "Sydney Inner City" in three lines at s = 62', () => {
    expect(wrapHexName("Sydney Inner City", 62, measure)).toEqual([
      "Sydney",
      "Inner",
      "City",
    ]);
  });

  it("does not draw 11702 at s = 44, where it needs five lines, and draws it in three at s = 90", () => {
    const name = data.regions.regions.find((r) => r.code === "11702")!.name;
    expect(name).toBe("Marrickville - Sydenham - Petersham");
    expect(wrapHexName(name, 44, measure)).toBeNull();
    expect(wrapHexName(name, 90, measure)).toEqual([
      "Marrickville",
      "- Sydenham -",
      "Petersham",
    ]);
  });

  it("puts a word wider than the line on a line of its own, with no ellipsis", () => {
    expect(wrapHexName("A Supercalifragilistic B", 44, measure)).toEqual([
      "A",
      "Supercalifragilistic",
      "B",
    ]);
  });

  it("draws the names inside hexes only at the city tier", () => {
    const out = layoutNames(
      index,
      { cx: 61.25, cy: 136, s: 43.99 },
      size,
      { x: 0, y: 0 },
      measure,
      new Set(),
    );
    expect(out.hexNames).toEqual([]);
    const city = layoutNames(
      index,
      { cx: 63, cy: 136.83, s: 62 },
      size,
      { x: 0, y: 0 },
      measure,
      new Set(),
    );
    const inner = city.hexNames.find(
      (n) => regionName(n.region) === "Sydney Inner City",
    );
    expect(inner?.lines).toEqual(["Sydney", "Inner", "City"]);
  });
});

describe("acceptance row 5: islands and insets", () => {
  it("has 13 island names, without Mainland or Tasmania", () => {
    const names = index.islands.map((i) => i.name);
    expect(names).toHaveLength(13);
    expect(names).not.toContain("Mainland");
    expect(names).not.toContain("Tasmania");
  });

  it('labels hex 12059 "LORD HOWE I" alone at s = 5, and adds its two lines at s = 14', () => {
    const lordHowe = index.insets.find((i) => i.hex === 12059)!;
    expect(insetLabelLines(lordHowe, 4.99)).toEqual([]);
    expect(insetLabelLines(lordHowe, 5).map((l) => l.text)).toEqual([
      "LORD HOWE I",
    ]);
    expect(insetLabelLines(lordHowe, 14).map((l) => l.text)).toEqual([
      "LORD HOWE I",
      "not in its true place",
      "truly 560 km east of Port Macquarie",
    ]);
  });

  it("draws island names at the state and city tiers only", () => {
    const at = (s: number) =>
      layoutNames(
        index,
        { cx: national.cx, cy: national.cy, s },
        size,
        { x: 720, y: 450 },
        measure,
        new Set(),
      ).islands.length;
    expect(at(national.s)).toBe(0);
    expect(at(14)).toBeGreaterThan(0);
  });
});

describe("the colour of a name inside a hex", () => {
  const terrain = { layer: "terrain", hz: "cyclones", badge: null } as const;
  const gold = { layer: "gold", hz: "cyclones", badge: null } as const;

  it("is ink on the settlement core of hex 11169, and cream on its unfaded ninth Gold step", () => {
    expect(hexNameColour(data, terrain, 11169)).toBe("#1c1a17");
    expect(hexNameColour(data, gold, 11169)).toBe("#fff7e6");
  });

  it("follows the fill where there is no core: cream on dark forest (hex 8716)", () => {
    expect(hexNameColour(data, terrain, 8716)).toBe("#fff7e6");
  });
});

describe("5.1d, ruling 9: the names inside hexes shaped at load", () => {
  it("are every line the city tier wraps at its first s and at 62, each once", () => {
    const lines = hexNameLines(index, measure);
    expect(new Set(lines).size).toBe(lines.length);
    const want = new Set<string>();
    for (const r of index.inHex)
      for (const s of [ZOOM.cityFrom, REGION_MAX_S])
        for (const line of wrapHexName(r.name, s, measure) ?? [])
          want.add(line);
    expect(new Set(lines)).toEqual(want);
    expect(lines.length).toBeGreaterThan(index.inHex.length / 2);
  });
  it("wraps at 44 and at 62, worked by hand, each line once", () => {
    // 6 px a character: at s = 44 a line is at most 36.96 px (six characters), at 62 52.08 (eight).
    const two = index.inHex.slice(0, 2);
    const lines = hexNameLines(
      {
        ...index,
        inHex: [
          { ...two[0], name: "Ab Cd Ef" },
          { ...two[1], name: "Ef" },
        ],
      },
      measure,
    );
    expect(lines).toEqual(["Ab Cd", "Ef", "Ab Cd Ef"]);
  });
});

describe("ticket L3, acceptance row 3: the city labels do not move", () => {
  it("holds the twelve cities, each with its x and its top", () => {
    const expected: [string, string, string][] = [
      ["Sydney", "61.25", "132.50"],
      ["Melbourne", "41.25", "146.36"],
      ["Brisbane", "71.50", "108.25"],
      ["Perth", "-53.25", "125.57"],
      ["Adelaide", "22.25", "134.23"],
      ["Canberra", "55.25", "140.30"],
      ["Hobart", "46.25", "169.74"],
      ["Darwin", "-4.00", "46.77"],
      ["Gold Coast", "72.75", "115.18"],
      ["Sunshine Coast", "72.75", "106.52"],
      ["Newcastle", "65.00", "131.64"],
      ["Wollongong", "59.75", "140.30"],
    ];
    expect(index.cities).toHaveLength(12);
    for (const [name, x, top] of expected) {
      const city = index.cities.find((c) => c.shortName === name);
      expect(city, name).toBeDefined();
      expect([city!.x.toFixed(2), city!.top.toFixed(2)], name).toEqual([
        x,
        top,
      ]);
    }
  });
});

describe("ticket L5, acceptance rows 1 and 2: every hex of a city reaches its label", () => {
  const { r, region, count } = data.hexes;
  const regions = data.regions.regions;
  /** The test's own list: the cells whose region is one of the city's, by a loop of its own. */
  const hexesOfCity = (codes: readonly string[]) => {
    const own = new Set(
      codes.map((c) => regions.findIndex((x) => x.code === c)),
    );
    const ids: number[] = [];
    for (let id = 0; id < count; id++) if (own.has(region[id])) ids.push(id);
    return ids;
  };

  it("counts 210 hexes in the twelve cities, Darwin's four among them", () => {
    expect(
      data.map.cities.map((c) => [c.shortName, hexesOfCity(c.regions).length]),
    ).toEqual([
      ["Sydney", 47],
      ["Melbourne", 40],
      ["Brisbane", 39],
      ["Perth", 21],
      ["Adelaide", 19],
      ["Canberra", 10],
      ["Hobart", 6],
      ["Darwin", 4],
      ["Gold Coast", 10],
      ["Sunshine Coast", 7],
      ["Newcastle", 3],
      ["Wollongong", 4],
    ]);
    expect(hexesOfCity(["70101", "70102", "70103", "70104"])).toEqual([
      120, 153, 154, 188,
    ]);
  });

  it("moves a city's label to any one of its hexes, when that hex alone is moved 1,000 rows north", () => {
    for (const c of data.map.cities) {
      for (const id of hexesOfCity(c.regions)) {
        const moved = r.slice();
        moved[id] = r[id] - 1000;
        const index = buildNameIndex({
          ...data,
          hexes: { ...data.hexes, r: moved },
        });
        const city = index.cities.find((x) => x.shortName === c.shortName)!;
        expect(city.top, `${c.shortName}, hex ${id}`).toBe(
          ((r[id] - 1000) * Math.sqrt(3)) / 2,
        );
      }
    }
  });
});

describe("ticket L6, acceptance row 3: the names on the made-up grid", () => {
  it("puts the city's label over every cell that has a region, whatever its kind", () => {
    // Worked by hand: region A's centres are (0, 0), (1, 0) and (-0.5, -√3 / 2).
    const cities = buildNameIndex(madeUpGrid).cities;
    expect(cities.map((c) => [c.shortName, c.x, c.top])).toEqual([
      ["Alpha", 0.25, -Math.sqrt(3) / 2],
    ]);
  });
});
