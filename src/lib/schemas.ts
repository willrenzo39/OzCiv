// One zod schema per site file (PHASES 4.2a, ruling 1). They run in Vitest on the committed files;
// the site never imports this module, so zod (a devDependency) stays out of the client bundle.
// For the seven files with a JSON Schema in scripts/ozciv/schemas/, every object is strict where the
// JSON Schema has `additionalProperties: false` (all of them). badges and yields have no JSON Schema:
// their schemas cover the fields the site reads and let the rest through.
import { z } from "zod";
import type { SiteFileName } from "./data";

export const METRIC_IDS = [
  "population",
  "population_growth_5y",
  "density",
  "median_age",
  "indigenous_share",
  "employed_residents",
  "local_jobs",
  "jobs_per_employed_resident",
  "industry_share_a",
  "industry_share_b",
  "industry_share_c",
  "industry_share_d",
  "industry_share_e",
  "industry_share_f",
  "industry_share_g",
  "industry_share_h",
  "industry_share_i",
  "industry_share_j",
  "industry_share_k",
  "industry_share_l",
  "industry_share_m",
  "industry_share_n",
  "industry_share_o",
  "industry_share_p",
  "industry_share_q",
  "industry_share_r",
  "industry_share_s",
  "industry_lq_a",
  "industry_lq_b",
  "industry_lq_c",
  "industry_lq_d",
  "industry_lq_e",
  "industry_lq_f",
  "industry_lq_g",
  "industry_lq_h",
  "industry_lq_i",
  "industry_lq_j",
  "industry_lq_k",
  "industry_lq_l",
  "industry_lq_m",
  "industry_lq_n",
  "industry_lq_o",
  "industry_lq_p",
  "industry_lq_q",
  "industry_lq_r",
  "industry_lq_s",
  "visitor_share",
  "median_household_income_weekly",
  "median_employee_income",
  "businesses_per_1000",
  "median_house_price",
  "house_sales",
  "price_to_income",
  "median_rent_weekly",
  "rent_stress_share",
  "unoccupied_dwelling_share",
  "degree_share",
  "stem_share",
  "university_students",
  "solar_installations_per_1000_dwellings",
  "mines",
  "mines_coal",
  "mines_gold",
  "mines_iron_ore",
  "mines_base_metals",
  "mines_mineral_sands",
  "mines_bauxite",
  "mines_battery_minerals",
  "mines_other",
  "power_stations",
  "generation_mw",
  "generation_mw_coal",
  "generation_mw_gas",
  "generation_mw_other_fossil",
  "generation_mw_hydro",
  "generation_mw_wind",
  "generation_mw_solar",
  "generation_mw_biomass",
  "generation_mw_other",
  "renewable_share",
  "cyclones_100km",
  "declared_disasters",
  "declared_flood",
  "declared_storm",
  "declared_bushfire",
  "declared_cyclone",
  "declared_other",
  "black_summer_share",
  "coastal",
  "agricultural_value_2020_21",
  "campuses",
  "research_facilities",
  "wonders",
  "in_capital_city",
  "production_share",
  "science",
  "campuses_and_facilities",
] as const;

/** The two true-or-false metrics; every other metric is a number or null. */
const BOOLEAN_METRICS = new Set<string>(["coastal", "in_capital_city"]);

const int = () => z.number().int();
const nonEmpty = () => z.string().min(1);
const code = () => z.string().regex(/^[0-9]{5}$/);
const httpsUrl = () => z.string().regex(/^https:\/\//);
const sourceId = () => z.string().regex(/^[a-c][0-9]+-[a-z0-9-]+$/);
const ints = (min?: number, max?: number) => {
  let item = int();
  if (min !== undefined) item = item.min(min);
  if (max !== undefined) item = item.max(max);
  return z.array(item);
};

export const hexesSchema = z.strictObject({
  version: z.literal(1),
  widthKm: z.literal(28),
  count: int().min(0),
  q: ints(),
  r: ints(),
  kind: z.array(
    z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  ),
  region: ints(-1),
  landmass: ints(-1),
  pop: ints(0),
  displaced: z.array(z.union([z.literal(0), z.literal(1)])),
  hazard: z.strictObject({
    cyclones: ints(-1),
    blackSummer: ints(-1, 1000),
  }),
});

export const terrainSchema = z.strictObject({
  version: z.literal(1),
  count: int().min(0),
  terrain: ints(-1, 5),
  feature: ints(0, 15),
});

const flagSchema = z.enum([
  "not_published",
  "low_count",
  "estimate",
  "aggregated_from_sa2",
  "not_applicable",
]);

const metricsSchema = z.strictObject(
  Object.fromEntries(
    METRIC_IDS.map((id) => [
      id,
      BOOLEAN_METRICS.has(id) ? z.boolean().nullable() : z.number().nullable(),
    ]),
  ) as Record<
    (typeof METRIC_IDS)[number],
    z.ZodNullable<z.ZodNumber> | z.ZodNullable<z.ZodBoolean>
  >,
);

const flagsSchema = z.strictObject(
  Object.fromEntries(
    METRIC_IDS.map((id) => [id, flagSchema.optional()]),
  ) as Record<(typeof METRIC_IDS)[number], z.ZodOptional<typeof flagSchema>>,
);

const yieldValue = () => int().min(1).max(10).nullable();

const regionSchema = z.strictObject({
  code: code(),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  name: nonEmpty(),
  aka: z.array(nonEmpty()).max(3),
  state: z.enum(["NSW", "VIC", "QLD", "SA", "WA", "TAS", "NT", "ACT", "OT"]),
  capitalCity: nonEmpty().nullable(),
  inset: z.boolean(),
  seatHex: int().min(0),
  hexCount: int().min(1),
  areaKm2: z.number().gt(0),
  metrics: metricsSchema,
  flags: flagsSchema,
  yields: z.strictObject({
    gold: yieldValue(),
    food: yieldValue(),
    production: yieldValue(),
    science: yieldValue(),
    housing: yieldValue(),
    hazard: yieldValue(),
  }),
  badge: z.strictObject({
    id: nonEmpty(),
    variant: nonEmpty().nullable(),
    margin: z.number().min(0).nullable(),
    checks: z.array(
      z.strictObject({
        metric: nonEmpty(),
        op: z.enum([">=", "<=", "<", "is"]),
        threshold: z.union([z.number(), z.boolean()]),
        value: z.union([z.number(), z.boolean()]).nullable(),
        pass: z.boolean(),
      }),
    ),
    runnerUp: nonEmpty().nullable(),
  }),
  traits: z.array(nonEmpty()).max(3),
  topIndustries: z
    .array(
      z.strictObject({
        division: z.string().regex(/^[a-s]$/),
        share: z.number().min(0).max(1),
        lq: z.number().min(0),
      }),
    )
    .max(3),
  wonders: z.array(z.strictObject({ id: nonEmpty(), km: int().min(0) })).max(3),
});

export const regionsSchema = z.strictObject({
  version: z.literal(1),
  count: int().min(0),
  regions: z.array(regionSchema),
});

export const mapSchema = z.strictObject({
  version: z.literal(1),
  hexAreaKm2: z.number().gt(0),
  landmasses: z.array(z.string()),
  cities: z.array(
    z.strictObject({
      id: z.string().regex(/^[a-z]+(-[a-z]+)*$/),
      name: nonEmpty(),
      shortName: nonEmpty(),
      regions: z.array(code()),
      hexes: int().min(0),
      trueAreaHexes: z.number().min(0),
      factor: z.number().min(0),
      enlarged: z.boolean(),
      population: int().min(0),
    }),
  ),
  insets: z.array(
    z.strictObject({
      region: code(),
      hex: int().min(0),
      shortName: nonEmpty(),
      truly: nonEmpty(),
    }),
  ),
});

export const pointsSchema = z.strictObject({
  version: z.literal(1),
  count: int().min(0),
  points: z.array(
    z.strictObject({
      id: nonEmpty(),
      kind: z.enum([
        "mine",
        "power_station",
        "campus",
        "research_facility",
        "wonder",
      ]),
      name: nonEmpty(),
      hex: int().min(0),
      region: code(),
      group: nonEmpty().optional(),
      mw: z.number().nullable().optional(),
      sourceUrl: httpsUrl().optional(),
    }),
  ),
});

const DIVISIONS = "abcdefghijklmnopqrs".split("");

export const nationalSchema = z.strictObject({
  version: z.literal(1),
  regions: int().min(0),
  divisions: z.strictObject(
    Object.fromEntries(DIVISIONS.map((d) => [d, nonEmpty()])) as Record<
      string,
      z.ZodString
    >,
  ),
  metrics: z.array(
    z.strictObject({
      id: z.enum(METRIC_IDS),
      label: nonEmpty(),
      unit: z.enum([
        "count",
        "dollars",
        "dollars_per_week",
        "dollars_per_year",
        "jobs",
        "megawatts",
        "people",
        "per_1000_dwellings",
        "per_1000_people",
        "per_km2",
        "rank",
        "ratio",
        "share",
        "years",
        "yes_no",
      ]),
      sourceIds: z.array(sourceId()).min(1),
      table: z.string(),
      period: nonEmpty(),
      counted: z.enum(["residence", "workplace", ""]),
      published: int().min(0),
      min: z.number().nullable(),
      median: z.number().nullable(),
      max: z.number().nullable(),
      deciles: z.array(z.number()).length(9).nullable(),
      trueCount: int().min(0).optional(),
    }),
  ),
});

const sourceCommon = {
  id: sourceId(),
  title: nonEmpty(),
  publisher: nonEmpty(),
  licence: nonEmpty(),
  period: nonEmpty(),
  retrieved: z.string().regex(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/),
  url: httpsUrl(),
  credit: nonEmpty(),
  notes: z.array(nonEmpty()),
};

const sourceFileSchema = z.strictObject({
  name: nonEmpty(),
  url: httpsUrl(),
  bytes: int().min(0),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
});

// The JSON Schema's if/then/else on `kind`: a curated list has `rows`, method "curated" and no files;
// a dataset has no `rows` and method "script" or "manual".
export const sourcesSchema = z.strictObject({
  version: z.literal(1),
  sources: z.array(
    z.discriminatedUnion("kind", [
      z.strictObject({
        ...sourceCommon,
        kind: z.literal("curated"),
        method: z.literal("curated"),
        files: z.array(sourceFileSchema).max(0),
        rows: int().min(0),
      }),
      z.strictObject({
        ...sourceCommon,
        kind: z.literal("dataset"),
        method: z.enum(["script", "manual"]),
        files: z.array(sourceFileSchema),
      }),
    ]),
  ),
});

const colour = () => z.string().regex(/^#[0-9a-f]{6}$/i);
const badgeDef = {
  id: z.string().regex(/^[a-z_]+$/),
  name: nonEmpty(),
  icon: z.string().regex(/^[a-z_]+$/),
  colour: colour(),
};

export const badgesSchema = z.looseObject({
  version: z.literal(1),
  badges: z.array(
    z.looseObject({
      ...badgeDef,
      variant: z
        .looseObject({
          id: z.string().regex(/^[a-z_]+$/),
          name: nonEmpty(),
          icon: nonEmpty(),
        })
        .optional(),
    }),
  ),
  fallbacks: z.array(z.looseObject(badgeDef)),
});

export const yieldsSchema = z.looseObject({
  version: z.literal(1),
  yields: z.array(
    z.looseObject({
      id: z.enum([
        "gold",
        "food",
        "production",
        "science",
        "housing",
        "hazard",
      ]),
      name: nonEmpty(),
      quantity: nonEmpty(),
      label: nonEmpty(),
      format: z.enum(["dollars", "pct", "rank", "times", "count"]),
      ten_means_most_pressure: z.boolean(),
    }),
  ),
});

export const SITE_FILE_SCHEMAS: Record<SiteFileName, z.ZodType> = {
  hexes: hexesSchema,
  terrain: terrainSchema,
  regions: regionsSchema,
  map: mapSchema,
  points: pointsSchema,
  national: nationalSchema,
  sources: sourcesSchema,
  badges: badgesSchema,
  yields: yieldsSchema,
};
