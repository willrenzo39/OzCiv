// The inspect panel's model (PHASES 5.1a; §7, shared ruling 2): everything the panel shows for one
// region, as plain data — strings, numbers, booleans and null, no functions, no site file. The
// panel's components render this and work nothing out. Every fixed word is Fable's, letter for letter.
import type {
  BadgeDef,
  MetricMeta,
  Region,
  SiteData,
  StateCode,
  YieldId,
} from "./data";
import { formatAs, formatValue, type PanelFormat } from "./format";
import type { IconName } from "./icons";
import {
  checkLine,
  closingLine,
  fillSentence,
  INDIGENOUS_NOTE,
  onThisMapSentences,
  sentenceMetricIds,
  type CheckLine,
} from "./sentence";
import { standing } from "./standing";

/** A row's or a yield's sources (ruling 5). 5.2a makes `link` a link that opens `sourceId`. */
export type SourceNote = {
  /**
   * 5.3a, ruling 2: "Label, period.", one per figure the note is for, shown first and in bold. Empty
   * for a metric row, whose period is beside its name.
   */
  figures: string[];
  /** "Publisher: Title. Terms: Licence.", one per source. */
  sources: string[];
  /** "Table or measure: G02.", or null. */
  table: string | null;
  /** "Counted where people live." or "Counted where the jobs are.", or null. */
  counted: string | null;
  link: string;
  /** The id of the first source. */
  sourceId: string;
};

export type PanelRow = {
  /** The metric's id; "top_industries" for the text row. */
  id: string;
  /** `metric` has a standing; `plain` (the Indigenous share) and `text` (top industries) have none. */
  kind: "metric" | "plain" | "text";
  name: string;
  period: string;
  /** The value in the row's format, "no data" or "not applicable". */
  value: string;
  /** Whether the value is missing: `value` is then "no data" or "not applicable". */
  missing: boolean;
  /** "estimate" or "summed from smaller areas", or null. */
  chip: string | null;
  /** Why the value is missing, or null. */
  reason: string | null;
  standing: string | null;
  /** "median region " and the median in the row's format, or null (6.3a-1, ruling 1). */
  median: string | null;
  /** On the percentile track, 0 to 100, or null. */
  position: number | null;
  /** The parts above zero, largest first, joined by " · ", or null. */
  parts: string | null;
  /**
   * The sentence after `declared_disasters`'s parts; on `generation_mw`, how many power stations
   * have no recorded capacity (6.3a-1, ruling 7); or null.
   */
  partsNote: string | null;
  /** The Indigenous share's Census line, or null. */
  line: string | null;
  source: SourceNote;
};

export type PanelGroup = { name: string; rows: PanelRow[] };

export type PanelYield = {
  id: YieldId;
  icon: IconName;
  name: string;
  /** "1" to "10", or an en dash where there is none. */
  number: string;
  value: string;
  caption: string;
  source: SourceNote;
};

export type PanelWonder = {
  id: string;
  name: string;
  /** The point's `group`: "natural" or "built". */
  group: string;
  icon: "wonder" | "wonder_built";
  distance: string;
};

export type PanelModel = {
  code: string;
  head: { where: string; name: string; aka: string | null };
  /** `source`: the badge's note (5.3a, ruling 4). */
  badge: { name: string; icon: string; sentence: string; source: SourceNote };
  why: { checks: CheckLine[]; closing: string; note: string };
  traits: string[];
  /** 6.3a-1, ruling 4: the line above the yields for a region of under 100 people, else null. */
  few: string | null;
  yields: { strip: PanelYield[]; note: string };
  groups: PanelGroup[];
  /** `source`: the last line of small print, naming the true area's source (5.3a, ruling 6). */
  onThisMap: { sentences: string[]; link: string; source: string };
  /** `source`: whose the list, the coordinates and the people are (5.3a, ruling 7). */
  wonders: { list: PanelWonder[]; note: string; source: string };
};

type RowSpec =
  | { id: string; format: PanelFormat; parts?: string[] | string }
  | { id: "indigenous_share"; format: "pct1"; plain: true }
  | { id: "top_industries" };

/** The seven groups and their rows (ruling 4). A string `parts` is the prefix of the part ids. */
const GROUPS: { name: string; rows: RowSpec[] }[] = [
  {
    name: "People",
    rows: [
      { id: "population", format: "whole" },
      { id: "population_growth_5y", format: "signed_pct1" },
      { id: "density", format: "density" },
      { id: "median_age", format: "whole" },
      { id: "indigenous_share", format: "pct1", plain: true },
    ],
  },
  {
    name: "Money",
    rows: [
      { id: "median_household_income_weekly", format: "dollars" },
      { id: "median_employee_income", format: "dollars" },
      { id: "businesses_per_1000", format: "one" },
    ],
  },
  {
    name: "Housing",
    rows: [
      { id: "median_house_price", format: "dollars" },
      { id: "house_sales", format: "whole" },
      { id: "price_to_income", format: "times" },
      { id: "median_rent_weekly", format: "dollars" },
      { id: "rent_stress_share", format: "pct1" },
    ],
  },
  {
    name: "Work",
    rows: [
      { id: "employed_residents", format: "whole" },
      { id: "local_jobs", format: "whole" },
      { id: "jobs_per_employed_resident", format: "two" },
      { id: "top_industries" },
    ],
  },
  {
    name: "Knowledge",
    rows: [
      { id: "degree_share", format: "pct1" },
      { id: "stem_share", format: "pct1" },
      { id: "university_students", format: "whole" },
      {
        id: "campuses_and_facilities",
        format: "whole",
        parts: ["campuses", "research_facilities"],
      },
    ],
  },
  {
    name: "Resources",
    rows: [
      { id: "agricultural_value_2020_21", format: "money" },
      { id: "mines", format: "whole", parts: "mines_" },
      { id: "generation_mw", format: "megawatts", parts: "generation_mw_" },
      { id: "renewable_share", format: "pct1" },
      { id: "solar_installations_per_1000_dwellings", format: "one" },
    ],
  },
  {
    name: "Hazards",
    rows: [
      { id: "declared_disasters", format: "whole", parts: "declared_" },
      { id: "cyclones_100km", format: "whole" },
      { id: "black_summer_share", format: "pct1" },
    ],
  },
];

const STATES: Record<StateCode, string> = {
  NSW: "New South Wales",
  VIC: "Victoria",
  QLD: "Queensland",
  SA: "South Australia",
  WA: "Western Australia",
  TAS: "Tasmania",
  NT: "Northern Territory",
  ACT: "Australian Capital Territory",
  OT: "Other Territories",
};

const NO_DATA = "no data";
const REASONS: Partial<Record<string, string>> = {
  not_published: "not published for this region",
  low_count: "too few people here for a rate",
};
const CHIPS: Partial<Record<string, string>> = {
  estimate: "estimate",
  aggregated_from_sa2: "summed from smaller areas",
};
const TWO_HAZARDS =
  "A declaration that names two hazards is counted under both.";
const CENSUS_LINE = "Of the people counted here at the 2021 Census.";
/** 6.3a-1, rulings 4 and 5: a region of under 100 people says so, in its panel and in the drawer. */
export function isFew(region: Region): boolean {
  const people = region.metrics.population;
  return typeof people === "number" && people < 100;
}
const FEW_LINE =
  "So few people live here that each figure below describes a handful of them.";

/** 6.3a-1, ruling 7: the capacity row's note where `none` of the `all` stations has a capacity. */
function capacityNote(none: number, all: number): string {
  return none === 1
    ? `${none} of the ${all} power stations here has no recorded capacity, so it adds no megawatts.`
    : `${none} of the ${all} power stations here have no recorded capacity, so they add no megawatts.`;
}

/** The yields' short names, icons and captions, by id (ruling 10). */
const YIELD_TEXT: Record<
  YieldId,
  { name: string; icon: IconName; caption: string }
> = {
  gold: { name: "Gold", icon: "gold", caption: "a week" },
  food: { name: "Food", icon: "food", caption: "of local jobs" },
  production: {
    name: "Production",
    icon: "production",
    caption: "of local jobs",
  },
  science: { name: "Science", icon: "science", caption: "out of 100" },
  housing: { name: "Housing", icon: "housing", caption: "price to income" },
  hazard: { name: "Hazard", icon: "hazard", caption: "declared disasters" },
};

/**
 * A yield's caption as the compare view draws it, under both regions' values: never singular
 * (6.3a-1, ruling 8).
 */
export function yieldCaption(id: YieldId): string {
  return YIELD_TEXT[id].caption;
}

/** The panel's caption: "declared disaster" where the count is 1 (6.3a-1, ruling 8). */
function panelCaption(id: YieldId, value: unknown): string {
  return id === "hazard" && value === 1
    ? "declared disaster"
    : YIELD_TEXT[id].caption;
}
const YIELDS_NOTE =
  "Each yield runs from 1 to 10: which tenth of regions this one falls in, on the figure underneath. For Housing and Hazard, 10 means the most pressure.";
const WONDERS_NOTE =
  "Straight-line distance from the centre of where the region's people live.";
const INSET_SOURCE = "The distance is OzCiv's own estimate.";

/** Lookups built once per set of site files. */
type Index = {
  metrics: Map<string, MetricMeta>;
  sources: Map<
    string,
    { publisher: string; title: string; licence: string; period: string }
  >;
  badges: Map<string, BadgeDef>;
  fallbacks: Set<string>;
  traits: Map<string, string>;
  /** Part ids of a prefix, in national.v1.json's order. */
  partsByPrefix: Map<string, string[]>;
  /** Power stations by region code: how many, and how many with no recorded capacity. */
  stations: Map<string, { all: number; none: number }>;
};
const indexCache = new WeakMap<SiteData, Index>();

function indexOf(data: SiteData): Index {
  let index = indexCache.get(data);
  if (index) return index;
  const metrics = new Map(data.national.metrics.map((m) => [m.id, m]));
  const badges = new Map<string, BadgeDef>();
  for (const b of [...data.badges.badges, ...data.badges.fallbacks])
    badges.set(b.id, b);
  const partsByPrefix = new Map<string, string[]>();
  for (const group of GROUPS) {
    for (const spec of group.rows) {
      if ("parts" in spec && typeof spec.parts === "string") {
        const prefix = spec.parts;
        partsByPrefix.set(
          prefix,
          data.national.metrics
            .map((m) => m.id)
            .filter((id) => id.startsWith(prefix) && id !== spec.id),
        );
      }
    }
  }
  const stations = new Map<string, { all: number; none: number }>();
  for (const p of data.points.points) {
    if (p.kind !== "power_station") continue;
    const s = stations.get(p.region) ?? { all: 0, none: 0 };
    s.all += 1;
    if (p.mw === null || p.mw === undefined) s.none += 1;
    stations.set(p.region, s);
  }
  index = {
    stations,
    metrics,
    sources: new Map(data.sources.sources.map((s) => [s.id, s])),
    badges,
    fallbacks: new Set(data.badges.fallbacks.map((b) => b.id)),
    traits: new Map(data.badges.traits.map((t) => [t.id, t.name])),
    partsByPrefix,
  };
  indexCache.set(data, index);
  return index;
}

function metaOf(index: Index, id: string): MetricMeta {
  const meta = index.metrics.get(id);
  if (!meta) throw new Error(`national.v1.json has no metric ${id}`);
  return meta;
}

function sourceOf(index: Index, id: string) {
  const s = index.sources.get(id);
  if (!s) throw new Error(`sources.v1.json has no source ${id}`);
  return s;
}

/** A metric's source lines, "Publisher: Title. Terms: Licence.", one per source (ruling 5). */
function sourceLines(index: Index, meta: MetricMeta): string[] {
  return meta.sourceIds.map((id) => {
    const s = sourceOf(index, id);
    return `${s.publisher}: ${s.title}. Terms: ${s.licence}.`;
  });
}

/** A figure line (5.3a, ruling 2): "Median weekly household income, August 2021." */
function figureLine(meta: MetricMeta): string {
  return `${meta.label}, ${meta.period}.`;
}

/** A metric's source note (ruling 5); a yield's adds its quantity's figure line (5.3a, ruling 3). */
function sourceNote(
  index: Index,
  meta: MetricMeta,
  withFigure = false,
): SourceNote {
  return {
    figures: withFigure ? [figureLine(meta)] : [],
    sources: sourceLines(index, meta),
    table: meta.table ? `Table or measure: ${meta.table}.` : null,
    counted:
      meta.counted === "residence"
        ? "Counted where people live."
        : meta.counted === "workplace"
          ? "Counted where the jobs are."
          : null,
    link: "Open in Data & Sources",
    sourceId: meta.sourceIds[0],
  };
}

/** A part's name: its label after ": ", or the whole label. */
function partName(label: string): string {
  const at = label.indexOf(": ");
  return at < 0 ? label : label.slice(at + 2);
}

function partsLine(
  index: Index,
  region: Region,
  ids: string[],
  format: PanelFormat,
): string | null {
  const parts = ids
    .map((id, order) => ({ id, order, value: region.metrics[id] }))
    .filter(
      (p): p is { id: string; order: number; value: number } =>
        typeof p.value === "number" && p.value > 0,
    )
    .sort((a, b) => b.value - a.value || a.order - b.order);
  if (parts.length === 0) return null;
  return parts
    .map(
      (p) =>
        `${partName(metaOf(index, p.id).label)} ${formatAs(p.value, format)}`,
    )
    .join(" · ");
}

const emptyRow = {
  missing: false,
  chip: null,
  reason: null,
  standing: null,
  median: null,
  position: null,
  parts: null,
  partsNote: null,
  line: null,
};

function topIndustriesRow(
  data: SiteData,
  index: Index,
  region: Region,
): PanelRow {
  const meta = metaOf(index, "industry_share_a");
  const base = {
    ...emptyRow,
    id: "top_industries",
    kind: "text" as const,
    name: "Top industries by local jobs",
    period: meta.period,
    source: sourceNote(index, meta),
  };
  if (region.topIndustries.length === 0) {
    return {
      ...base,
      value: NO_DATA,
      missing: true,
      reason: "too few local jobs here for a share",
    };
  }
  const value = region.topIndustries
    .map((t) => {
      const name = data.national.divisions[t.division];
      if (!name)
        throw new Error(`national.v1.json has no division ${t.division}`);
      return `${name} ${formatAs(t.share, "pct1")} (${formatAs(t.lq, "one")}× national)`;
    })
    .join(" · ");
  return { ...base, value };
}

function metricRow(
  data: SiteData,
  index: Index,
  regionIndex: number,
  spec: Exclude<RowSpec, { id: "top_industries" }>,
): PanelRow {
  const region = data.regions.regions[regionIndex];
  const meta = metaOf(index, spec.id);
  const plain = "plain" in spec;
  const value = region.metrics[spec.id];
  const flag = region.flags[spec.id];
  const base = {
    ...emptyRow,
    id: spec.id,
    kind: plain ? ("plain" as const) : ("metric" as const),
    name: meta.label,
    period: meta.period,
    source: sourceNote(index, meta),
  };
  if (typeof value !== "number") {
    if (spec.id === "renewable_share" && flag === "not_applicable") {
      return {
        ...base,
        value: "not applicable",
        missing: true,
        reason: "no power station here",
      };
    }
    const reason = flag ? REASONS[flag] : undefined;
    if (!reason)
      throw new Error(
        `${region.code}: ${spec.id} is missing with flag ${flag}`,
      );
    return { ...base, value: NO_DATA, missing: true, reason };
  }
  const chip = (flag && CHIPS[flag]) || null;
  const text = formatAs(value, spec.format);
  if (plain) return { ...base, value: text, chip, line: CENSUS_LINE };
  const s = standing(data, regionIndex, spec.id);
  let parts: string | null = null;
  if ("parts" in spec && spec.parts) {
    const ids =
      typeof spec.parts === "string"
        ? (index.partsByPrefix.get(spec.parts) ?? [])
        : spec.parts;
    parts = partsLine(index, region, ids, spec.format);
  }
  return {
    ...base,
    value: text,
    chip,
    standing: s?.sentence ?? null,
    median:
      meta.median === null
        ? null
        : `median region ${formatAs(meta.median, spec.format)}`,
    position: s?.position ?? null,
    parts,
    partsNote:
      spec.id === "generation_mw"
        ? stationsNote(index, region.code)
        : parts && spec.id === "declared_disasters"
          ? TWO_HAZARDS
          : null,
  };
}

/** 6.3a-1, ruling 7: the capacity note where a station here has no recorded capacity, else null. */
function stationsNote(index: Index, code: string): string | null {
  const s = index.stations.get(code);
  return s && s.none > 0 ? capacityNote(s.none, s.all) : null;
}

/** A region's where-line (ruling 6): its state, then its capital city where that differs. */
export function whereLine(region: Region): string {
  const state = STATES[region.state];
  return region.capitalCity && region.capitalCity !== state
    ? `${state} · ${region.capitalCity}`
    : state;
}

function head(region: Region): PanelModel["head"] {
  return {
    where: whereLine(region),
    name: region.name,
    aka: region.aka.length > 0 ? region.aka.join(" · ") : null,
  };
}

function badge(index: Index, region: Region): PanelModel["badge"] {
  const def = index.badges.get(region.badge.id);
  if (!def) throw new Error(`${region.code}: no badge ${region.badge.id}`);
  const wanted = region.badge.variant;
  if (wanted && def.variant?.id !== wanted) {
    throw new Error(`${region.code}: ${def.id} has no variant ${wanted}`);
  }
  const shown = wanted && def.variant ? def.variant : def;
  return {
    name: shown.name,
    icon: shown.icon,
    sentence: fillSentence(shown.sentence, region),
    source: badgeNote(index, region, shown.sentence),
  };
}

/**
 * The badge's note (5.3a, ruling 4): a figure line for each metric of the sentence, then of each
 * check, none twice; their sources in that order, none twice. No table or "counted" line: they
 * differ from figure to figure, and each is in the figure's own row or in Receipts.
 */
function badgeNote(index: Index, region: Region, template: string): SourceNote {
  const ids = [
    ...sentenceMetricIds(template),
    ...region.badge.checks.map((c) => c.metric),
  ].filter((id, k, all) => all.indexOf(id) === k);
  if (ids.length === 0)
    throw new Error(`${region.code}: a badge note with no figure`);
  const metas = ids.map((id) => metaOf(index, id));
  const sources = metas
    .flatMap((m) => sourceLines(index, m))
    .filter((line, k, all) => all.indexOf(line) === k);
  return {
    figures: metas.map(figureLine),
    sources,
    table: null,
    counted: null,
    link: "Open in Data & Sources",
    sourceId: metas[0].sourceIds[0],
  };
}

function why(index: Index, region: Region): PanelModel["why"] {
  const runnerUp = region.badge.runnerUp
    ? index.badges.get(region.badge.runnerUp)
    : undefined;
  if (region.badge.runnerUp && !runnerUp) {
    throw new Error(
      `${region.code}: no runner-up badge ${region.badge.runnerUp}`,
    );
  }
  return {
    checks: region.badge.checks.map((c) =>
      checkLine(c, metaOf(index, c.metric)),
    ),
    closing: closingLine(
      region,
      index.fallbacks.has(region.badge.id),
      runnerUp,
    ),
    note: INDIGENOUS_NOTE,
  };
}

function yields(
  data: SiteData,
  index: Index,
  region: Region,
): PanelModel["yields"] {
  const strip = data.yields.yields.map((y): PanelYield => {
    const text = YIELD_TEXT[y.id];
    const n = region.yields[y.id];
    const v = region.metrics[y.quantity];
    return {
      id: y.id,
      icon: text.icon,
      name: text.name,
      number: typeof n === "number" ? String(n) : "–",
      value: typeof v === "number" ? formatValue(v, y.format) : NO_DATA,
      caption: panelCaption(y.id, v),
      source: sourceNote(index, metaOf(index, y.quantity), true),
    };
  });
  return { strip, note: YIELDS_NOTE };
}

function wonders(
  data: SiteData,
  index: Index,
  region: Region,
): PanelModel["wonders"] {
  const list = region.wonders.map((w): PanelWonder => {
    const point = data.points.points.find(
      (p) => p.id === w.id && p.kind === "wonder",
    );
    if (!point) throw new Error(`${region.code}: no wonder ${w.id}`);
    const km = `${formatAs(w.km, "whole")} km`;
    const here = point.region === region.code;
    return {
      id: w.id,
      name: point.name,
      group: point.group ?? "",
      icon: point.group === "built" ? "wonder_built" : "wonder",
      distance: here
        ? w.km === 0
          ? "in this region"
          : `in this region, ${km}`
        : km,
    };
  });
  const listed = sourceOf(index, "b5-wonders");
  const people = sourceOf(index, "a7-regional-population");
  return {
    list,
    note: WONDERS_NOTE,
    source: `The list of wonders is OzCiv's, ${listed.period}, with coordinates from Wikidata. Where people live: ${people.publisher}, ${people.title}.`,
  };
}

/** The last line of "On this map" (5.3a, ruling 6). */
function onThisMapSource(index: Index, region: Region): string {
  if (region.inset) return INSET_SOURCE;
  const area = sourceOf(index, "a2-sa3-allocation");
  return `True area: ${area.publisher}, ${area.title}.`;
}

/** Everything the inspect panel shows for region `regionIndex`, as plain data. */
export function panelModel(data: SiteData, regionIndex: number): PanelModel {
  const region = data.regions.regions[regionIndex];
  if (!region) throw new Error(`no region at index ${regionIndex}`);
  const index = indexOf(data);
  return {
    code: region.code,
    head: head(region),
    badge: badge(index, region),
    why: why(index, region),
    traits: region.traits.map((id) => {
      const name = index.traits.get(id);
      if (!name) throw new Error(`${region.code}: no trait ${id}`);
      return name;
    }),
    few: isFew(region) ? FEW_LINE : null,
    yields: yields(data, index, region),
    groups: GROUPS.map((g) => ({
      name: g.name,
      rows: g.rows.map((spec) =>
        spec.id === "top_industries"
          ? topIndustriesRow(data, index, region)
          : metricRow(
              data,
              index,
              regionIndex,
              spec as Exclude<RowSpec, { id: "top_industries" }>,
            ),
      ),
    })),
    onThisMap: {
      sentences: onThisMapSentences(data, regionIndex),
      link: "Where the map bends",
      source: onThisMapSource(index, region),
    },
    wonders: wonders(data, index, region),
  };
}
