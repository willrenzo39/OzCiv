// The game's numbers (GAME.md §5's table, §6 and §7), set by the simulation. If one of them, a rule or
// a figure the game reads changes: run the simulation again, make testdata/ again and raise
// GAME_VERSION by one.

/** The mark in a game's address and saved game (GAME.md §7, R7). */
export const GAME_VERSION = 1;

export const TURNS = 20;

/** A game yield cannot be raised past this (rule 6). */
export const TOP_LEVEL = 10;

export const NUMBERS = {
  /** At 1 the board supplies exactly what it needs of each supply. */
  scarcity: 1,
  fixedMoney: 12,
  /** Turn 1's fixed money comes on top. */
  startingMoney: 30,
  /** Income per Gold level of a newly served place. */
  incomePerGold: 0.05,
  /** What a sea crossing costs on top of its hexes. */
  seaCrossing: 25,
  warnedEachTurn: 3,
  /** The longest route of the cheapest network that can start built, in hexes. */
  startingRouteLength: 20,
  startingRouteChance: 0.75,
  /** The longest route on par's shortlist, in hexes (R3). */
  parRouteLength: 5,
} as const;

/** R6: fewer people than this, more or fewer served, count as none. */
export const LEAST_PEOPLE = 1;

/** What raising a game yield from `level` costs: the level plus 1. */
export function stepCost(level: number): number {
  return level >= TOP_LEVEL ? Infinity : level + 1;
}
