// Session 5.1d, ruling 2: what a search finds and in what order, on the committed site files.
import { describe, expect, it } from "vitest";
import { normalise, searchIndex, searchRegions, searchCounts } from "./search";
import { siteData } from "../test/site-files";

const data = siteData();
const index = searchIndex(data);
const codes = (q: string) =>
  searchRegions(index, q).map((r) => data.regions.regions[r.region].code);

describe("normalise", () => {
  it("drops accents, case and apostrophes; other runs become one space", () => {
    expect(normalise("K'gari")).toBe("kgari");
    expect(normalise("K’gari")).toBe("kgari");
    expect(normalise("  Kati Thanda–Lake Eyre ")).toBe("kati thanda lake eyre");
    expect(normalise("Café du Monde")).toBe("cafe du monde");
    expect(normalise("Outback - North and East")).toBe(
      "outback north and east",
    );
  });
});

describe("acceptance row 1: normalising and matching", () => {
  it("K'gari and kgari find Maryborough by its wonder", () => {
    for (const q of ["K'gari", "kgari"]) {
      const found = searchRegions(index, q);
      expect(data.regions.regions[found[0].region].code).toBe("31905");
      expect(found[0].place).toBe("K'gari");
    }
  });
  it("kati thanda finds Outback - North and East by Kati Thanda–Lake Eyre", () => {
    const found = searchRegions(index, "kati thanda");
    expect(data.regions.regions[found[0].region].code).toBe("40602");
    expect(found[0].place).toMatch(/^Kati Thanda/);
  });
  it("opera finds Sydney Inner City by Sydney Opera House", () => {
    const found = searchRegions(index, "opera");
    expect(data.regions.regions[found[0].region].code).toBe("11703");
    expect(found[0].place).toBe("Sydney Opera House");
  });
  it("a match never starts mid-word, and a one-character query finds nothing", () => {
    expect(searchRegions(index, "ney")).toEqual([]);
    expect(searchRegions(index, "b")).toEqual([]);
    expect(searchRegions(index, " '' ")).toEqual([]);
  });
});

describe("acceptance row 2: order", () => {
  it("Byron finds one region, by Byron Bay", () => {
    const found = searchRegions(index, "Byron");
    expect(found.map((r) => data.regions.regions[r.region].code)).toEqual([
      "11201",
    ]);
    expect(found[0].place).toBe("Byron Bay");
  });
  it("syd finds four, region names first", () => {
    const found = searchRegions(index, "syd");
    expect(codes("syd")).toEqual(["11703", "12104", "11702", "12501"]);
    expect(found.map((r) => r.place)).toEqual([
      null,
      null,
      null,
      "Sydney Olympic Park",
    ]);
  });
  it("st finds 23, and the first eight are in rank, population, code order", () => {
    const found = codes("st");
    expect(found).toHaveLength(23);
    expect(found.slice(0, 8)).toEqual([
      "50502",
      "12003",
      "20606",
      "12405",
      "20804",
      "31403",
      "40401",
      "30102",
    ]);
  });
});

describe("the counts in the nothing-found sentence", () => {
  it("are counted from the site files", () => {
    expect(searchCounts(data)).toEqual({
      regions: 340,
      places: 921,
      wonders: 40,
    });
  });
});
