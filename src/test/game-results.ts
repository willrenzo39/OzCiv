// Test-only helper: the repo's engine against the simulation's (GAME-TICKETS.md, G1 rows 1 and 2). The
// files' README.md says how they were made and when to make them again. The seeds are split over
// three test files, which Vitest runs side by side: a game of par takes about half a second.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { boardFile, makeBoard, SUPPLIES } from "../game/board";
import { Game, type Action, type Purchase } from "../game/engine";
import { playPar } from "../game/par";
import { siteData } from "./site-files";

/** [turn, "route", code, code] or [turn, "step", code, supply]. */
type Row = [number, "route" | "step", string, string];
type Results = {
  numbers: Record<string, number | number[]>;
  seeds: {
    seed: number;
    startingRoutes: [string, string][];
    disruptions: string[][];
    parPurchases: Row[];
    parShares: number[];
    idleShares: number[];
  }[];
};
type Seed22Game = {
  purchases: Row[];
  shares: number[];
  score: number;
  par: number;
  parShares: number[];
};

const read = (name: string) =>
  JSON.parse(
    readFileSync(join(process.cwd(), "src/game/testdata", name), "utf8"),
  ) as unknown;
export const results = read("results.json") as Results;
export const seed22 = read("seed-22-game.json") as Seed22Game;

export const board = makeBoard(boardFile(siteData()).places);
const code = (i: number) => board.places[i].code;
const index = (c: string) => board.places.findIndex((p) => p.code === c);

export const row = ({ turn, action }: Purchase): Row =>
  action.kind === "route"
    ? [turn, "route", code(action.from), code(action.to)]
    : [turn, "step", code(action.place), SUPPLIES[action.supply]];
export const action = ([, kind, a, b]: Row): Action =>
  kind === "route"
    ? { kind, from: index(a), to: index(b) }
    : {
        kind,
        place: index(a),
        supply: SUPPLIES.findIndex((s) => s === b) as 0 | 1 | 2,
      };

/** The same 20 shares to nine decimal places. */
export function expectShares(actual: readonly number[], expected: number[]) {
  expect(actual).toHaveLength(20);
  const apart = actual.map((share, i) => Math.abs(share - expected[i]));
  expect(Math.max(...apart)).toBeLessThan(5e-10);
}

/** The same start, disruptions, par and do-nothing game on each seed from `from` to `to`. */
export function checkSeeds(from: number, to: number) {
  const seeds = results.seeds.filter((s) => s.seed >= from && s.seed <= to);
  expect(seeds).toHaveLength(to - from + 1);
  it.each(seeds)(
    "seed $seed: the same start, disruptions, par and do-nothing game",
    (expected) => {
      const par = playPar(board, expected.seed);
      expect(par.startingRoutes.map(([a, b]) => [code(a), code(b)])).toEqual(
        expected.startingRoutes,
      );
      expect(par.disruptions.slice(1).map((t) => t.map(code))).toEqual(
        expected.disruptions,
      );
      expect(par.purchases.map(row)).toEqual(expected.parPurchases);
      expectShares(par.shares, expected.parShares);
      const idle = new Game(board, expected.seed).play(() => {});
      expectShares(idle.shares, expected.idleShares);
    },
  );
}
