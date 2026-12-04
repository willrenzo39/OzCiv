// The panel's generated sentences (PHASES 5.1a): the badge's sentence (ruling 7), "Why this badge"
// (ruling 8) and "On this map" (ruling 11). Every fixed word here is Fable's, copied letter for letter.
import type {
  BadgeCheck,
  BadgeDef,
  MetricMeta,
  Region,
  SiteData,
} from "./data";
import { formatAs, roundHalfUp } from "./format";

/** A whole number with thousands separators. */
const whole = (v: number) => formatAs(v, "whole");

/** A share as a whole percentage figure: 0.213 is 21, 0.995 is 100. */
const per100 = (v: number) => Math.round(roundHalfUp(v, 2) * 100);

/** One `{id|format}` of a badge sentence, by badges.v1.json's `sentence_formats`. */
function sentenceValue(value: number, format: string): string {
  switch (format) {
    case "pct":
      return `${per100(value)}%`;
    case "times":
    case "dp1":
      return roundHalfUp(value, 1).toFixed(1);
    case "dp2":
      return roundHalfUp(value, 2).toFixed(2);
    case "int":
      return whole(value);
    case "per100":
      return String(per100(value));
    default:
      throw new Error(`unknown sentence format ${format}`);
  }
}

/** One `{id|format}` slot of a badge sentence. */
const SLOT = /\{([a-z0-9_]+)\|([a-z0-9]+)\}/g;

/** The metric ids of a badge sentence's `{id|format}` slots, in the template's order (5.3a). */
export function sentenceMetricIds(template: string): string[] {
  return [...template.matchAll(SLOT)].map((m) => m[1]);
}

/** The badge's sentence with each `{id|format}` filled from the region's metrics. */
export function fillSentence(template: string, region: Region): string {
  return template.replace(SLOT, (_, id, format) => {
    const value = region.metrics[id];
    if (typeof value !== "number") {
      throw new Error(
        `${region.code}: ${id} has no number for its badge sentence`,
      );
    }
    return sentenceValue(value, format);
  });
}

export type CheckLine = { text: string; value: string; pass: boolean };

const TESTS = { ">=": "at least", "<=": "at most", "<": "under" } as const;

/** A threshold written by the metric's unit (ruling 8). */
function threshold(t: number, unit: string): string {
  switch (unit) {
    case "share":
      return `${roundHalfUp(t * 100, 6)}%`;
    case "ratio":
      return String(t);
    case "megawatts":
      return formatAs(t, "megawatts");
    case "per_km2":
      return t < 1 ? String(t) : whole(t);
    default:
      return whole(t);
  }
}

/** A region's value in a check, written by the metric's unit (ruling 8). */
function checkValue(v: number, unit: string): string {
  switch (unit) {
    case "share":
      return formatAs(v, "pct1");
    case "ratio":
      return formatAs(v, "two");
    case "megawatts":
      return formatAs(v, "megawatts");
    case "per_km2":
      return formatAs(v, "density");
    default:
      return whole(v);
  }
}

const yesNo = (b: boolean) => (b ? "yes" : "no");

/** One line of "Why this badge": "Label: at least 2.5", the region's value, and the tick or cross. */
export function checkLine(check: BadgeCheck, meta: MetricMeta): CheckLine {
  const { op, value, pass } = check;
  if (op === "is") {
    return {
      text: `${meta.label}: ${yesNo(check.threshold === true)}`,
      value: typeof value === "boolean" ? yesNo(value) : "no data",
      pass,
    };
  }
  return {
    text: `${meta.label}: ${TESTS[op]} ${threshold(Number(check.threshold), meta.unit)}`,
    value: typeof value === "number" ? checkValue(value, meta.unit) : "no data",
    pass,
  };
}

const PASSES = [
  "",
  "The condition passes.",
  "Both conditions pass.",
  "All three conditions pass.",
];

/** The closing line of "Why this badge" (ruling 8). */
export function closingLine(
  region: Region,
  isFallback: boolean,
  runnerUp: BadgeDef | undefined,
): string {
  const { checks } = region.badge;
  if (isFallback) {
    return checks.length > 0
      ? "No badge rule passes here, so the badge is the first fallback that fits."
      : "No badge rule passes here. Country Shire is the fallback for a region that fits no other.";
  }
  if (checks.some((c) => !c.pass)) {
    throw new Error(`${region.code}: a check of its badge does not pass`);
  }
  const passes = PASSES[checks.length];
  if (!passes) throw new Error(`${region.code}: ${checks.length} checks`);
  return runnerUp
    ? `${passes} Runner-up: ${runnerUp.name}.`
    : `${passes} No other badge rule passes here.`;
}

export const INDIGENOUS_NOTE =
  "The Indigenous population share is never used by a badge.";

/** Cities written with "the" before their name (ruling 11). */
const WITH_THE = new Set([
  "Australian Capital Territory",
  "Gold Coast",
  "Sunshine Coast",
  "Illawarra",
]);

/** The true area: a whole number of km², with one decimal under 10. */
function trueArea(km2: number): string {
  return km2 < 10 ? formatAs(km2, "one") : whole(km2);
}

/** The sentences of "On this map" for region `regionIndex` (ruling 11). */
export function onThisMapSentences(
  data: SiteData,
  regionIndex: number,
): string[] {
  const region = data.regions.regions[regionIndex];
  if (region.inset) {
    const inset = data.map.insets.find((i) => i.region === region.code);
    if (!inset)
      throw new Error(`${region.code}: an inset region with no inset`);
    return [
      `Drawn in open sea near the mainland, inside a dashed ring. It is not in its true place: it is ${inset.truly}.`,
    ];
  }
  const n = region.hexCount;
  const a = data.map.hexAreaKm2;
  const hexArea = whole(a);
  const sentences = [
    n === 1
      ? `Drawn as 1 hex of ${hexArea} km².`
      : `Drawn as ${whole(n)} hexes of ${hexArea} km² each, ${whole(n * a)} km² in all.`,
  ];
  const area = trueArea(region.areaKm2);
  const factor = (n * a) / region.areaKm2;
  if (factor >= 1.25) {
    const oneDecimal = roundHalfUp(factor, 1);
    const times =
      oneDecimal >= 10 ? String(roundHalfUp(factor, 0)) : oneDecimal.toFixed(1);
    sentences.push(
      `Its true area is ${area} km², so this tile is drawn ${times} times its true size.`,
    );
  } else if (factor >= 0.8) {
    sentences.push(
      `Its true area is ${area} km², so it is drawn at about its true size.`,
    );
  } else {
    const pct = Math.max(1, Math.round(roundHalfUp(factor, 2) * 100));
    sentences.push(
      `Its true area is ${area} km², so it is drawn at ${pct}% of its true size.`,
    );
  }
  const city = data.map.cities.find(
    (c) => c.enlarged && c.regions.includes(region.code),
  );
  if (city) {
    const name = WITH_THE.has(city.name) ? `the ${city.name}` : city.name;
    sentences.push(
      `It is one of ${city.regions.length} regions of ${name}, which is drawn at ${roundHalfUp(city.factor, 1).toFixed(1)}× so each one gets a tile.`,
    );
  }
  const { region: hexRegion, displaced } = data.hexes;
  let outside = false;
  for (let i = 0; i < hexRegion.length; i++) {
    if (hexRegion[i] === regionIndex && displaced[i]) {
      outside = true;
      break;
    }
  }
  sentences.push(
    outside
      ? "This tile sits outside its true boundary."
      : "This tile sits inside its true boundary.",
  );
  return sentences;
}
