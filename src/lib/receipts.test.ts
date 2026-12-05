// Session 5.2a's acceptance rows 1 and 2, on the committed site files: the Receipts drawer's two
// models (PHASES §7, 5.2a, rulings 3 and 4).
import { describe, expect, it } from "vitest";
import { siteData } from "../test/site-files";
import { bendsModel, sourcesModel } from "./receipts";
import { REPO_URL } from "./site";
import { sourcesParam } from "./urlstate";

const data = siteData();

describe("acceptance row 1: the sources", () => {
  const entries = sourcesModel(data);
  const entry = (id: string) => {
    const e = entries.find((x) => x.id === id);
    if (!e) throw new Error(`no entry ${id}`);
    return e;
  };

  it("has 20 entries in the file's order", () => {
    expect(entries).toHaveLength(20);
    expect(entries.map((e) => e.id)).toEqual(
      data.sources.sources.map((s) => s.id),
    );
  });

  it("a4-census-gcp: its coverage, four notes and how it was fetched", () => {
    const e = entry("a4-census-gcp");
    expect(e.title).toBe(
      "Census of Population and Housing 2021, General Community Profile",
    );
    expect(e.line).toBe(
      "Australian Bureau of Statistics · August 2021 · CC BY 4.0",
    );
    expect(e.covers).toBe(
      "Behind 12 of the map's figures. The least complete has a value for 335 of 340 regions.",
    );
    expect(e.notes).toHaveLength(4);
    expect(e.method).toBe("Fetched by script on 28 November 2026.");
  });

  it("a1-sa3-boundaries covers all 340 regions", () => {
    expect(entry("a1-sa3-boundaries").covers).toBe(
      "Behind 2 of the map's figures, each with a value for all 340 regions.",
    );
  });

  it("b10-agricultural-value is behind one figure", () => {
    expect(entry("b10-agricultural-value").covers).toBe(
      "Behind 1 of the map's figures, with a value for 264 of 340 regions.",
    );
  });

  it("b9-forests is behind the terrain, downloaded by hand", () => {
    const e = entry("b9-forests");
    expect(e.covers).toBe("Behind the terrain drawn on the map.");
    expect(e.method).toBe("Downloaded by hand on 30 November 2026.");
  });

  it("b3-universities is a curated list of 44 rows", () => {
    const e = entry("b3-universities");
    expect(e.method).toBe("Compiled by OzCiv; last read on 29 November 2026.");
    expect(e.rows).toBe("44 rows in the list.");
    expect(e.files).toBeNull();
  });

  it("a3-mesh-blocks lists 8 files with sizes and checksums", () => {
    const e = entry("a3-mesh-blocks");
    expect(e.rows).toBeNull();
    expect(e.files?.label).toBe("Files and checksums (8)");
    expect(e.files?.list).toHaveLength(8);
    const first = e.files!.list[0];
    expect(first.name).toBe("LGA_2021_AUST.xlsx");
    expect(first.bytes).toBe("20,000,485 bytes");
    expect(first.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(first.url).toMatch(/^https:\/\//);
  });

  it("b6-cyclone-tracks's credit is whole", () => {
    const e = entry("b6-cyclone-tracks");
    const source = data.sources.sources.find((s) => s.id === e.id)!;
    expect(e.credit).toBe(`Credit: ${source.credit}`);
    expect(e.credit).toContain("doi:10.1175/2009BAMS2755.1");
    expect(e.credit).toContain("doi:10.25921/82ty-9e16");
  });

  it("b2-power-stations's last note", () => {
    expect(entry("b2-power-stations").notes.at(-1)).toBe(
      "Station records are dated from June 2004 to March 2026.",
    );
  });

  it("every entry's title links to its source's address", () => {
    for (const s of data.sources.sources) expect(entry(s.id).url).toBe(s.url);
  });
});

describe("acceptance row 2: where the map bends", () => {
  const bends = bendsModel(data);

  it("the paragraph's eleven cities and 28 km hold in the site files", () => {
    expect(data.map.cities.filter((c) => c.enlarged)).toHaveLength(11);
    expect(data.hexes.widthKm).toBe(28);
    expect(bends.paragraph).toBe(
      "Every region gets a tile, even when it is smaller than one 28 km hex. So eleven cities are drawn larger than life, and the country just outside them is drawn smaller. Statistics are always counted on true boundaries. Only the drawing bends.",
    );
  });

  it("has eleven rows in map.v1.json's order, without Darwin", () => {
    expect(bends.cities.map((c) => c.name)).toEqual([
      "Sydney",
      "Melbourne",
      "Brisbane",
      "Perth",
      "Adelaide",
      "Canberra",
      "Hobart",
      "Gold Coast",
      "Sunshine Coast",
      "Newcastle",
      "Wollongong",
    ]);
  });

  it("Sydney: 47 regions, ×2.6, 18.2 and 47; Adelaide ×4.0", () => {
    const sydney = bends.cities[0];
    expect(sydney).toMatchObject({
      regions: "47",
      drawnAt: "×2.6",
      trueArea: "18.2",
      drawn: "47",
    });
    expect(bends.cities[4].drawnAt).toBe("×4.0");
  });

  it("the bars share one scale, the largest drawn city full width", () => {
    const sydney = bends.cities[0];
    expect(sydney.drawnShare).toBe(1);
    expect(sydney.trueShare).toBeCloseTo(18.2 / 47, 10);
    const newcastle = bends.cities.find((c) => c.name === "Newcastle")!;
    expect(newcastle.drawnShare).toBeCloseTo(3 / 47, 10);
    for (const c of bends.cities) {
      expect(c.drawnShare).toBeLessThanOrEqual(1);
      expect(c.trueShare).toBeLessThanOrEqual(1);
    }
  });

  it("the headings and the key", () => {
    expect(bends.heading).toBe("Where the map bends the truth");
    expect(bends.columns).toEqual([
      "City",
      "Regions",
      "Drawn at",
      "True area against drawn area",
    ]);
    expect(bends.key).toEqual(["true area, in hexes", "hexes drawn"]);
  });

  it("the six sentences, worked out from the data", () => {
    // 6.3a-1, ruling 6 adds three after these six (its row 4).
    expect(bends.sentences.slice(0, 6)).toEqual([
      "Darwin is drawn at about its true size (0.9×): 4 regions on 4 hexes.",
      "A tile can sit outside its true boundary: 187 of the 340 regions do, and each says so in its panel.",
      "Regions beside an enlarged city are drawn smaller than life. Ipswich Hinterland is 9 hexes of land and 1 hex on the map.",
      "A hex is the smallest thing the map can draw. Jervis Bay is drawn at 10 times its true area.",
      "Nine islands of 200 km² or more are too small for a hex and are not drawn. Their people still count in their regions.",
      "Four far-offshore regions sit in open sea near the mainland, each inside a dashed ring. They are not in their true positions.",
    ]);
  });

  it("not about the drawing", () => {
    expect(bends.notAbout).toEqual({
      heading: "Not about the drawing",
      census:
        "The Census was taken during lockdowns in Sydney, Melbourne and Canberra.",
      few: "Illawarra Catchment Reserve (5 people) and Blue Mountains - South (7 people) each have fewer than 100 residents. Their figures are the publishers' own, and describe a handful of people.",
      pointer:
        "Every other gap and rule is listed with its source, under Sources.",
      audit: {
        text: "The full audit log is in the project's repository.",
        url: `${REPO_URL}/blob/main/docs/DATA_AUDIT.md`,
      },
    });
    expect(REPO_URL).toBe("https://github.com/willrenzo39/OzCiv");
  });
});

describe("fable: ruling 10", () => {
  it("a file's size says its unit", () => {
    const e = sourcesModel(data).find((x) => x.id === "a3-mesh-blocks")!;
    expect(e.files!.list[0].bytes).toBe("20,000,485 bytes");
    for (const f of e.files!.list) expect(f.bytes).toMatch(/^[0-9,]+ bytes$/);
  });
});

describe("ruling 6: `sources` in the address", () => {
  it("opens the first tab on 1, the second on bends, and nothing else", () => {
    expect(sourcesParam("?sources=1")).toBe("sources");
    expect(sourcesParam("?r=11703&sources=bends")).toBe("bends");
    expect(sourcesParam("?sources=x")).toBeNull();
    expect(sourcesParam("?sources=")).toBeNull();
    expect(sourcesParam("")).toBeNull();
  });
});

describe("the sentences follow the data", () => {
  it("a changed count changes its sentence", () => {
    const fewer = {
      ...data,
      map: { ...data.map, insets: data.map.insets.slice(0, 3) },
    };
    expect(bendsModel(fewer).sentences[5]).toMatch(/^Three far-offshore/);
  });
});
