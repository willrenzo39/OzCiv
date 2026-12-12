import { describe, expect, it } from "vitest";
import { madeUpGrid } from "../../test/made-up-grid";
import { siteData } from "../../test/site-files";
import { regionView, territoryBox, nationalView } from "../../lib/view";
import { buildTopology, regionIndexOf } from "../../lib/topology";
import type { LayerChoice } from "../../lib/layers";
import {
  badgeRows,
  buildNoteCities,
  legendFor,
  noteCity,
  pillStrip,
} from "./legendModel";
import { RAMPS, TERRAIN_CLASSES } from "../../lib/tokens";

const data = siteData();
const topo = buildTopology(data);
const choice = (c: Partial<LayerChoice>): LayerChoice => ({
  layer: "terrain",
  hz: "cyclones",
  badge: null,
  ...c,
});
const vp = {
  width: 1108,
  height: 720,
  bands: { top: 0, right: 0, bottom: 0 },
  windowWidth: 1280,
};

describe("legendFor", () => {
  it("Gold: the yield's name and label, the metric's period, its ends and median, ABS", () => {
    const l = legendFor(data, choice({ layer: "gold" }));
    expect(l.kind).toBe("ramp");
    if (l.kind !== "ramp") return;
    expect(l.title).toBe("Gold");
    expect(l.label).toBe("Median weekly household income");
    expect(l.period).toBe("August 2021");
    expect([l.low, l.median, l.high]).toEqual(["$900", "$1,682", "$3,272"]);
    expect(l.fine).toBe(
      "Australian Bureau of Statistics. Colour fades where few people live.",
    );
    expect(l.none).toBeNull();
  });

  it("Declared disasters is the Hazard yield; its publishers each once, in order", () => {
    const l = legendFor(data, choice({ layer: "hazards", hz: "declared" }));
    if (l.kind !== "ramp") throw new Error("not a ramp");
    expect(l.title).toBe("Hazard");
    expect(l.fine).toBe(
      "National Emergency Management Agency · Australian Bureau of Statistics. Colour fades where few people live.",
    );
  });

  it("Cyclones: the ranges under the ends, no tick, a 'none' swatch", () => {
    const l = legendFor(data, choice({ layer: "hazards", hz: "cyclones" }));
    if (l.kind !== "ramp") throw new Error("not a ramp");
    expect(l.title).toBe("Hazards");
    expect([l.low, l.median, l.high]).toEqual(["1", null, "30 or more"]);
    expect(l.none).not.toBeNull();
  });

  it("Population has no 'none' swatch", () => {
    const l = legendFor(data, choice({ layer: "population" }));
    if (l.kind !== "ramp") throw new Error("not a ramp");
    expect(l.label).toBe("Estimated resident population");
    expect(l.none).toBeNull();
  });
});

describe("badgeRows", () => {
  it("19 badges plus Renewable Powerhouse under Powerhouse: 20 rows", () => {
    const rows = badgeRows(data);
    expect(rows).toHaveLength(20);
    const i = rows.findIndex((r) => r.id === "powerhouse");
    expect(rows[i + 1]).toMatchObject({
      id: "renewable_powerhouse",
      icon: "renewable",
      colour: rows[i].colour,
    });
    expect(rows.at(-1)!.id).toBe("country_shire");
  });
});

describe("noteCity", () => {
  const cities = buildNoteCities(data);
  it("lists the eleven enlarged cities, not Darwin", () => {
    expect(cities).toHaveLength(11);
    expect(cities.map((c) => c.shortName)).not.toContain("Darwin");
  });

  it("is null at the national view", () => {
    expect(noteCity(cities, nationalView(vp), vp)).toBeNull();
  });

  it("names Sydney at Sydney Inner City's region view", () => {
    const v = regionView(
      vp,
      territoryBox(data, topo, regionIndexOf(topo, "11703")),
    );
    expect(noteCity(cities, v, vp)?.shortName).toBe("Sydney");
  });

  it("names Sydney at Gosford's region view: the nearest hex centre, not the nearest middle", () => {
    const v = regionView(
      vp,
      territoryBox(data, topo, regionIndexOf(topo, "10201")),
    );
    expect(noteCity(cities, v, vp)?.shortName).toBe("Sydney");
  });

  it("is null at the state tier when no enlarged city's hex is in the map area", () => {
    // Over the middle of the desert.
    expect(noteCity(cities, { cx: 16, cy: 76.21, s: 30 }, vp)).toBeNull();
  });
});

describe("pillStrip (4.2e, ruling 2)", () => {
  it("on Terrain: the six class fills", () => {
    expect(pillStrip(data, choice({}))).toEqual(
      TERRAIN_CLASSES.map((c) => c.fill),
    );
  });
  it("on a data layer: its ten ramp steps", () => {
    expect(pillStrip(data, choice({ layer: "gold" }))).toEqual([...RAMPS.gold]);
    const fire = pillStrip(data, choice({ layer: "hazards", hz: "fire" }));
    expect(fire).toHaveLength(10);
    const l = legendFor(data, choice({ layer: "hazards", hz: "fire" }));
    expect(l.kind === "ramp" && fire).toEqual(l.kind === "ramp" && l.steps);
  });
  it("on Badges: the 19 badge colours in the legend's order", () => {
    const strip = pillStrip(data, choice({ layer: "badges" }));
    expect(strip).toHaveLength(19);
    expect(strip).toEqual([
      ...new Map(badgeRows(data).map((r) => [r.colour, r.colour])).keys(),
    ]);
  });
});

describe("ticket L3, acceptance row 4: the note's cities do not move", () => {
  it("holds the eleven enlarged cities in map.v1.json's order, each with its centres", () => {
    const expected: [string, number, string, string][] = [
      ["Sydney", 47, "2867.00", "6380.88"],
      ["Melbourne", 40, "1651.50", "5985.10"],
      ["Brisbane", 39, "2782.00", "4387.28"],
      ["Perth", 21, "-1114.00", "2689.87"],
      ["Adelaide", 19, "422.00", "2605.00"],
      ["Canberra", 10, "552.50", "1415.95"],
      ["Hobart", 6, "276.00", "1021.91"],
      ["Gold Coast", 10, "729.00", "1167.40"],
      ["Sunshine Coast", 7, "510.00", "753.44"],
      ["Newcastle", 3, "195.00", "396.64"],
      ["Wollongong", 4, "239.00", "562.92"],
    ];
    const cities = buildNoteCities(data);
    expect(cities.map((c) => c.shortName)).toEqual(expected.map((e) => e[0]));
    cities.forEach((c, i) => {
      const [, n, sx, sy] = expected[i];
      const sum = (f: (p: { x: number; y: number }) => number) =>
        c.centres.reduce((t, p) => t + f(p), 0).toFixed(2);
      expect(
        [c.centres.length, sum((p) => p.x), sum((p) => p.y)],
        c.shortName,
      ).toEqual([n, sx, sy]);
    });
  });
});

describe("ticket L6, acceptance row 4: the note's cities on the made-up grid", () => {
  it("gives the city a centre for every cell that has a region, whatever its kind", () => {
    expect(
      buildNoteCities(madeUpGrid).map((c) => [c.shortName, c.centres]),
    ).toEqual([
      [
        "Alpha",
        [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: -0.5, y: -Math.sqrt(3) / 2 },
        ],
      ],
    ]);
  });
});
