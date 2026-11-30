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
