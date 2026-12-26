// The compare view's model (PHASES 5.1e, ruling 4; DESIGN.md §5.7): plain data built from the two
// regions' panelModels, A's and B's. Each side's figures are its own panel's, so B's position on a
// track is measured against every region, as A's is, never against A. The Indigenous population
// share is never compared (ADR-0009), and the compare view has no standing sentences, parts, "On
// this map" or nearest wonders.
import type { SiteData } from "./data";
import type { IconName } from "./icons";
import {
  panelModel,
  yieldCaption,
  type PanelModel,
  type PanelRow,
  type SourceNote,
} from "./panel";

/** One entry of the compare view's head. */
export type CompareSide = {
  code: string;
  name: string;
  where: string;
  /** The badge's name. */
  badge: string;
};

/**
 * One region's figure in a row: its value, whether that is missing, its chip and its position on the
 * track (null for none).
 */
export type CompareValue = {
  value: string;
  missing: boolean;
  chip: string | null;
  position: number | null;
};

export type CompareRow = {
  id: string;
  /** `metric` has a track; `text` (top industries) is a line of text for each side. */
  kind: "metric" | "text";
  name: string;
  period: string;
  a: CompareValue;
  b: CompareValue;
  /** "median region " and the median, or null. */
  median: string | null;
  source: SourceNote;
};

export type CompareYieldValue = { number: string; value: string };

export type CompareYield = {
  id: string;
  icon: IconName;
  name: string;
  caption: string;
  a: CompareYieldValue;
  b: CompareYieldValue;
  /** The yield's note, A's panel's own (5.3a, ruling 8): its figure line, then its sources. */
  source: SourceNote;
};

export type CompareModel = {
  a: CompareSide;
  b: CompareSide;
  yields: CompareYield[];
  groups: { name: string; rows: CompareRow[] }[];
};

/** Never compared (ruling 3; ADR-0009). */
const NEVER_COMPARED = "indigenous_share";

function side(m: PanelModel): CompareSide {
  return {
    code: m.code,
    name: m.head.name,
    where: m.head.where,
    badge: m.badge.name,
  };
}

function value(r: PanelRow): CompareValue {
  return {
    value: r.value,
    missing: r.missing,
    chip: r.chip,
    position: r.position,
  };
}

/** The compare view for regions `a` and `b` (indexes into regions.v1.json). */
export function compareModel(
  data: SiteData,
  a: number,
  b: number,
): CompareModel {
  const ma = panelModel(data, a);
  const mb = panelModel(data, b);
  return {
    a: side(ma),
    b: side(mb),
    yields: ma.yields.strip.map((ya, i) => {
      const yb = mb.yields.strip[i];
      return {
        id: ya.id,
        icon: ya.icon,
        name: ya.name,
        // One caption under two values: never A's singular (6.3a-1, ruling 8).
        caption: yieldCaption(ya.id),
        a: { number: ya.number, value: ya.value },
        b: { number: yb.number, value: yb.value },
        source: ya.source,
      };
    }),
    groups: ma.groups.map((g, gi) => ({
      name: g.name,
      rows: g.rows
        .map((ra, ri) => ({ ra, rb: mb.groups[gi].rows[ri] }))
        .filter(({ ra }) => ra.id !== NEVER_COMPARED)
        .map(({ ra, rb }): CompareRow => ({
          id: ra.id,
          kind: ra.kind === "text" ? "text" : "metric",
          name: ra.name,
          period: ra.period,
          a: value(ra),
          b: value(rb),
          // A row with no value has no median in its panel model; the other side's has it.
          median: ra.median ?? rb.median,
          source: ra.source,
        })),
    })),
  };
}
