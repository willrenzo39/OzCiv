// Session 5.1a, rulings 4 to 13: the panel's model, on the committed site files.
import { describe, expect, it } from "vitest";
import { panelModel, type PanelModel, type PanelRow } from "./panel";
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
const rowsOf = (m: PanelModel) => m.groups.flatMap((g) => g.rows);
const row = (m: PanelModel, id: string): PanelRow => {
  const found = rowsOf(m).find((r) => r.id === id);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};

const sydney = model("11703");
/** 5.3a, ruling 4: Sydney Inner City's badge note, as the ticket gives it. */
const SYDNEY_BADGE_NOTE = {
  figures: [
    "Financial and insurance services share of local jobs, August 2021.",
    "Financial and insurance services jobs, as a multiple of the national share, August 2021.",
    "Local jobs for each employed resident, August 2021.",
  ],
  sources: [
    "Australian Bureau of Statistics: Census of Population and Housing 2021, Working Population Profile. Terms: CC BY 4.0.",
    "Australian Bureau of Statistics: Census of Population and Housing 2021, General Community Profile. Terms: CC BY 4.0.",
  ],
  table: null,
  counted: null,
  link: "Open in Data & Sources",
  sourceId: "a5-census-wpp",
};
const tumut = model("11302");
const christmas = model("90101");
const blueSouth = model("12402");

describe("acceptance row 4", () => {
  it("seven groups in DESIGN.md's order, with 28 metrics and top industries", () => {
    expect(sydney.groups.map((g) => g.name)).toEqual([
      "People",
      "Money",
      "Housing",
      "Work",
      "Knowledge",
      "Resources",
      "Hazards",
    ]);
    expect(sydney.groups.map((g) => g.rows.length)).toEqual([
      5, 3, 5, 4, 4, 5, 3,
    ]);
    const ids = rowsOf(sydney).map((r) => r.id);
    expect(ids.filter((id) => id !== "top_industries")).toHaveLength(28);
    expect(new Set(ids).size).toBe(29);
  });

  it("names and periods are the site file's, word for word", () => {
    const r = row(sydney, "median_household_income_weekly");
    expect(r.name).toBe("Median weekly household income");
    expect(r.period).toBe("August 2021");
    expect(r.median).toBe("median region $1,682");
    for (const m of data.national.metrics) {
      const found = rowsOf(sydney).find((x) => x.id === m.id);
      if (found) {
        expect(found.name).toBe(m.label);
        expect(found.period).toBe(m.period);
      }
    }
  });
});

describe("acceptance row 5", () => {
  it("Sydney Inner City's rows", () => {
    const pop = row(sydney, "population");
    expect(pop.value).toBe("248,588");
    expect(pop.standing).toBe("higher than 99% of 340 regions");
    expect(pop.median).toBe("median region 66,169");
    const jobs = row(sydney, "local_jobs");
    expect(jobs.value).toBe("537,341");
    expect(jobs.standing).toBe("the highest of 340 regions");
    const pti = row(sydney, "price_to_income");
    expect(pti.value).toBe("30.4×");
    expect(pti.median).toBe("median region 12.2×");
    const top = row(sydney, "top_industries");
    expect(top.kind).toBe("text");
    expect(top.name).toBe("Top industries by local jobs");
    expect(top.value).toBe(
      "Professional, scientific and technical services 22.9% (2.9× national) · Financial and insurance services 21.3% (5.8× national) · Public administration and safety 6.7% (1.0× national)",
    );
    expect(top.period).toBe("August 2021");
    expect(top.source.sourceId).toBe("a5-census-wpp");
  });

  it("the Indigenous share is a plain row", () => {
    const ind = row(sydney, "indigenous_share");
    expect(ind.kind).toBe("plain");
    expect(ind.value).toBe("1.4%");
    expect(ind.line).toBe("Of the people counted here at the 2021 Census.");
    expect(ind.standing).toBeNull();
    expect(ind.median).toBeNull();
    expect(ind.position).toBeNull();
    expect(ind.source.sources).toHaveLength(1);
  });

  it("parts list only those above zero; the chip", () => {
    const cf = row(sydney, "campuses_and_facilities");
    expect(cf.value).toBe("3");
    expect(cf.parts).toBe("University main campuses 3");
    const ag = row(sydney, "agricultural_value_2020_21");
    expect(ag.value).toBe("$76,896");
    expect(ag.chip).toBe("summed from smaller areas");
  });
});

describe("acceptance row 6", () => {
  it("largest first, in the row's format", () => {
    const mines = row(model("51103"), "mines");
    expect(mines.value).toBe("63");
    expect(mines.parts).toBe(
      "Gold and silver 58 · Lithium and nickel 4 · Other minerals 1",
    );
    expect(mines.partsNote).toBeNull();
    const gen = row(tumut, "generation_mw");
    expect(gen.value).toBe("4,058 MW");
    expect(gen.parts).toBe("Hydro 4,038 MW · Biomass and waste 20 MW");
    const dis = row(model("20501"), "declared_disasters");
    expect(dis.value).toBe("21");
    expect(dis.parts).toBe("Storm 17 · Flood 3 · Bushfire 2");
    expect(dis.partsNote).toBe(
      "A declaration that names two hazards is counted under both.",
    );
  });

  it("no parts line where no part is above zero", () => {
    const dis = row(sydney, "declared_disasters");
    expect(dis.parts).toBeNull();
    expect(dis.partsNote).toBeNull();
  });
});

describe("acceptance row 7", () => {
  it("names the reason for each missing value", () => {
    const pti = row(christmas, "price_to_income");
    expect(pti.value).toBe("no data");
    expect(pti.reason).toBe("not published for this region");
    expect(pti.standing).toBeNull();
    expect(pti.median).toBeNull();
    expect(pti.position).toBeNull();
    const deg = row(blueSouth, "degree_share");
    expect(deg.value).toBe("no data");
    expect(deg.reason).toBe("too few people here for a rate");
    const top = row(blueSouth, "top_industries");
    expect(top.value).toBe("no data");
    expect(top.reason).toBe("too few local jobs here for a share");
    const ren = row(sydney, "renewable_share");
    expect(ren.value).toBe("not applicable");
    expect(ren.reason).toBe("no power station here");
  });

  it("counts over all 340 regions and the 28 metrics", () => {
    const metricRows = all.flatMap((m) =>
      rowsOf(m).filter((r) => r.id !== "top_industries"),
    );
    expect(metricRows).toHaveLength(340 * 28);
    const count = (f: (r: PanelRow) => boolean) => metricRows.filter(f).length;
    expect(count((r) => r.reason === "not published for this region")).toBe(
      125, // 121, and the four Other Territories' declared disasters (6.3a-3)
    );
    expect(count((r) => r.reason === "too few people here for a rate")).toBe(
      10,
    );
    expect(count((r) => r.reason === "no power station here")).toBe(219);
    expect(count((r) => r.chip !== null)).toBe(264);
    expect(
      count(
        (r) => r.reason !== null && !/^(no data|not applicable)$/.test(r.value),
      ),
    ).toBe(0);
  });

  it("L9: every row of the 340 regions says whether its value is missing", () => {
    const rows = all.flatMap((m) =>
      rowsOf(m).map((r) => ({
        where: `${m.code} ${r.id}`,
        value: r.value,
        missing: r.missing,
      })),
    );
    expect(rows).toHaveLength(340 * 29);
    const wrong = rows.filter(
      (r) => r.missing !== ["no data", "not applicable"].includes(r.value),
    );
    expect(wrong).toEqual([]);
  });
});

describe("acceptance row 8", () => {
  it("household income", () => {
    const s = row(sydney, "median_household_income_weekly").source;
    expect(s.sources).toEqual([
      "Australian Bureau of Statistics: Census of Population and Housing 2021, General Community Profile. Terms: CC BY 4.0.",
    ]);
    expect(s.table).toBe("Table or measure: G02.");
    expect(s.counted).toBe("Counted where people live.");
    expect(s.link).toBe("Open in Data & Sources");
    expect(s.sourceId).toBe("a4-census-gcp");
  });

  it("two sources, the table, and no counted sentence", () => {
    const s = row(sydney, "price_to_income").source;
    expect(s.sources).toHaveLength(2);
    for (const line of s.sources)
      expect(line.endsWith("Terms: CC BY 4.0.")).toBe(true);
    expect(s.table).toBe("Table or measure: HOUSES_3 and Table 5.3.");
    expect(s.counted).toBeNull();
  });

  it("each source with its own terms", () => {
    expect(row(sydney, "local_jobs").source.counted).toBe(
      "Counted where the jobs are.",
    );
    const dis = row(sydney, "declared_disasters").source.sources;
    expect(dis[0].endsWith("Terms: CC BY 2.5 AU.")).toBe(true);
    expect(dis[1].endsWith("Terms: CC BY 4.0.")).toBe(true);
    const cyc = row(sydney, "cyclones_100km").source.sources;
    expect(
      cyc[0].endsWith(
        "Terms: Citation requested (Knapp et al. 2010; Gahtan et al. 2024).",
      ),
    ).toBe(true);
  });

  it("every licence comes from sources.v1.json", () => {
    const byId = new Map(data.sources.sources.map((s) => [s.id, s]));
    for (const r of rowsOf(sydney)) {
      const meta = data.national.metrics.find(
        (m) => m.id === (r.id === "top_industries" ? "industry_share_a" : r.id),
      )!;
      expect(r.source.sources).toEqual(
        meta.sourceIds.map((id) => {
          const s = byId.get(id)!;
          return `${s.publisher}: ${s.title}. Terms: ${s.licence}.`;
        }),
      );
    }
  });
});

describe("acceptance row 9", () => {
  it("the where-line, the name and the other names", () => {
    expect(sydney.head).toEqual({
      where: "New South Wales · Greater Sydney",
      name: "Sydney Inner City",
      aka: "Sydney · Haymarket · Glebe",
    });
    expect(model("80105").head.where).toBe("Australian Capital Territory");
    expect(christmas.head.where).toBe("Other Territories");
    expect(model("10803").head.where).toBe("New South Wales");
  });
});

describe("acceptance row 10", () => {
  it("the badge, its icon and its sentence", () => {
    expect(sydney.badge).toEqual({
      name: "Finance District",
      icon: "finance",
      sentence:
        "Finance is 21% of the jobs here: 5.8 times the national share.",
      source: SYDNEY_BADGE_NOTE,
    });
    expect(tumut.badge).toEqual({
      name: "Renewable Powerhouse",
      icon: "renewable",
      sentence:
        "Its power stations can generate 4,058 megawatts, 100% of it from wind, solar and hydro.",
      source: {
        figures: [
          "Installed generation capacity, Edited to April 2026.",
          "Share of installed generation that is hydro, wind or solar, Edited to April 2026.",
        ],
        sources: [
          "Geoscience Australia: Major Power Stations. Terms: CC BY 4.0.",
        ],
        table: null,
        counted: null,
        link: "Open in Data & Sources",
        sourceId: "b2-power-stations",
      },
    });
    expect(model("11503").badge.sentence).toBe(
      "There are 40 jobs here for every 100 working residents.",
    );
    expect(model("10103").badge.sentence).toBe(
      "21,352 people live here, 1.5 on each square kilometre.",
    );
  });

  it("no sentence is left with a placeholder", () => {
    for (const m of all) expect(m.badge.sentence).not.toMatch(/[{}]/);
  });
});

const INDIGENOUS = "The Indigenous population share is never used by a badge.";

describe("acceptance row 11", () => {
  it("Sydney Inner City", () => {
    expect(sydney.why.checks).toEqual([
      {
        text: "Financial and insurance services jobs, as a multiple of the national share: at least 2.5",
        value: "5.76",
        pass: true,
      },
      {
        text: "Local jobs for each employed resident: at least 1.5",
        value: "4.10",
        pass: true,
      },
    ]);
    expect(sydney.why.closing).toBe(
      "Both conditions pass. No other badge rule passes here.",
    );
    expect(sydney.why.note).toBe(INDIGENOUS);
  });

  it("Tumut – Tumbarumba", () => {
    expect(tumut.why.checks).toEqual([
      {
        text: "Installed generation capacity: at least 1,000 MW",
        value: "4,058 MW",
        pass: true,
      },
      {
        text: "Share of installed generation that is hydro, wind or solar: at least 50%",
        value: "99.5%",
        pass: true,
      },
    ]);
    expect(tumut.why.closing).toBe(
      "Both conditions pass. Runner-up: Ag Heartland.",
    );
  });

  it("a fallback, and Country Shire", () => {
    expect(blueSouth.why.checks).toEqual([
      {
        text: "People per square kilometre: under 0.5",
        value: "0.0028",
        pass: true,
      },
    ]);
    expect(blueSouth.why.closing).toBe(
      "No badge rule passes here, so the badge is the first fallback that fits.",
    );
    const snowy = model("10103");
    expect(snowy.why.checks).toEqual([]);
    expect(snowy.why.closing).toBe(
      "No badge rule passes here. Country Shire is the fallback for a region that fits no other.",
    );
    expect(snowy.why.note).toBe(INDIGENOUS);
  });

  it("over all 340 regions: 541 checks, every one with a tick", () => {
    const checks = all.flatMap((m) => m.why.checks);
    expect(checks).toHaveLength(541);
    expect(checks.every((c) => c.pass)).toBe(true);
  });

  it("a share threshold is a percentage; yes or no for `is`", () => {
    const texts = new Set(all.flatMap((m) => m.why.checks.map((c) => c.text)));
    expect(texts).toContain("Mining share of local jobs: at least 20%");
    expect(texts).toContain("In a capital city: yes");
    expect(texts).toContain("People per square kilometre: at least 4,000");
    for (const t of texts) expect(t).not.toMatch(/: at least 0\.\d+$/);
  });
});

describe("acceptance row 12", () => {
  it("Sydney Inner City's six yields", () => {
    expect(
      sydney.yields.strip.map((y) => [y.name, y.number, y.value, y.caption]),
    ).toEqual([
      ["Gold", "9", "$2,222", "a week"],
      ["Food", "1", "0.1%", "of local jobs"],
      ["Production", "1", "2.2%", "of local jobs"],
      ["Science", "10", "87", "out of 100"],
      ["Housing", "10", "30.4×", "price to income"],
      ["Hazard", "1", "0", "declared disasters"],
    ]);
    expect(sydney.yields.strip.map((y) => y.icon)).toEqual([
      "gold",
      "food",
      "production",
      "science",
      "housing",
      "hazard",
    ]);
    expect(sydney.yields.strip[0].source.sourceId).toBe("a4-census-gcp");
    expect(sydney.yields.note).toBe(
      "Each yield runs from 1 to 10: which tenth of regions this one falls in, on the figure underneath. For Housing and Hazard, 10 means the most pressure.",
    );
  });

  it("a yield with no value", () => {
    const housing = christmas.yields.strip[4];
    expect(housing.number).toBe("–");
    expect(housing.value).toBe("no data");
  });
});

const onMap = (m: PanelModel) => m.onThisMap.sentences.join(" ");

describe("acceptance row 13", () => {
  it("Sydney Inner City and East Pilbara", () => {
    expect(onMap(sydney)).toBe(
      "Drawn as 1 hex of 679 km². Its true area is 25 km², so this tile is drawn 27 times its true size. It is one of 47 regions of Greater Sydney, which is drawn at 2.6× so each one gets a tile. This tile sits inside its true boundary.",
    );
    expect(sydney.onThisMap.link).toBe("Where the map bends");
    expect(onMap(model("51002"))).toBe(
      "Drawn as 576 hexes of 679 km² each, 391,081 km² in all. Its true area is 390,712 km², so it is drawn at about its true size. This tile sits inside its true boundary.",
    );
  });

  it("Ipswich Hinterland, Darwin City and Christmas Island", () => {
    expect(onMap(model("31002"))).toMatch(
      /so it is drawn at 11% of its true size\. It is one of 39 regions of Greater Brisbane, which is drawn at 1\.7× so each one gets a tile\. This tile sits outside its true boundary\.$/,
    );
    const darwin = onMap(model("70101"));
    expect(darwin).toContain("so this tile is drawn 17 times its true size.");
    expect(darwin).not.toContain("It is one of");
    expect(onMap(christmas)).toBe(
      "Drawn in open sea near the mainland, inside a dashed ring. It is not in its true place: it is truly 1,500 km north-west of the mainland.",
    );
  });

  it("the city's name takes 'the' where the ruling says", () => {
    expect(onMap(model("80105"))).toContain(
      "It is one of 10 regions of the Australian Capital Territory, which is drawn at 2.9× so each one gets a tile.",
    );
    const adelaide = all.find((m) => onMap(m).includes("Greater Adelaide"))!;
    expect(onMap(adelaide)).toContain("which is drawn at 4.0× so");
  });

  it("over all regions", () => {
    const texts = all.map(onMap);
    const n = (re: RegExp) => texts.filter((t) => re.test(t)).length;
    expect(n(/times its true size\./)).toBe(185);
    expect(n(/at about its true size\./)).toBe(105);
    expect(n(/% of its true size\./)).toBe(46);
    expect(n(/^Drawn in open sea/)).toBe(4);
    expect(n(/This tile sits outside its true boundary\./)).toBe(187);
  });
});

describe("acceptance row 14", () => {
  it("Sydney Inner City and Alice Springs", () => {
    expect(
      sydney.wonders.list.map((w) => [w.name, w.icon, w.distance]),
    ).toEqual([
      ["Sydney Opera House", "wonder_built", "in this region, 4 km"],
      ["Sydney Harbour Bridge", "wonder_built", "4 km"],
      ["Three Sisters (Blue Mountains)", "wonder", "84 km"],
    ]);
    expect(sydney.wonders.list.map((w) => w.group)).toEqual([
      "built",
      "built",
      "natural",
    ]);
    for (const m of all)
      for (const w of m.wonders.list)
        expect(["natural", "built"]).toContain(w.group);
    expect(sydney.wonders.note).toBe(
      "Straight-line distance from the centre of where the region's people live.",
    );
    expect(model("70201").wonders.list[0]).toMatchObject({
      name: "Kings Canyon",
      distance: "in this region, 214 km",
    });
  });
});

describe("acceptance row 15", () => {
  it("every region's model is plain data with no stray words", () => {
    for (const m of all) {
      // toStrictEqual: a key holding undefined or a function does not survive the round trip.
      expect(JSON.parse(JSON.stringify(m))).toStrictEqual(m);
      const strings: string[] = [];
      const walk = (v: unknown) => {
        if (typeof v === "string") strings.push(v);
        else if (v && typeof v === "object") Object.values(v).forEach(walk);
      };
      walk(m);
      // As whole words: "Cronulla - Miranda - Caringbah" and the wonder id
      // "bunda-cliffs-nullarbor" are the site files' own words, not a stray null.
      for (const s of strings)
        expect(s).not.toMatch(/\b(NaN|undefined|null)\b/);
    }
  });
});

// Session 5.3a, acceptance row 1: a figure line wherever a figure is shown (rulings 2 to 4, 6, 7).
describe("5.3a acceptance row 1", () => {
  const metas = new Map(data.national.metrics.map((m) => [m.id, m]));
  const lineOf = (id: string) => {
    const m = metas.get(id);
    if (!m) throw new Error(`no metric ${id}`);
    return `${m.label}, ${m.period}.`;
  };
  const defs = new Map(
    [...data.badges.badges, ...data.badges.fallbacks].map((b) => [b.id, b]),
  );
  /** The `{id|format}` slots of the sentence the model fills for region `i`, in order. */
  const sentenceIds = (i: number) => {
    const b = regions[i].badge;
    const def = defs.get(b.id);
    if (!def) throw new Error(`no badge ${b.id}`);
    const shown = b.variant && def.variant ? def.variant : def;
    return [...shown.sentence.matchAll(/\{([a-z0-9_]+)\|/g)].map((m) => m[1]);
  };

  it("every yield's note has one figure line, its quantity's label and period", () => {
    const quantities = new Map(
      data.yields.yields.map((y) => [y.id, y.quantity]),
    );
    for (const m of all) {
      expect(m.yields.strip).toHaveLength(6);
      for (const y of m.yields.strip) {
        expect(y.source.figures).toEqual([lineOf(quantities.get(y.id)!)]);
        expect(y.source.figures[0]).toMatch(/, .+\.$/);
      }
    }
    expect(sydney.yields.strip.map((y) => y.source.figures[0])).toEqual([
      "Median weekly household income, August 2021.",
      "Agriculture, forestry and fishing share of local jobs, August 2021.",
      "Mining, manufacturing and utilities share of local jobs, August 2021.",
      "Average rank, out of 100, on three knowledge measures, August 2021.",
      "Median house price divided by median annual employee income, 2023–24.",
      "Declared disasters, September 2017 to June 2026.",
    ]);
  });

  it("every metric row's figures are empty", () => {
    for (const m of all)
      for (const r of rowsOf(m)) expect(r.source.figures).toEqual([]);
  });

  it("every badge's note: the sentence's metrics, then the checks', none twice", () => {
    all.forEach((m, i) => {
      const ids = [
        ...sentenceIds(i),
        ...regions[i].badge.checks.map((c) => c.metric),
      ];
      const unique = ids.filter((id, k) => ids.indexOf(id) === k);
      expect(m.badge.source.figures).toEqual(unique.map(lineOf));
      expect(m.badge.source.figures.length).toBeGreaterThan(0);
      expect(m.badge.source.sources.length).toBeGreaterThan(0);
      expect(new Set(m.badge.source.sources).size).toBe(
        m.badge.source.sources.length,
      );
      expect(m.badge.source.table).toBeNull();
      expect(m.badge.source.counted).toBeNull();
      expect(m.badge.source.link).toBe("Open in Data & Sources");
      expect(m.badge.source.sourceId).toBe(metas.get(unique[0])!.sourceIds[0]);
    });
  });

  it("Sydney Inner City's and Snowy Mountains' badge notes, line for line", () => {
    expect(sydney.badge.source).toEqual(SYDNEY_BADGE_NOTE);
    expect(model("10103").badge.source).toEqual({
      figures: [
        "Estimated resident population, 30 June 2025.",
        "People per square kilometre, 30 June 2025.",
      ],
      sources: [
        "Australian Bureau of Statistics: Regional Population, 2024–25. Terms: CC BY 4.0.",
        "Australian Bureau of Statistics: Statistical Area Level 3 allocation file, 2021. Terms: CC BY 4.0.",
      ],
      table: null,
      counted: null,
      link: "Open in Data & Sources",
      sourceId: "a7-regional-population",
    });
  });

  it("Boomtown names a condition's figure the sentence does not", () => {
    expect(model("11504").badge.source.figures).toEqual([
      "Population growth over five years, June 2020 to June 2025.",
      "Estimated resident population, 30 June 2025.",
    ]);
  });

  it("the source lines of 'On this map' and 'Nearest wonders'", () => {
    expect(sydney.onThisMap.source).toBe(
      "True area: Australian Bureau of Statistics, Statistical Area Level 3 allocation file, 2021.",
    );
    expect(christmas.onThisMap.source).toBe(
      "The distance is OzCiv's own estimate.",
    );
    for (const m of all) {
      expect(m.wonders.source).toBe(
        "The list of wonders is OzCiv's, November 2026, with coordinates from Wikidata. Where people live: Australian Bureau of Statistics, Regional Population, 2024–25.",
      );
    }
  });
});
