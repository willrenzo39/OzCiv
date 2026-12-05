// What the legend card says (session 4.2d, rulings 3 to 5; DESIGN.md §3.6 and §6 item 2), worked
// out from the site files. Pure: Legend.tsx draws it. The colours, breaks and formats are 4.2a's.
import { mix, parseHex, rgbCss } from "../../lib/colour";
import {
  KIND_INSET,
  KIND_LAND,
  type FirstStage,
  type SiteData,
} from "../../lib/data";
import { formatValue } from "../../lib/format";
import { hexCentre } from "../../lib/hex";
import type { IconName } from "../../lib/icons";
import {
  LAYERS,
  layerYield,
  rampFor,
  type LayerChoice,
} from "../../lib/layers";
import { MAP, TERRAIN_CLASSES, TERRAIN_FEATURES } from "../../lib/tokens";
import {
  mapToScreen,
  zoomTier,
  type View,
  type Viewport,
} from "../../lib/view";

export type TerrainLegend = {
  kind: "terrain";
  classes: { name: string; fill: string }[];
  features: { name: string; fill: string | null }[];
};

export type RampLegend = {
  kind: "ramp";
  title: string;
  label: string;
  period: string;
  steps: readonly string[];
  /** Under the ramp's ends, and at its middle (null: no tick). */
  low: string;
  median: string | null;
  high: string;
  /** The colour of the "none" swatch (Cyclones and Black Summer), else null. */
  none: string | null;
  fine: string;
};

export type BadgeRow = {
  /** The value `badge` takes in the URL. */
  id: string;
  name: string;
  icon: IconName;
  colour: string;
};

export type BadgesLegend = { kind: "badges"; rows: BadgeRow[] };

export type LegendModel = TerrainLegend | RampLegend | BadgesLegend;

const FADES = "Colour fades where few people live.";
const NORTH_OF_20S =
  "Fire north of 20°S is left out: there the same source maps the yearly burning of the savanna.";

/**
 * The swatch marked "none". `muted` is each hex's terrain fill mixed 80% towards `neutral`, so it
 * has no one colour; the swatch uses the desert class fill's (HANDOFF.md: still-needs-Fable).
 */
const NONE_SWATCH = rgbCss(
  mix(parseHex(TERRAIN_CLASSES[0].fill), parseHex(MAP.neutral), 0.8),
);

/** The ranges under the ends of the per-hex ramps (ruling 4). */
const PER_HEX: Record<
  "population" | "cyclones" | "fire",
  { metric: string; low: string; high: string; none: boolean; extra?: string }
> = {
  population: {
    metric: "population",
    low: "0 to 9",
    high: "100,000 or more",
    none: false,
  },
  cyclones: {
    metric: "cyclones_100km",
    low: "1",
    high: "30 or more",
    none: true,
  },
  fire: {
    metric: "black_summer_share",
    low: "up to 10%",
    high: "over 90%",
    none: true,
    extra: NORTH_OF_20S,
  },
};

function metricOf(data: SiteData, id: string) {
  const m = data.national.metrics.find((x) => x.id === id);
  if (!m) throw new Error(`national.v1.json has no metric ${id}`);
  return m;
}

/** The publishers of a metric's sources, in order, each once, joined by " · ". */
function publishers(data: SiteData, sourceIds: readonly string[]): string {
  const out: string[] = [];
  for (const id of sourceIds) {
    const p = data.sources.sources.find((s) => s.id === id)?.publisher;
    if (p && !out.includes(p)) out.push(p);
  }
  return out.join(" · ");
}

/** The legend's 20 rows on the Badges layer: badges then fallbacks, the variant under its badge. */
export function badgeRows(data: SiteData): BadgeRow[] {
  return [...data.badges.badges, ...data.badges.fallbacks].flatMap((b) => {
    const row = {
      id: b.id,
      name: b.name,
      icon: b.icon as IconName,
      colour: b.colour,
    };
    return b.variant
      ? [
          row,
          {
            id: b.variant.id,
            name: b.variant.name,
            icon: b.variant.icon as IconName,
            colour: b.colour,
          },
        ]
      : [row];
  });
}

export function legendFor(data: SiteData, choice: LayerChoice): LegendModel {
  const { layer, hz } = choice;
  if (layer === "terrain") {
    return {
      kind: "terrain",
      classes: TERRAIN_CLASSES.map((c) => ({ name: c.name, fill: c.fill })),
      features: [
        { name: "Forest", fill: TERRAIN_CLASSES[4].forest },
        { name: "Hills and mountains", fill: null },
        { name: "Salt lake", fill: TERRAIN_FEATURES.saltLake },
        { name: "Where people live", fill: MAP.lights },
      ],
    };
  }
  if (layer === "badges") return { kind: "badges", rows: badgeRows(data) };

  const steps = rampFor(layer, hz)!;
  const yieldId = layerYield(layer, hz);
  if (yieldId) {
    const y = data.yields.yields.find((d) => d.id === yieldId)!;
    const m = metricOf(data, y.quantity);
    const fmt = (v: number | null) =>
      v === null ? "–" : formatValue(v, y.format);
    return {
      kind: "ramp",
      title: y.name,
      label: y.label,
      period: m.period,
      steps,
      low: fmt(m.min),
      median: fmt(m.median),
      high: fmt(m.max),
      none: null,
      fine: `${publishers(data, m.sourceIds)}. ${FADES}`,
    };
  }

  const spec =
    PER_HEX[
      layer === "population"
        ? "population"
        : hz === "fire"
          ? "fire"
          : "cyclones"
    ];
  const m = metricOf(data, spec.metric);
  return {
    kind: "ramp",
    title: LAYERS.find((l) => l.id === layer)!.name,
    label: m.label,
    period: m.period,
    steps,
    low: spec.low,
    median: null,
    high: spec.high,
    none: spec.none ? NONE_SWATCH : null,
    fine: [`${publishers(data, m.sourceIds)}.`, spec.extra]
      .filter(Boolean)
      .join(" "),
  };
}

// ---- the on-map note (ruling 5) ----

export type NoteCity = {
  shortName: string;
  factor: number;
  /** "×2.6". */
  chip: string;
  /** The city's hex centres, in map units. */
  centres: { x: number; y: number }[];
};

/** The enlarged cities of map.v1.json, in its order. Worked out once, after loading. */
export function buildNoteCities(data: FirstStage): NoteCity[] {
  const { hexes } = data;
  const byCode = new Map(data.regions.regions.map((r, i) => [r.code, i]));
  const hexesOf: number[][] = data.regions.regions.map(() => []);
  for (let id = 0; id < hexes.count; id++) {
    const k = hexes.kind[id];
    if ((k === KIND_LAND || k === KIND_INSET) && hexes.region[id] >= 0)
      hexesOf[hexes.region[id]].push(id);
  }
  return data.map.cities
    .filter((c) => c.enlarged)
    .map((c) => {
      const centres = c.regions.flatMap((code) =>
        (hexesOf[byCode.get(code) ?? -1] ?? []).map((id) =>
          hexCentre(hexes.q[id], hexes.r[id]),
        ),
      );
      return {
        shortName: c.shortName,
        factor: c.factor,
        chip: `×${c.factor.toFixed(1)}`,
        centres,
      };
    });
}

/**
 * The enlarged city the note's first line names, or null for the general line (ruling 5, as
 * amended): at the state or city tier, of the cities with a hex centre inside the map area, the
 * one with a hex centre nearest the middle of the map area; on a tie, the earlier in map.v1.json.
 */
export function noteCity(
  cities: readonly NoteCity[],
  view: View,
  vp: Pick<Viewport, "width" | "height" | "bands">,
): NoteCity | null {
  if (zoomTier(view.s) === "national") return null;
  // The map area (5.1b: less the panel's band at the right, §7 shared ruling 3).
  const top = vp.bands.top;
  const bottom = vp.height - vp.bands.bottom;
  const right = vp.width - vp.bands.right;
  const mx = right / 2;
  const my = (top + bottom) / 2;
  let best: NoteCity | null = null;
  let bestD = Infinity;
  for (const c of cities) {
    let inside = false;
    let nearest = Infinity;
    for (const p of c.centres) {
      const at = mapToScreen(view, vp, p.x, p.y);
      if (at.x < 0 || at.x > right || at.y < top || at.y > bottom) continue;
      inside = true;
      nearest = Math.min(nearest, Math.hypot(at.x - mx, at.y - my));
    }
    // Strictly nearer, so a tie keeps the earlier city.
    if (inside && nearest < bestD) {
      bestD = nearest;
      best = c;
    }
  }
  return best;
}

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
  "Eleven",
  "Twelve",
];

/**
 * The note's first line (DESIGN.md §6 item 2): the sentence, then its link words apart from it
 * (PHASES 5.2a, ruling 9), which open "Where the map bends the truth".
 */
export function noteLine(
  city: NoteCity | null,
  count: number,
): { chip: string; text: string; link: string } {
  if (city)
    return {
      chip: city.chip,
      text: `${city.shortName} is drawn ${city.factor.toFixed(1)} times its true area, so each district gets a tile.`,
      link: `All ${count} enlarged cities`,
    };
  return {
    chip: "×",
    text: `${WORDS[count] ?? count} cities are drawn larger than life, so every region gets a tile.`,
    link: "Where the map bends",
  };
}

/**
 * The colours of the pill's strip (4.2e, ruling 2): the layer's ten ramp steps; on Terrain the six
 * class fills; on Badges the 19 badge colours in the legend's order (a variant shares its badge's).
 */
export function pillStrip(data: FirstStage, choice: LayerChoice): string[] {
  if (choice.layer === "terrain") return TERRAIN_CLASSES.map((c) => c.fill);
  if (choice.layer === "badges")
    return [...data.badges.badges, ...data.badges.fallbacks].map(
      (b) => b.colour,
    );
  return [...rampFor(choice.layer, choice.hz)!];
}
