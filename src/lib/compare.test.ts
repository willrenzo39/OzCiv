// Session 5.1e, acceptance rows 1 and 2: the compare view's model, on the committed site files.
import { describe, expect, it } from "vitest";
import { compareModel, type CompareModel, type CompareRow } from "./compare";
import { panelModel } from "./panel";
import { siteData } from "../test/site-files";

const data = siteData();
const regions = data.regions.regions;
const at = (code: string) => {
  const i = regions.findIndex((r) => r.code === code);
  if (i < 0) throw new Error(`no region ${code}`);
  return i;
};
const rowsOf = (m: CompareModel) => m.groups.flatMap((g) => g.rows);
const row = (m: CompareModel, id: string): CompareRow => {
  const found = rowsOf(m).find((r) => r.id === id);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};

const sydMel = compareModel(data, at("11703"), at("20604"));

describe("acceptance row 1: the model", () => {
  it("household income: both values, both positions against all regions, one median", () => {
    const r = row(sydMel, "median_household_income_weekly");
    expect(r.a.value).toBe("$2,222");
    expect(r.b.value).toBe("$1,677");
    expect(r.a.position).toBeCloseTo(84.71, 2);
    expect(r.b.position).toBeCloseTo(49.71, 2);
    expect(r.median).toBe("median region $1,682");
  });

  it("mines, declared disasters and median age", () => {
    const mines = row(sydMel, "mines");
    expect(mines.a.position).toBe(50);
    expect(mines.b.position).toBe(50);
    const dis = row(sydMel, "declared_disasters");
    expect(dis.a.value).toBe("0");
    expect(dis.a.position).toBeCloseTo(0, 2);
    expect(dis.b.value).toBe("1");
    expect(dis.b.position).toBeCloseTo(11.905, 2); // 40 of 336 (6.3a-3); was 12.94 of 340
    const age = row(sydMel, "median_age");
    expect(age.a.value).toBe("34");
    expect(age.a.position).toBeCloseTo(9.41, 2);
    expect(age.b.value).toBe("30");
    expect(age.b.position).toBeCloseTo(0.29, 2);
  });

  it("B's position is its own, not measured against A", () => {
    // The same figures as B's own panel would give: swapping A and B swaps the two sides.
    const melSyd = compareModel(data, at("20604"), at("11703"));
    for (const r of rowsOf(sydMel)) {
      const s = row(melSyd, r.id);
      expect(s.a).toEqual(r.b);
      expect(s.b).toEqual(r.a);
    }
  });

  it("the yields", () => {
    expect(sydMel.yields.map((y) => y.a.number)).toEqual([
      "9",
      "1",
      "1",
      "10",
      "10",
      "1",
    ]);
    expect(sydMel.yields.map((y) => y.b.number)).toEqual([
      "5",
      "1",
      "2",
      "10",
      "10",
      "2",
    ]);
    expect(sydMel.yields.map((y) => y.name)).toEqual([
      "Gold",
      "Food",
      "Production",
      "Science",
      "Housing",
      "Hazard",
    ]);
  });

  it("the head names A and B with their where-lines and badges", () => {
    expect(sydMel.a.code).toBe("11703");
    expect(sydMel.a.name).toBe("Sydney Inner City");
    expect(sydMel.a.where).toBe("New South Wales · Greater Sydney");
    expect(sydMel.a.badge).toBe("Finance District");
    expect(sydMel.b.code).toBe("20604");
    expect(sydMel.b.name).toBe("Melbourne City");
  });

  it("is plain data", () => {
    expect(JSON.parse(JSON.stringify(sydMel))).toEqual(sydMel);
  });
});

describe("acceptance row 2: what is left out", () => {
  it("no Indigenous share; 27 metric rows and top industries", () => {
    const ids = rowsOf(sydMel).map((r) => r.id);
    expect(ids).not.toContain("indigenous_share");
    expect(ids.filter((id) => id !== "top_industries")).toHaveLength(27);
    expect(ids).toContain("top_industries");
    expect(rowsOf(sydMel)).toHaveLength(28);
    expect(sydMel.groups.map((g) => g.name)).toEqual([
      "People",
      "Money",
      "Housing",
      "Work",
      "Knowledge",
      "Resources",
      "Hazards",
    ]);
  });

  it("a missing value has no position and reads no data", () => {
    const m = compareModel(data, at("11703"), at("90101"));
    const r = row(m, "price_to_income");
    expect(r.a.position).toBeCloseTo(93.64, 2);
    expect(r.b.value).toBe("no data");
    expect(r.b.position).toBeNull();
  });

  it("L9: each side carries its own panel's missing field", () => {
    // Christmas Island (90101) has missing values where Sydney Inner City has none.
    const [a, b] = [at("11703"), at("90101")];
    const missingOf = (i: number) =>
      new Map(
        panelModel(data, i).groups.flatMap((g) =>
          g.rows.map((r) => [r.id, r.missing] as const),
        ),
      );
    const [ofA, ofB] = [missingOf(a), missingOf(b)];
    const rows = rowsOf(compareModel(data, a, b));
    expect(rows.some((r) => r.a.missing !== r.b.missing)).toBe(true);
    for (const r of rows) {
      expect(r.a.missing, r.id).toBe(ofA.get(r.id));
      expect(r.b.missing, r.id).toBe(ofB.get(r.id));
    }
  });

  it("review: the median shows when A has no value and B has one", () => {
    const m = compareModel(data, at("90101"), at("11703"));
    const r = row(m, "price_to_income");
    expect(r.a.value).toBe("no data");
    expect(r.b.position).toBeCloseTo(93.64, 2);
    expect(r.median).toBe("median region 12.2×");
  });

  it("top industries is text for each side", () => {
    const r = row(sydMel, "top_industries");
    expect(r.kind).toBe("text");
    expect(r.a.value).toMatch(/^Professional, scientific and technical/);
    expect(r.a.position).toBeNull();
    expect(r.median).toBeNull();
  });
});

// Session 5.3a, ruling 8: a yield's name in the compare view's table opens ruling 3's note.
describe("5.3a: each yield carries its note", () => {
  it("is A's panel's own note for that yield, figure line first", () => {
    const panelA = panelModel(data, at("11703"));
    sydMel.yields.forEach((y, i) => {
      expect(y.source).toEqual(panelA.yields.strip[i].source);
    });
    expect(
      sydMel.yields.find((y) => y.id === "science")!.source.figures,
    ).toEqual([
      "Average rank, out of 100, on three knowledge measures, August 2021.",
    ]);
  });
});
