// Number formats by the `format` names of yields.v1.json (PHASES 4.2a, ruling 7), rounding half up.
import type { YieldFormat } from "./data";

/**
 * Rounds half up at `decimals` places, on the number as written in decimal: 2.675 goes to 2.68,
 * though 2.675 × 100 is 267.49999… in floating point.
 */
export function roundHalfUp(value: number, decimals: number): number {
  const written = String(value);
  if (!Number.isFinite(value) || written.includes("e")) {
    const f = 10 ** decimals;
    return Math.round(value * f) / f;
  }
  return Number(`${Math.round(Number(`${written}e${decimals}`))}e-${decimals}`);
}

/** A whole number with thousands separators: 1234567 is "1,234,567". */
function grouped(whole: number): string {
  const sign = whole < 0 ? "-" : "";
  return sign + String(Math.abs(whole)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/**
 * `dollars` "$1,682"; `pct` a share × 100 to one decimal, "7.7%"; `rank` a whole number, "50";
 * `times` one decimal and a multiplication sign, "12.2×"; `count` a whole number with separators.
 */
export function formatValue(value: number, format: YieldFormat): string {
  switch (format) {
    case "dollars":
      return `$${grouped(roundHalfUp(value, 0))}`;
    case "pct":
      return `${(roundHalfUp(value, 3) * 100).toFixed(1)}%`;
    case "rank":
      return String(roundHalfUp(value, 0));
    case "times":
      return `${roundHalfUp(value, 1).toFixed(1)}×`;
    case "count":
      return grouped(roundHalfUp(value, 0));
  }
}

/** The panel's number formats (PHASES 5.1a, ruling 3); `times` is 4.2a's. */
export type PanelFormat =
  | "whole"
  | "one"
  | "two"
  | "pct1"
  | "signed_pct1"
  | "dollars"
  | "money"
  | "megawatts"
  | "density"
  | "times";

/** `value` rounded half up to `decimals` places, with thousands separators on the whole part. */
function fixed(value: number, decimals: number): string {
  const [whole, frac] = roundHalfUp(value, decimals)
    .toFixed(decimals)
    .split(".");
  const sign = whole.startsWith("-") ? "-" : "";
  const digits = whole.replace("-", "");
  return `${sign}${grouped(Number(digits))}${frac ? `.${frac}` : ""}`;
}

/** A share × 100 to one decimal, then "%": 0.526 is "52.6%". */
function pct1(value: number): string {
  return `${(roundHalfUp(value, 3) * 100).toFixed(1)}%`;
}

/** Under 1: two significant figures, 0.0727032 is "0.073". */
function twoSignificant(value: number): string {
  if (value === 0) return "0";
  let decimals = 1 - Math.floor(Math.log10(value));
  // 0.0995 rounds to 0.10: written "0.10", not "0.100".
  if (roundHalfUp(value, decimals) >= 10 ** (2 - decimals)) decimals -= 1;
  return roundHalfUp(value, decimals).toFixed(decimals);
}

/** Writes `value` in one of the panel's formats, rounding half up. */
export function formatAs(value: number, format: PanelFormat): string {
  switch (format) {
    case "whole":
      return fixed(value, 0);
    case "one":
      return fixed(value, 1);
    case "two":
      return fixed(value, 2);
    case "pct1":
      return pct1(value);
    case "signed_pct1": {
      const text = pct1(Math.abs(value));
      if (text === "0.0%") return text;
      return `${value > 0 ? "+" : "−"}${text}`;
    }
    case "dollars":
      return `$${fixed(value, 0)}`;
    case "money":
      // By the rounded figure, so 999,960,000 is "$1.0 billion", not "$1,000.0 million".
      if (roundHalfUp(value / 1e6, 1) >= 1000)
        return `$${fixed(value / 1e9, 1)} billion`;
      if (roundHalfUp(value, 0) >= 1e6)
        return `$${fixed(value / 1e6, 1)} million`;
      return `$${fixed(value, 0)}`;
    case "megawatts":
      return `${fixed(value, 0)} MW`;
    case "density":
      // By the rounded figure, so 99.96 is "100", not "100.0".
      if (roundHalfUp(value, 1) >= 100) return fixed(value, 0);
      if (roundHalfUp(value, 2) >= 1) return fixed(value, 1);
      return twoSignificant(value);
    case "times":
      return formatValue(value, "times");
  }
}
