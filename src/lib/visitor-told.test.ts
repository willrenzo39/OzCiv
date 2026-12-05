// Session 6.3a-1, acceptance rows 1 and 3 to 6, on the committed site files (PHASES §8, "What a
// visitor is told"). Row 2 is in src/app/about/about.test.tsx; rows 7 and 8 in e2e/visitor-told.spec.ts.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Region, SiteData } from "./data";
import { compareModel } from "./compare";
import { panelModel, type PanelModel, type PanelRow } from "./panel";
import { bendsModel } from "./receipts";
import { siteData } from "../test/site-files";

const data = siteData();
const regions = data.regions.regions;
const at = (code: string) => {
  const i = regions.findIndex((r) => r.code === code);
  if (i < 0) throw new Error(`no region ${code}`);
  return i;
};
const model = (code: string) => panelModel(data, at(code));
const all: PanelModel[] = regions.map((_, i) => panelModel(data, i));
const row = (m: PanelModel, id: string): PanelRow => {
  const found = m.groups.flatMap((g) => g.rows).find((r) => r.id === id);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};
const strings = (v: unknown): string[] => {
  if (typeof v === "string") return [v];
  if (v && typeof v === "object") return Object.values(v).flatMap(strings);
  return [];
};

/** The site files with some regions' populations set: code to population. */
function withPopulations(people: Record<string, number>): SiteData {
  return {
    ...data,
    regions: {
      ...data.regions,
      regions: regions.map((r): Region =>
        r.code in people
          ? { ...r, metrics: { ...r.metrics, population: people[r.code] } }
          : r,
      ),
    },
  };
}

const NATIONAL = /national median/i;

describe("6.3a-1 row 1", () => {
  it("Sydney Inner City's household income row names the median region", () => {
    expect(row(model("11703"), "median_household_income_weekly").median).toBe(
      "median region $1,682",
    );
  });

  it("no panel model of the 340 regions, and no compare model, names the nation's median", () => {
    for (const m of all)
      for (const s of strings(m)) expect(s).not.toMatch(NATIONAL);
    const c = compareModel(data, at("11703"), at("10702"));
    const income = c.groups
      .flatMap((g) => g.rows)
      .find((r) => r.id === "median_household_income_weekly");
    expect(income?.median).toBe("median region $1,682");
    for (const s of strings(c)) expect(s).not.toMatch(NATIONAL);
  });

  it("no file under src/ but a test, none under docs/copy/, and not the README holds the words", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : [path];
      });
    const root = process.cwd();
    const checked = [
      ...files(join(root, "src")).filter((f) => !/\.test\.tsx?$/.test(f)),
      ...files(join(root, "docs", "copy")),
      join(root, "README.md"),
    ];
    const holding = checked.filter((f) =>
      NATIONAL.test(readFileSync(f, "utf8")),
    );
    expect(holding).toEqual([]);
  });
});

const FEW =
  "So few people live here that each figure below describes a handful of them.";

describe("6.3a-1 row 3", () => {
  it("few is the sentence for 10702 and 12402, and null for the other 338", () => {
    const withLine = all.filter((m) => m.few !== null);
    expect(withLine.map((m) => m.code).sort()).toEqual(["10702", "12402"]);
    for (const m of withLine) expect(m.few).toBe(FEW);
    expect(all.filter((m) => m.few === null)).toHaveLength(338);
  });

  it("the threshold is under 100 people, not 1,000", () => {
    const changed = withPopulations({ "11703": 99, "11302": 100 });
    expect(panelModel(changed, at("11703")).few).toBe(FEW);
    expect(panelModel(changed, at("11302")).few).toBeNull();
  });
});

const THREE_SENTENCES = [
  "A marker is drawn on the hex of its own region nearest the place's true position. In a city drawn larger than life, that can be some way from where the place stands.",
  "A hex drawn outside its region's true boundary shows that region's terrain, cyclones and fire, not those of the ground it is drawn on.",
  "On the Population layer, each hex's colour is OzCiv's estimate: the region's people shared among its hexes by the ABS's one-kilometre population grid.",
];

describe("6.3a-1 row 4", () => {
  it("nine sentences, the last three ruling 6's, in order", () => {
    const { sentences } = bendsModel(data);
    expect(sentences).toHaveLength(9);
    expect(sentences.slice(6)).toEqual(THREE_SENTENCES);
  });

  it("the small regions' line, for today's data", () => {
    expect(bendsModel(data).notAbout.few).toBe(
      "Illawarra Catchment Reserve (5 people) and Blue Mountains - South (7 people) each have fewer than 100 residents. Their figures are the publishers' own, and describe a handful of people.",
    );
  });

  it("no line where no region is under 100 people", () => {
    const none = withPopulations({ "10702": 100, "12402": 250 });
    expect(bendsModel(none).notAbout.few).toBeNull();
  });

  it("one region: the singular sentence", () => {
    const one = withPopulations({ "12402": 100 });
    expect(bendsModel(one).notAbout.few).toBe(
      "Illawarra Catchment Reserve (5 people) has fewer than 100 residents. Its figures are the publishers' own, and describe a handful of people.",
    );
  });

  it("three regions: least first, commas and a final and; a region of one is one person", () => {
    const three = withPopulations({ "11703": 1, "12402": 60 });
    expect(bendsModel(three).notAbout.few).toBe(
      "Sydney Inner City (1 person), Illawarra Catchment Reserve (5 people) and Blue Mountains - South (60 people) each have fewer than 100 residents. Their figures are the publishers' own, and describe a handful of people.",
    );
  });
});

const TWO_HAZARDS =
  "A declaration that names two hazards is counted under both.";

describe("6.3a-1 row 5", () => {
  it("Bundaberg: one of two stations", () => {
    expect(row(model("31901"), "generation_mw").partsNote).toBe(
      "1 of the 2 power stations here has no recorded capacity, so it adds no megawatts.",
    );
  });

  it("Warrnambool: three of eight stations", () => {
    expect(row(model("21704"), "generation_mw").partsNote).toBe(
      "3 of the 8 power stations here have no recorded capacity, so they add no megawatts.",
    );
  });

  it("exactly 17 regions have a note; Sydney Inner City has none", () => {
    const noted = all.filter((m) => row(m, "generation_mw").partsNote !== null);
    expect(noted).toHaveLength(17);
    expect(row(model("11703"), "generation_mw").partsNote).toBeNull();
  });

  it("the declared disasters row's note is as before", () => {
    for (const m of all) {
      const r = row(m, "declared_disasters");
      expect(r.partsNote).toBe(r.parts ? TWO_HAZARDS : null);
    }
  });
});

describe("6.3a-1 row 6", () => {
  const caption = (m: PanelModel) =>
    m.yields.strip.find((y) => y.id === "hazard")?.caption;
  const count = (code: string) => regions[at(code)].metrics.declared_disasters;

  it("one declared disaster is singular; none and two are plural", () => {
    expect(count("11802")).toBe(1);
    expect(caption(model("11802"))).toBe("declared disaster");
    expect(count("11703")).toBe(0);
    expect(caption(model("11703"))).toBe("declared disasters");
    expect(count("11701")).toBe(2);
    expect(caption(model("11701"))).toBe("declared disasters");
  });

  it("the compare view's one caption is plural whatever the two counts", () => {
    for (const [a, b] of [
      ["11802", "11703"],
      ["11703", "11802"],
    ]) {
      const hazard = compareModel(data, at(a), at(b)).yields.find(
        (y) => y.id === "hazard",
      );
      expect(hazard?.caption).toBe("declared disasters");
    }
  });
});
