// Test-only helper: small hand-made boards for the game's rules (GAME.md §5 to §7). The places stand
// on a line, so the distance between two of them is the difference of their `at`.
//
// A place's need is its people times each supply's total over the board's people, so a board whose
// levels of each supply add up to its people needs exactly one level a person. A filler place far
// away makes the totals come out; par cannot reach it and nothing it has is shared.
import { makeBoard, type Board, type Place } from "../game/board";

type MadeUp = {
  code: string;
  at: number;
  people: number;
  /** Food, Production and Science, or one number for all three. */
  yields: number | [number, number, number];
  gold?: number;
  hazard?: number;
  landmass?: string;
};

export function madeUpBoard(places: MadeUp[]): Board {
  return makeBoard(
    places.map(
      ({
        code,
        at,
        people,
        yields,
        gold = 1,
        hazard = 1,
        landmass,
      }): Place => ({
        code,
        name: `Place ${code}`,
        state: "NSW",
        capital: false,
        people,
        yields: typeof yields === "number" ? [yields, yields, yields] : yields,
        gold,
        hazard,
        landmass: landmass ?? "Mainland",
        q: at,
        r: 0,
      }),
    ),
  );
}

/** A disruption list with nothing in it, but for the places warned in the turns given. */
export function warnings(byTurn: Record<number, number[]> = {}): number[][] {
  return Array.from({ length: 20 }, (_, turn) => byTurn[turn] ?? []);
}
