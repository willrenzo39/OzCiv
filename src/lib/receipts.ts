// The Receipts drawer's two models (PHASES 5.2a, rulings 3 and 4): the sources, and "Where the map
// bends the truth". Pure, from the site files; plain data the drawer renders and nothing more. Every
// fixed word is Fable's, letter for letter; numbers marked "from the data" in ruling 4 are worked
// out here, never typed. Loaded with the drawer, on first use (ruling 1).
import type { SiteData, Source } from "./data";
import { formatAs, roundHalfUp } from "./format";
import { isFew } from "./panel";
import { REPO_URL } from "./site";

export type SourceFileLine = {
  name: string;
  url: string;
  /** The size with thousands separators and its unit: "20,000,485 bytes" (ruling 10). */
  bytes: string;
  sha256: string;
};

export type SourceEntry = {
  id: string;
  title: string;
  url: string;
  /** `publisher`, `period` and `licence`, joined by " · ". */
  line: string;
  /** How and when it was read: "Fetched by script on 28 November 2026." */
  method: string;
  /** How much of the map it is behind, counted from national.v1.json. */
  covers: string;
  notes: string[];
  /** "Credit: " and the source's credit, whole. */
  credit: string;
  /** A dataset's files: "Files and checksums (N)" and each file; null for a curated list. */
  files: { label: string; list: SourceFileLine[] } | null;
  /** A curated list's "44 rows in the list.", else null. */
  rows: string | null;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2026-11-28" as "28 November 2026". */
function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const whole = (n: number) => formatAs(n, "whole");

function methodLine(source: Source): string {
  const on = longDate(source.retrieved);
  switch (source.method) {
    case "script":
      return `Fetched by script on ${on}.`;
    case "manual":
      return `Downloaded by hand on ${on}.`;
    case "curated":
      return `Compiled by OzCiv; last read on ${on}.`;
  }
}

function coversLine(data: SiteData, id: string): string {
  const metrics = data.national.metrics.filter((m) => m.sourceIds.includes(id));
  const n = metrics.length;
  if (n === 0) return "Behind the terrain drawn on the map.";
  const all = data.regions.regions.length;
  const least = Math.min(...metrics.map((m) => m.published));
  if (n === 1)
    return least === all
      ? `Behind 1 of the map's figures, with a value for all ${all} regions.`
      : `Behind 1 of the map's figures, with a value for ${least} of ${all} regions.`;
  return least === all
    ? `Behind ${n} of the map's figures, each with a value for all ${all} regions.`
    : `Behind ${n} of the map's figures. The least complete has a value for ${least} of ${all} regions.`;
}

/** Ruling 3: one entry for each source, in the file's order. */
export function sourcesModel(data: SiteData): SourceEntry[] {
  return data.sources.sources.map((s) => ({
    id: s.id,
    title: s.title,
    url: s.url,
    line: [s.publisher, s.period, s.licence].join(" · "),
    method: methodLine(s),
    covers: coversLine(data, s.id),
    notes: s.notes,
    credit: `Credit: ${s.credit}`,
    files:
      s.kind === "dataset"
        ? {
            label: `Files and checksums (${s.files.length})`,
            list: s.files.map((f) => ({
              name: f.name,
              url: f.url,
              bytes: `${whole(f.bytes)} bytes`,
              sha256: f.sha256,
            })),
          }
        : null,
    rows:
      s.kind === "curated" ? `${whole(s.rows ?? 0)} rows in the list.` : null,
  }));
}

export type BendsCity = {
  /** The city's `shortName`. */
  name: string;
  /** Its number of regions. */
  regions: string;
  /** "×2.6", from `factor` to one decimal. */
  drawnAt: string;
  /** `trueAreaHexes` to one decimal: "18.2". */
  trueArea: string;
  /** `hexes`, whole: "47". */
  drawn: string;
  /** Each bar's width as a share of the full width: the largest `hexes` of the eleven is 1. */
  trueShare: number;
  drawnShare: number;
};

export type BendsModel = {
  heading: string;
  paragraph: string;
  columns: [string, string, string, string];
  cities: BendsCity[];
  key: [string, string];
  sentences: string[];
  notAbout: {
    heading: string;
    census: string;
    /** 6.3a-1, ruling 5: the regions of under 100 people, or null where there is none. */
    few: string | null;
    pointer: string;
    audit: { text: string; url: string };
  };
};

const WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
];

const plural = (n: number, one: string, many: string) =>
  `${whole(n)} ${n === 1 ? one : many}`;

function regionByCode(data: SiteData, code: string) {
  const region = data.regions.regions.find((r) => r.code === code);
  if (!region) throw new Error(`regions.v1.json has no region ${code}`);
  return region;
}

/**
 * 6.3a-1, ruling 5: the regions of under 100 people, least first, each with its count; one
 * sentence for one region, another for more; null for none.
 */
function fewLine(data: SiteData): string | null {
  const few = data.regions.regions
    .filter(isFew)
    .map((r, order) => ({ r, order, people: r.metrics.population as number }))
    .sort((a, b) => a.people - b.people || a.order - b.order)
    .map(
      ({ r, people }) => `${r.name} (${plural(people, "person", "people")})`,
    );
  if (few.length === 0) return null;
  if (few.length === 1)
    return `${few[0]} has fewer than 100 residents. Its figures are the publishers' own, and describe a handful of people.`;
  const names = `${few.slice(0, -1).join(", ")} and ${few[few.length - 1]}`;
  return `${names} each have fewer than 100 residents. Their figures are the publishers' own, and describe a handful of people.`;
}

/** Ruling 4: the second tab. */
export function bendsModel(data: SiteData): BendsModel {
  const { map, hexes } = data;
  const enlarged = map.cities.filter((c) => c.enlarged);
  const full = Math.max(...enlarged.map((c) => c.hexes));
  const cities = enlarged.map((c) => ({
    name: c.shortName,
    regions: whole(c.regions.length),
    drawnAt: `×${formatAs(c.factor, "one")}`,
    trueArea: formatAs(c.trueAreaHexes, "one"),
    drawn: whole(c.hexes),
    trueShare: c.trueAreaHexes / full,
    drawnShare: c.hexes / full,
  }));

  // 1: the city that is not enlarged.
  const atSize = map.cities.find((c) => !c.enlarged);
  if (!atSize) throw new Error("map.v1.json has no city at true size");
  // 2: the regions with a hex outside their true boundary.
  const outside = new Set<number>();
  for (let i = 0; i < hexes.count; i++)
    if (hexes.displaced[i] && hexes.region[i] >= 0)
      outside.add(hexes.region[i]);
  const all = data.regions.regions.length;
  // 3: Ipswich Hinterland's true area in hexes, and its hexes drawn.
  const ipswich = regionByCode(data, "31002");
  // 4: Jervis Bay's factor.
  const jervis = regionByCode(data, "90103");
  const jervisFactor = (jervis.hexCount * map.hexAreaKm2) / jervis.areaKm2;
  const insets = map.insets.length;

  const census = data.sources.sources.find((s) => s.id === "a4-census-gcp")
    ?.notes[3];
  if (!census) throw new Error("a4-census-gcp has no fourth note");

  return {
    heading: "Where the map bends the truth",
    paragraph:
      "Every region gets a tile, even when it is smaller than one 28 km hex. So eleven cities are drawn larger than life, and the country just outside them is drawn smaller. Statistics are always counted on true boundaries. Only the drawing bends.",
    columns: ["City", "Regions", "Drawn at", "True area against drawn area"],
    cities,
    key: ["true area, in hexes", "hexes drawn"],
    sentences: [
      `${atSize.shortName} is drawn at about its true size (${formatAs(atSize.factor, "one")}×): ${plural(atSize.regions.length, "region", "regions")} on ${plural(atSize.hexes, "hex", "hexes")}.`,
      `A tile can sit outside its true boundary: ${whole(outside.size)} of the ${whole(all)} regions do, and each says so in its panel.`,
      `Regions beside an enlarged city are drawn smaller than life. ${ipswich.name} is ${plural(roundHalfUp(ipswich.areaKm2 / map.hexAreaKm2, 0), "hex", "hexes")} of land and ${plural(ipswich.hexCount, "hex", "hexes")} on the map.`,
      `A hex is the smallest thing the map can draw. ${jervis.name} is drawn at ${whole(jervisFactor)} times its true area.`,
      "Nine islands of 200 km² or more are too small for a hex and are not drawn. Their people still count in their regions.",
      `${WORDS[insets] ?? whole(insets)} far-offshore regions sit in open sea near the mainland, each inside a dashed ring. They are not in their true positions.`,
      // 6.3a-1, ruling 6.
      "A marker is drawn on the hex of its own region nearest the place's true position. In a city drawn larger than life, that can be some way from where the place stands.",
      "A hex drawn outside its region's true boundary shows that region's terrain, cyclones and fire, not those of the ground it is drawn on.",
      "On the Population layer, each hex's colour is OzCiv's estimate: the region's people shared among its hexes by the ABS's one-kilometre population grid.",
    ],
    notAbout: {
      heading: "Not about the drawing",
      census,
      few: fewLine(data),
      pointer:
        "Every other gap and rule is listed with its source, under Sources.",
      audit: {
        text: "The full audit log is in the project's repository.",
        url: `${REPO_URL}/blob/main/docs/DATA_AUDIT.md`,
      },
    },
  };
}
