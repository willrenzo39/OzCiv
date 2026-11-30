import { describe, expect, it } from "vitest";
import { parseHex, relativeLuminance, textColourOn, type Rgb } from "./colour";
import {
  coreDrawn,
  coreOpacity,
  cycloneStep,
  fadeStrength,
  fireStep,
  grain,
  hexFill,
  populationStep,
  terrainFill,
} from "./fills";
import { LAYERS, rampFor, type LayerChoice } from "./layers";
import { INK, MAP, RAMPS, TEXT_LIGHT } from "./tokens";
import { KIND_COAST_RING, KIND_SEA_WONDER } from "./data";
import { siteData } from "../test/site-files";

const data = siteData();
const NEUTRAL = parseHex(MAP.neutral);
const NODATA = parseHex(MAP.nodata);
const SHALLOW = parseHex(MAP.shallow);
const choice = (
  layer: LayerChoice["layer"],
  extra: Partial<LayerChoice> = {},
): LayerChoice => ({
  layer,
  hz: "cyclones",
  badge: null,
  ...extra,
});

function expectRgb(
  actual: Rgb,
  expected: [number, number, number],
  within = 1,
) {
  actual.forEach((v, i) =>
    expect(
      Math.abs(v - expected[i]),
      `channel ${i}: ${actual}`,
    ).toBeLessThanOrEqual(within),
  );
}
const same = (a: Rgb, b: Rgb) => expectRgb(a, [b[0], b[1], b[2]], 1e-9);

describe("acceptance row 6: the grain", () => {
  it("gives u(2469) = 0.297570 and u(11169) = 0.717573, to six decimals", () => {
    expect(grain(2469).toFixed(6)).toBe("0.297570");
    expect(grain(11169).toFixed(6)).toBe("0.717573");
  });

  it("stays in [0, 1) for every hex", () => {
    for (let id = 0; id < data.hexes.count; id++) {
      const u = grain(id);
      expect(u >= 0 && u < 1).toBe(true);
    }
  });
});

describe("acceptance row 7: terrain fills, each channel within 1", () => {
  it.each([
    [2469, [205, 89, 51]], // "desert"
    [1082, [216, 163, 66]], // "grassland, hills"
    [8716, [38, 87, 68]], // "temperate, forest and mountains"
    [11519, [156, 171, 152]], // "alpine, forest and mountains"
    [7430, [246, 239, 223]], // "salt lake"
    [12059, [49, 96, 53]], // "Lord Howe Island's inset hex"
  ] as const)("hex %i is rgb%j", (id, rgb) => {
    expectRgb(terrainFill(data, id), [...rgb]);
    expectRgb(hexFill(data, choice("terrain"), id), [...rgb]);
  });

  it("gives a salt lake no grain: every salt-lake hex is exactly #f6efdf", () => {
    let n = 0;
    for (let id = 0; id < data.hexes.count; id++) {
      if (data.terrain.feature[id] & 8) {
        same(terrainFill(data, id), parseHex("#f6efdf"));
        n++;
      }
    }
    expect(n).toBeGreaterThan(0);
  });

  it("makes coast-ring and sea-wonder cells shallow on every layer", () => {
    const sea = [...Array(data.hexes.count).keys()].filter(
      (id) =>
        data.hexes.kind[id] === KIND_COAST_RING ||
        data.hexes.kind[id] === KIND_SEA_WONDER,
    );
    expect(sea.some((id) => data.hexes.kind[id] === KIND_SEA_WONDER)).toBe(
      true,
    );
    for (const layer of LAYERS)
      for (const id of sea.slice(0, 50))
        same(hexFill(data, choice(layer.id), id), SHALLOW);
  });
});

describe("acceptance row 8: the settlement core", () => {
  it("is under 0.001 at 2,000 people, and so not drawn", () => {
    expect(coreOpacity(2000)).toBeLessThan(0.001);
    expect(coreDrawn(2000)).toBe(false);
  });

  it("is 0.88 at 160,000 people and at hex 11169", () => {
    expect(coreOpacity(160000)).toBeCloseTo(0.88, 10);
    expect(coreOpacity(data.hexes.pop[11169])).toBeCloseTo(0.88, 10);
    expect(coreDrawn(160000)).toBe(true);
  });

  it("is not drawn on a hex of a few hundred people", () => {
    expect(coreDrawn(300)).toBe(false);
    expect(coreOpacity(300)).toBe(0);
  });

  it("is drawn from opacity 0.04", () => {
    // 0.88 × (log10(p + 1) − 3.3) ÷ 1.9 = 0.04 at about p = 2,422.
    expect(coreDrawn(2400)).toBe(false);
    expect(coreDrawn(2450)).toBe(true);
  });
});

describe("acceptance row 9: the Gold layer, each channel within 1", () => {
  it.each([
    [2469, [216, 183, 148]],
    [1082, [212, 175, 112]],
    [11169, [130, 69, 13]],
  ] as const)("hex %i is rgb%j", (id, rgb) => {
    expectRgb(hexFill(data, choice("gold"), id), [...rgb]);
  });

  it("is the ninth step unfaded at hex 11169", () => {
    same(hexFill(data, choice("gold"), 11169), parseHex(RAMPS.gold[8]));
  });

  it("has a strength of 0.72 at 2,000 people and 1 at 20,000", () => {
    expect(fadeStrength(2000)).toBeCloseTo(0.72, 2);
    expect(fadeStrength(20000)).toBe(1);
    // DESIGN.md §2.2's prose says 0.35 at 50 people; the formula gives 0.3552.
    expect(fadeStrength(50)).toBeCloseTo(0.3552, 4);
  });
});

describe("acceptance row 10: the per-hex layers and no data", () => {
  it("steps Population at its breaks", () => {
    expect(populationStep(0)).toBe(1);
    expect(populationStep(9)).toBe(1);
    expect(populationStep(10)).toBe(2);
    expect(populationStep(29)).toBe(2);
    expect(populationStep(30)).toBe(3);
    expect(populationStep(99999)).toBe(9);
    expect(populationStep(100000)).toBe(10);
  });

  it("steps Cyclones, with 0 as muted", () => {
    const steps = [0, 1, 2, 3, 4, 4, 5, 5, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8, 8];
    steps.forEach((step, n) =>
      expect(cycloneStep(n), `${n} cyclones`).toBe(step),
    );
    expect(cycloneStep(5)).toBe(4);
    expect(cycloneStep(20)).toBe(9);
    expect(cycloneStep(29)).toBe(9);
    expect(cycloneStep(30)).toBe(10);
    expect(cycloneStep(80)).toBe(10);
  });

  it("steps Black Summer by tenths, with 0 as muted", () => {
    expect(fireStep(0)).toBe(0);
    expect(fireStep(1)).toBe(1);
    expect(fireStep(100)).toBe(1);
    expect(fireStep(101)).toBe(2);
    expect(fireStep(1000)).toBe(10);
  });

  it("draws step 0 as muted: the terrain fill mixed 80% towards neutral", () => {
    const id = [...Array(data.hexes.count).keys()].find(
      (h) => data.hexes.kind[h] === 0 && data.hexes.hazard.cyclones[h] === 0,
    )!;
    const t = terrainFill(data, id);
    const n = NEUTRAL;
    const muted: Rgb = [0, 1, 2].map(
      (i) => t[i] + 0.8 * (n[i] - t[i]),
    ) as unknown as Rgb;
    same(hexFill(data, choice("hazards", { hz: "cyclones" }), id), muted);
  });

  it("colours a hex by its own count on the per-hex layers", () => {
    const id = 11169;
    same(
      hexFill(data, choice("population"), id),
      parseHex(RAMPS.population[populationStep(data.hexes.pop[id]) - 1]),
    );
    const c = data.hexes.hazard.cyclones[id];
    if (c > 0)
      same(
        hexFill(data, choice("hazards"), id),
        parseHex(RAMPS.cyclones[cycloneStep(c) - 1]),
      );
  });

  it("draws the ten regions with no Housing yield as nodata on every one of their hexes", () => {
    const none = data.regions.regions.flatMap((reg, i) =>
      reg.yields.housing === null ? [i] : [],
    );
    expect(none).toHaveLength(10);
    let hexes = 0;
    for (let id = 0; id < data.hexes.count; id++) {
      if (!none.includes(data.hexes.region[id])) continue;
      same(hexFill(data, choice("housing"), id), NODATA);
      hexes++;
    }
    expect(hexes).toBeGreaterThan(0);
  });

  it("uses the region's hazard yield for Declared disasters", () => {
    const id = 11169;
    const step = data.regions.regions[data.hexes.region[id]].yields.hazard!;
    same(
      hexFill(data, choice("hazards", { hz: "declared" }), id),
      parseHex(RAMPS.declared[step - 1]),
    );
  });
});

describe("acceptance row 11: the Badges layer", () => {
  const regions = data.regions.regions;
  const colourOf = (id: string) =>
    [...data.badges.badges, ...data.badges.fallbacks].find((b) => b.id === id)!
      .colour;
  const seat = (pred: (r: (typeof regions)[number]) => boolean) =>
    regions.find(pred)!.seatHex;

  it("fills every region with its badge's colour", () => {
    for (const reg of regions)
      same(
        hexFill(data, choice("badges"), reg.seatHex),
        parseHex(colourOf(reg.badge.id)),
      );
  });

  it("keeps the badge's colour for a variant", () => {
    const id = seat((r) => r.badge.variant === "renewable_powerhouse");
    same(hexFill(data, choice("badges"), id), parseHex(colourOf("powerhouse")));
  });

  it("with powerhouse chosen, a Renewable Powerhouse region is neutral, and the reverse", () => {
    const renewable = seat((r) => r.badge.variant === "renewable_powerhouse");
    const plain = seat(
      (r) => r.badge.id === "powerhouse" && r.badge.variant === null,
    );
    const other = seat((r) => r.badge.id === "mining_hub");
    same(
      hexFill(data, choice("badges", { badge: "powerhouse" }), renewable),
      NEUTRAL,
    );
    same(
      hexFill(data, choice("badges", { badge: "powerhouse" }), plain),
      parseHex(colourOf("powerhouse")),
    );
    same(
      hexFill(data, choice("badges", { badge: "powerhouse" }), other),
      NEUTRAL,
    );
    same(
      hexFill(data, choice("badges", { badge: "renewable_powerhouse" }), plain),
      NEUTRAL,
    );
    same(
      hexFill(
        data,
        choice("badges", { badge: "renewable_powerhouse" }),
        renewable,
      ),
      parseHex(colourOf("powerhouse")),
    );
  });

  it("does not fade by population", () => {
    const small = regions.find(
      (r) => !r.inset && data.hexes.pop[r.seatHex] < 50,
    )!;
    same(
      hexFill(data, choice("badges"), small.seatHex),
      parseHex(colourOf(small.badge.id)),
    );
  });
});

describe("acceptance row 12: text colour", () => {
  it("is ink on Gold steps 1 to 7 and #fff7e6 on steps 8 to 10, unfaded", () => {
    const colours = RAMPS.gold.map((hex) => textColourOn(parseHex(hex)));
    expect(colours).toEqual([
      INK,
      INK,
      INK,
      INK,
      INK,
      INK,
      INK,
      TEXT_LIGHT,
      TEXT_LIGHT,
      TEXT_LIGHT,
    ]);
  });

  it("applies the threshold to WCAG relative luminance", () => {
    expect(relativeLuminance(parseHex("#ffffff"))).toBeCloseTo(1, 10);
    expect(relativeLuminance(parseHex("#000000"))).toBe(0);
    expect(relativeLuminance(parseHex("#808080"))).toBeCloseTo(0.2159, 4);
  });
});

describe("the layers' ramps", () => {
  it("are ten steps each, from DESIGN.md §2.2", () => {
    for (const layer of LAYERS) {
      if (layer.id === "terrain" || layer.id === "badges") continue;
      for (const hz of ["cyclones", "fire", "declared"] as const)
        expect(rampFor(layer.id, hz)).toHaveLength(10);
    }
    expect(rampFor("hazards", "fire")).toBe(RAMPS.blackSummer);
  });
});
