import { describe, expect, it } from "vitest";
import { SITE_FILES, type SiteFileName } from "./data";
import { SITE_FILE_SCHEMAS } from "./schemas";
import { readSiteFile } from "../test/site-files";

type Json = Record<string, unknown>;
const copy = (name: SiteFileName): Json =>
  structuredClone(readSiteFile(name)) as Json;
const first = (file: Json, key: string): Json => (file[key] as Json[])[0];

// Three broken copies for each site file that has a JSON Schema in scripts/ozciv/schemas/.
const BROKEN: Record<
  string,
  {
    extraKey: (f: Json) => void;
    missingKey: (f: Json) => void;
    wrongType: (f: Json) => void;
  }
> = {
  hexes: {
    extraKey: (f) => void ((f.hazard as Json).storms = []),
    missingKey: (f) => void delete f.landmass,
    wrongType: (f) => void ((f.pop as unknown[])[0] = "12"),
  },
  terrain: {
    extraKey: (f) => void (f.climate = []),
    missingKey: (f) => void delete f.feature,
    wrongType: (f) => void (f.count = "12064"),
  },
  regions: {
    extraKey: (f) => void (first(f, "regions").colour = "#fff"),
    missingKey: (f) => void delete first(f, "regions").seatHex,
    // Fails when `code` is read as a number.
    wrongType: (f) => void (first(f, "regions").code = 10102),
  },
  map: {
    extraKey: (f) => void (first(f, "cities").colour = "#fff"),
    missingKey: (f) => void delete first(f, "insets").truly,
    wrongType: (f) => void (first(f, "cities").enlarged = "yes"),
  },
  points: {
    extraKey: (f) => void (first(f, "points").photo = "x.jpg"),
    missingKey: (f) => void delete first(f, "points").hex,
    wrongType: (f) => void (first(f, "points").region = 10102),
  },
  national: {
    extraKey: (f) => void (first(f, "metrics").direction = "up"),
    missingKey: (f) => void delete first(f, "metrics").period,
    wrongType: (f) =>
      void (first(f, "metrics").sourceIds = "a1-sa3-boundaries"),
  },
  sources: {
    extraKey: (f) => void (first(f, "sources").logo = "x.png"),
    missingKey: (f) => void delete first(f, "sources").licence,
    wrongType: (f) => void (first(f, "sources").notes = "none"),
  },
};

describe("acceptance row 1: the schemas", () => {
  it.each(SITE_FILES)(
    "the committed %s.v1.json passes its zod schema",
    (name) => {
      const result = SITE_FILE_SCHEMAS[name].safeParse(readSiteFile(name));
      expect(result.error?.issues.slice(0, 3)).toBeUndefined();
    },
  );

  it("seven files have a strict schema with three broken copies each", () => {
    expect(Object.keys(BROKEN).sort()).toEqual([
      "hexes",
      "map",
      "national",
      "points",
      "regions",
      "sources",
      "terrain",
    ]);
  });

  describe.each(Object.entries(BROKEN))("%s.v1.json", (name, breaks) => {
    it.each(["extraKey", "missingKey", "wrongType"] as const)(
      "refuses a copy with %s",
      (how) => {
        const file = copy(name as SiteFileName);
        breaks[how](file);
        expect(
          SITE_FILE_SCHEMAS[name as SiteFileName].safeParse(file).success,
        ).toBe(false);
      },
    );
  });

  it("is not a z.any(): an empty object fails every schema", () => {
    for (const name of SITE_FILES) {
      expect(SITE_FILE_SCHEMAS[name].safeParse({}).success, name).toBe(false);
    }
  });

  it("refuses a source whose kind and method disagree, as the JSON Schema's if/then does", () => {
    const file = copy("sources");
    const dataset = (file.sources as Json[]).find((s) => s.kind === "dataset")!;
    dataset.rows = 3;
    expect(SITE_FILE_SCHEMAS.sources.safeParse(file).success).toBe(false);
  });

  it("lets badges and yields carry fields the site does not read", () => {
    const badges = copy("badges");
    badges.newField = 1;
    expect(SITE_FILE_SCHEMAS.badges.safeParse(badges).success).toBe(true);
    const yields = copy("yields");
    yields.newField = 1;
    expect(SITE_FILE_SCHEMAS.yields.safeParse(yields).success).toBe(true);
  });
});
