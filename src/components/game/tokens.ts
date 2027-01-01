// The colours only the game uses (GAME.md §8, S10 and S15). They live here and not in
// src/lib/tokens.ts so that the map does not load them.
import { mix, parseHex, rgbHex } from "../../lib/colour";
import { MAP, UI } from "../../lib/tokens";

/** Fully served: pale and quiet. */
export const FULL = rgbHex(
  mix(parseHex(MAP.neutral), parseHex(UI.panel), 0.35),
);

/**
 * Short, by how short: the first under 10% short, the tenth 90% or more. From apricot through
 * crimson to plum, which no layer of the map runs through.
 */
export const SHORT = [
  "#edc382",
  "#edaa64",
  "#ec8e4d",
  "#e57143",
  "#da5343",
  "#c73a48",
  "#af294c",
  "#941a4d",
  "#731347",
  "#550d3d",
] as const;

/** A struck place, under its hatching. */
export const STRUCK = "#45413b";
export const STRUCK_HATCH = "rgba(245,238,221,.42)";

/** The colour a served level has on the map, in the list and on a capital's label. */
export function servedColour(place: {
  served: number;
  full: boolean;
  struck: boolean;
}): string {
  if (place.struck) return STRUCK;
  if (place.full) return FULL;
  return SHORT[Math.min(9, Math.floor((1 - place.served) * 10))];
}
