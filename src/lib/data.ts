// The nine site files: their types (PLAN §7) and the loader with its checks (PHASES 4.2, shared ruling 2).
// The loader is the only place in src/lib/ that fetches. The full zod schemas are in schemas.ts and run in tests.
// From 6.1d the page loads in two stages (rulings 3 and 4): the first file and six site files, then the rest.

export const SITE_FILES = [
  "hexes",
  "terrain",
  "regions",
  "map",
  "points",
  "national",
  "sources",
  "badges",
  "yields",
] as const;
export type SiteFileName = (typeof SITE_FILES)[number];

/** Hex `kind` values (PLAN §7). */
export const KIND_LAND = 0;
export const KIND_COAST_RING = 1;
export const KIND_SEA_WONDER = 2;
export const KIND_INSET = 3;

/** Terrain `feature` bits (PLAN §7). */
export const FEATURE_FOREST = 1;
export const FEATURE_HILLS = 2;
export const FEATURE_MOUNTAINS = 4;
export const FEATURE_SALT_LAKE = 8;

export type HexFile = {
  version: 1;
  widthKm: number;
  count: number;
  q: number[];
  r: number[];
  /** Region index (position among the 340 regions sorted by code); −1 for coast-ring cells and sea wonders. */
  region: number[];
  /** 0 land, 1 coast ring, 2 sea wonder, 3 inset hex. */
  kind: number[];
  /** Index into map.v1.json's landmasses; −1 where kind is not 0. */
  landmass: number[];
  pop: number[];
  displaced: number[];
  /** blackSummer in thousandths, 0 to 1000; both −1 where kind is 1 or 2. */
  hazard: { cyclones: number[]; blackSummer: number[] };
};

export type TerrainFile = {
  version: 1;
  count: number;
  /** 0 desert, 1 grassland, 2 tropical, 3 subtropical, 4 temperate, 5 alpine; −1 where kind is 1 or 2. */
  terrain: number[];
  /** Sum of FEATURE_* bits. */
  feature: number[];
};

export type StateCode =
  "NSW" | "VIC" | "QLD" | "SA" | "WA" | "TAS" | "NT" | "ACT" | "OT";
export type YieldId =
  "gold" | "food" | "production" | "science" | "housing" | "hazard";
export type MetricFlag =
  | "not_published"
  | "low_count"
  | "estimate"
  | "aggregated_from_sa2"
  | "not_applicable";

export type BadgeCheck = {
  metric: string;
  op: ">=" | "<=" | "<" | "is";
  threshold: number | boolean;
  value: number | boolean | null;
  pass: boolean;
};

export type BadgeResult = {
  id: string;
  variant: string | null;
  margin: number | null;
  checks: BadgeCheck[];
  runnerUp: string | null;
};

export type Region = {
  /** SA3 code, five characters, always a string. */
  code: string;
  slug: string;
  name: string;
  aka: string[];
  state: StateCode;
  capitalCity: string | null;
  inset: boolean;
  seatHex: number;
  hexCount: number;
  areaKm2: number;
  metrics: Record<string, number | boolean | null>;
  flags: Partial<Record<string, MetricFlag>>;
  yields: Record<YieldId, number | null>;
  badge: BadgeResult;
  traits: string[];
  topIndustries: { division: string; share: number; lq: number }[];
  wonders: { id: string; km: number }[];
};

export type RegionsFile = { version: 1; count: number; regions: Region[] };

export type City = {
  id: string;
  name: string;
  shortName: string;
  regions: string[];
  hexes: number;
  trueAreaHexes: number;
  factor: number;
  enlarged: boolean;
  population: number;
};

export type Inset = {
  region: string;
  hex: number;
  shortName: string;
  truly: string;
};

export type MapFile = {
  version: 1;
  hexAreaKm2: number;
  landmasses: string[];
  cities: City[];
  insets: Inset[];
};

export type PointKind =
  "mine" | "power_station" | "campus" | "research_facility" | "wonder";

export type Point = {
  id: string;
  kind: PointKind;
  name: string;
  hex: number;
  region: string;
  group?: string;
  mw?: number | null;
  sourceUrl?: string;
};

export type PointsFile = { version: 1; count: number; points: Point[] };

export type MetricMeta = {
  id: string;
  label: string;
  unit: string;
  sourceIds: string[];
  table: string;
  period: string;
  counted: "residence" | "workplace" | "";
  published: number;
  min: number | null;
  median: number | null;
  max: number | null;
  deciles: number[] | null;
  trueCount?: number;
};

export type NationalFile = {
  version: 1;
  regions: number;
  divisions: Record<string, string>;
  metrics: MetricMeta[];
};

export type SourceFile = {
  name: string;
  url: string;
  bytes: number;
  sha256: string;
};

export type Source = {
  id: string;
  kind: "dataset" | "curated";
  title: string;
  publisher: string;
  licence: string;
  period: string;
  retrieved: string;
  method: "script" | "manual" | "curated";
  url: string;
  credit: string;
  notes: string[];
  files: SourceFile[];
  rows?: number;
};

export type SourcesFile = { version: 1; sources: Source[] };

export type BadgeDef = {
  id: string;
  name: string;
  icon: string;
  colour: string;
  /** With `{metric|format}` placeholders, filled by sentence.ts. */
  sentence: string;
  variant?: { id: string; name: string; icon: string; sentence: string };
};

export type TraitDef = { id: string; name: string };

/** badges.v1.json: a byte copy of the frozen config. Only the fields the site reads are typed. */
export type BadgesFile = {
  version: 1;
  badges: BadgeDef[];
  fallbacks: BadgeDef[];
  traits: TraitDef[];
};

export type YieldFormat = "dollars" | "pct" | "rank" | "times" | "count";

export type YieldDef = {
  id: YieldId;
  name: string;
  quantity: string;
  label: string;
  format: YieldFormat;
  ten_means_most_pressure: boolean;
};

/** yields.v1.json: a byte copy of the frozen config. Only the fields the site reads are typed. */
export type YieldsFile = { version: 1; yields: YieldDef[] };

export type SiteData = {
  hexes: HexFile;
  terrain: TerrainFile;
  regions: RegionsFile;
  map: MapFile;
  points: PointsFile;
  national: NationalFile;
  sources: SourcesFile;
  badges: BadgesFile;
  yields: YieldsFile;
};

/**
 * A region as the first file holds it (6.1d, ruling 3): without `flags`, `aka`, `topIndustries` and
 * `wonders`, and with `population` alone of its metrics. A full Region is one too.
 */
export type FirstRegion = Omit<
  Region,
  "flags" | "aka" | "topIndustries" | "wonders" | "metrics"
> & { metrics: { population?: number | boolean | null } };

/** first.v1.json, built from regions.v1.json by the site's own build (6.1d, ruling 3). */
export type FirstFile = { version: 1; count: number; regions: FirstRegion[] };

/**
 * The first stage (6.1d, ruling 4): the first file, under `regions`, and six site files. What the map's
 * first frame and the pill read (ruling 9); all nine site files are a first stage too.
 */
export type FirstStage = Pick<
  SiteData,
  "hexes" | "terrain" | "map" | "points" | "badges" | "yields"
> & { regions: FirstFile };

/** The first file's content: each region copied without four fields, and with `population` alone. */
export function firstFile(regions: RegionsFile): FirstFile {
  return {
    version: 1,
    count: regions.count,
    regions: regions.regions.map((region) => {
      const { flags, aka, topIndustries, wonders, metrics, ...rest } = region;
      void flags;
      void aka;
      void topIndustries;
      void wonders;
      return { ...rest, metrics: { population: metrics.population } };
    }),
  };
}

/** A site file that could not be loaded. The message names the file. */
export class DataError extends Error {
  constructor(
    readonly file: string,
    detail: string,
  ) {
    super(`${file}: ${detail}`);
    this.name = "DataError";
  }
}

const fileName = (name: SiteFileName | "first") => `${name}.v1.json`;

const HEX_ARRAYS = [
  "q",
  "r",
  "region",
  "kind",
  "landmass",
  "pop",
  "displaced",
  "hazard.cyclones",
  "hazard.blackSummer",
];
const TERRAIN_ARRAYS = ["terrain", "feature"];

function asObject(
  name: SiteFileName | "first",
  value: unknown,
): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new DataError(fileName(name), "is not a JSON object");
  }
  return value as Record<string, unknown>;
}

function checkPerHex(
  name: SiteFileName,
  file: Record<string, unknown>,
  paths: string[],
  count: number,
) {
  for (const path of paths) {
    let value: unknown = file;
    for (const key of path.split(".")) {
      value =
        typeof value === "object" && value !== null
          ? (value as Record<string, unknown>)[key]
          : undefined;
    }
    if (!Array.isArray(value))
      throw new DataError(fileName(name), `${path} is not an array`);
    if (value.length !== count) {
      throw new DataError(
        fileName(name),
        `${path} has ${value.length} entries, not ${count}`,
      );
    }
  }
}

/**
 * The loader's checks: each file is an object with `version` 1, and every per-hex array of
 * hexes.v1.json and terrain.v1.json has hexes.v1.json's `count` entries. Throws a DataError naming
 * the first file that fails. It does not run the full schemas (those run in Vitest).
 */
export function checkSiteData(raw: Record<SiteFileName, unknown>): SiteData {
  const files = {} as Record<SiteFileName, Record<string, unknown>>;
  for (const name of SITE_FILES) files[name] = checkVersion(name, raw[name]);
  checkHexArrays(files.hexes, files.terrain);
  return files as unknown as SiteData;
}

/** A file is an object with `version` 1. `name` is a site file's, or "first" for the first file. */
function checkVersion(
  name: SiteFileName | "first",
  value: unknown,
): Record<string, unknown> {
  const file = asObject(name, value);
  if (file.version !== 1) {
    throw new DataError(
      fileName(name),
      `version is ${JSON.stringify(file.version)}, not 1`,
    );
  }
  return file;
}

/** Every per-hex array of hexes.v1.json and terrain.v1.json has hexes.v1.json's `count` entries. */
function checkHexArrays(
  hexes: Record<string, unknown>,
  terrain: Record<string, unknown>,
) {
  const count = hexes.count;
  if (typeof count !== "number" || !Number.isInteger(count) || count < 0) {
    throw new DataError(fileName("hexes"), "count is not a whole number");
  }
  checkPerHex("hexes", hexes, HEX_ARRAYS, count);
  if (terrain.count !== count) {
    throw new DataError(
      fileName("terrain"),
      `count is ${String(terrain.count)}, not ${count} as in hexes.v1.json`,
    );
  }
  checkPerHex("terrain", terrain, TERRAIN_ARRAYS, count);
}

type FetchLike = (url: string) => Promise<Response>;

/** Fetches one file from `base` and checks that it is an object with `version` 1. */
async function fetchFile(
  name: SiteFileName | "first",
  fetchFn: FetchLike,
  base: string,
): Promise<Record<string, unknown>> {
  let response: Response;
  try {
    response = await fetchFn(`${base}${fileName(name)}`);
  } catch {
    throw new DataError(fileName(name), "could not be fetched");
  }
  if (!response.ok)
    throw new DataError(fileName(name), `HTTP ${response.status}`);
  let value: unknown;
  try {
    value = await response.json();
  } catch {
    throw new DataError(fileName(name), "is not valid JSON");
  }
  return checkVersion(name, value);
}

/** The first stage's six site files (6.1d, ruling 4). */
const FIRST_SITE_FILES = [
  "hexes",
  "terrain",
  "map",
  "points",
  "badges",
  "yields",
] as const;

/** The first stage's seven files by name (6.1d, ruling 4): the early script asks for them (6.3a-2). */
export const FIRST_STAGE = ["first", ...FIRST_SITE_FILES] as const;

/** The name on `window` of the early requests' record (6.3a-2, ruling 1). */
export const EARLY_KEY = "__ozcivEarly";

/** The early requests the page's inline script started, by address; each is taken up once. */
export type EarlyRequests = Record<string, Promise<Response>>;

/**
 * The text of a map page's inline script (6.3a-2, ruling 1): for each first-stage file, in
 * FIRST_STAGE's order, `fetch` on its address, the promise kept on `window[EARLY_KEY]` by address
 * with a handler attached, so that a failure is not reported as unhandled (the first stage reports
 * it when it takes the promise up). Built from the constants alone; `<` is escaped regardless.
 */
export function earlyScript(): string {
  const addresses = JSON.stringify(
    FIRST_STAGE.map((name) => `/data/${fileName(name)}`),
  ).replace(/</g, "\\u003c");
  return (
    `(function(){var e=window[${JSON.stringify(EARLY_KEY)}]={};` +
    `${addresses}.forEach(function(u){var p=fetch(u);p.catch(function(){});e[u]=p})})()`
  );
}

/**
 * How the first stage gets a file (6.3a-2, ruling 2): the early request for that address if one is
 * waiting, which is then removed so it is used once; else `fetchFn`.
 */
export function takeEarly(
  url: string,
  early: EarlyRequests | undefined,
  fetchFn: FetchLike,
): Promise<Response> {
  const waiting = early?.[url];
  if (!waiting) return fetchFn(url);
  delete early[url];
  return waiting;
}

/** The page's record of early requests, if its inline script ran. */
function pageEarly(): EarlyRequests | undefined {
  return typeof window === "undefined"
    ? undefined
    : (window as unknown as Record<string, EarlyRequests | undefined>)[
        EARLY_KEY
      ];
}

/** The rest's three site files (6.1d, ruling 4). */
const REST_FILES = ["regions", "national", "sources"] as const;

/**
 * The first stage (6.1d, ruling 4): fetches the first file and six site files from `/data/`, each
 * checked as it arrives, taking up the page's early requests where they wait (6.3a-2, ruling 2).
 * Rejects with a DataError naming the file that failed.
 */
export async function loadFirstStage(
  fetchFn: FetchLike = (url) => takeEarly(url, pageEarly(), (u) => fetch(u)),
  base = "/data/",
): Promise<FirstStage> {
  const [first, ...six] = await Promise.all([
    fetchFile("first", fetchFn, base),
    ...FIRST_SITE_FILES.map((name) => fetchFile(name, fetchFn, base)),
  ]);
  const files = Object.fromEntries(
    FIRST_SITE_FILES.map((name, i) => [name, six[i]]),
  ) as Record<(typeof FIRST_SITE_FILES)[number], Record<string, unknown>>;
  checkHexArrays(files.hexes, files.terrain);
  return { ...files, regions: first } as unknown as FirstStage;
}

/**
 * The rest (6.1d, ruling 4): fetches regions, national and sources from `/data/`, each checked as it
 * arrives, and resolves with all nine site files, the first stage's six as they are. Rejects with a
 * DataError naming the file that failed.
 */
export async function loadRest(
  first: FirstStage,
  fetchFn: FetchLike = (url) => fetch(url),
  base = "/data/",
): Promise<SiteData> {
  const [regions, national, sources] = await Promise.all(
    REST_FILES.map((name) => fetchFile(name, fetchFn, base)),
  );
  return {
    hexes: first.hexes,
    terrain: first.terrain,
    map: first.map,
    points: first.points,
    badges: first.badges,
    yields: first.yields,
    regions: regions as unknown as RegionsFile,
    national: national as unknown as NationalFile,
    sources: sources as unknown as SourcesFile,
  };
}
