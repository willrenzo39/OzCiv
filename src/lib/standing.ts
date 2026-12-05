// A region's standing on a metric (PHASES 5.1a, ruling 2): how many regions are lower, the same and
// higher, the sentence that says so true to the letter, and the position on a percentile track.
import type { SiteData } from "./data";
import { roundHalfUp } from "./format";

export type Standing = {
  /** Regions with a smaller value. */
  lower: number;
  /** Other regions with the same value. */
  same: number;
  /** The rest. */
  higher: number;
  /** Regions that have a number for the metric. */
  total: number;
  sentence: string;
  /** 0 to 100: 50 where the value equals the median region's, else 100 × lower ÷ total. */
  position: number;
};

/** Each metric's numbers over the regions that have one, sorted, kept per set of site files. */
const sortedCache = new WeakMap<SiteData, Map<string, number[]>>();

function sortedValues(data: SiteData, metric: string): number[] {
  let byMetric = sortedCache.get(data);
  if (!byMetric) {
    byMetric = new Map();
    sortedCache.set(data, byMetric);
  }
  let values = byMetric.get(metric);
  if (!values) {
    values = [];
    for (const region of data.regions.regions) {
      const v = region.metrics[metric];
      if (typeof v === "number" && Number.isFinite(v)) values.push(v);
    }
    values.sort((a, b) => a - b);
    byMetric.set(metric, values);
  }
  return values;
}

/** The first index in `sorted` whose value is not below `value` (or, with `after`, above it). */
function bound(sorted: number[], value: number, after: boolean): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sorted[mid] < value || (after && sorted[mid] === value)) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const others = (n: number) => `${n} other region${n === 1 ? "" : "s"}`;

/** "85", or with one decimal below 1 and from 99: "0.3", "99.1". Rounding half up. */
function percent(p: number): string {
  if (p < 1 || p >= 99) return roundHalfUp(p, 1).toFixed(1);
  return String(roundHalfUp(p, 0));
}

/** The standing's sentence: "the highest of 340 regions", "higher than 85% of 340 regions". */
export function standingSentence(
  lower: number,
  same: number,
  higher: number,
): string {
  const total = lower + same + 1 + higher;
  if (lower === 0 && same === 0) return `the lowest of ${total} regions`;
  if (lower === 0) return `equal lowest with ${others(same)}`;
  if (higher === 0 && same === 0) return `the highest of ${total} regions`;
  if (higher === 0) return `equal highest with ${others(same)}`;
  return `higher than ${percent((100 * lower) / total)}% of ${total} regions`;
}

/** The standing of region `regionIndex` on `metric`, or null where its value is missing. */
export function standing(
  data: SiteData,
  regionIndex: number,
  metric: string,
): Standing | null {
  const value = data.regions.regions[regionIndex]?.metrics[metric];
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const sorted = sortedValues(data, metric);
  const total = sorted.length;
  const lower = bound(sorted, value, false);
  const notHigher = bound(sorted, value, true);
  const same = notHigher - lower - 1;
  const higher = total - notHigher;
  const median = data.national.metrics.find((m) => m.id === metric)?.median;
  return {
    lower,
    same,
    higher,
    total,
    sentence: standingSentence(lower, same, higher),
    position: value === median ? 50 : (100 * lower) / total,
  };
}
