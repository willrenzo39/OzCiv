// The results file's numbers and its first ten seeds, and Renzo's finished seed 22 game
// (GAME-TICKETS.md, G1 rows 1 and 2; src/test/game-results.ts). The other 20 seeds are in
// results-5001.test.ts and results-5011.test.ts.
import { describe, expect, it } from "vitest";
import {
  action,
  board,
  checkSeeds,
  expectShares,
  results,
  row,
  seed22,
} from "../test/game-results";
import { Game } from "./engine";
import { NUMBERS } from "./numbers";
import { planTurn } from "./par";

describe("the results file", () => {
  it("was made with GAME.md §5's numbers, for the 30 seeds and not for 23 or 50", () => {
    expect(results.numbers).toEqual({
      scarcity: NUMBERS.scarcity,
      fixed: NUMBERS.fixedMoney,
      perGold: NUMBERS.incomePerGold,
      sea: NUMBERS.seaCrossing,
      step: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      warn: NUMBERS.warnedEachTurn,
      startMoney: NUMBERS.startingMoney,
      startLen: NUMBERS.startingRouteLength,
      startChance: NUMBERS.startingRouteChance,
      shortlist: NUMBERS.parRouteLength,
    });
    const range = (from: number, to: number) =>
      Array.from({ length: to - from + 1 }, (_, i) => from + i);
    expect(results.seeds.map((s) => s.seed)).toEqual([
      22,
      ...range(1, 9),
      ...range(5001, 5020),
    ]);
  });

  checkSeeds(22, 22);
  checkSeeds(1, 9);
});

describe("Renzo's finished seed 22 game", () => {
  it("replays purchase by purchase to the shares it recorded: 74.9 against par's 72.0", () => {
    expect(seed22.purchases).toHaveLength(71);
    const game = new Game(board, 22).play((g) => {
      for (const r of seed22.purchases) if (r[0] === g.turn) g.buy(action(r));
    });
    expect(game.purchases.map(row)).toEqual(seed22.purchases);
    expectShares(game.shares, seed22.shares);
    expect(game.score()).toBeCloseTo(seed22.score, 9);
    expect(game.score().toFixed(1)).toBe("74.9");

    const par = new Game(board, 22).play(planTurn);
    expectShares(par.shares, seed22.parShares);
    expect(par.score()).toBeCloseTo(seed22.par, 9);
    expect(par.score().toFixed(1)).toBe("72.0");
  });
});
