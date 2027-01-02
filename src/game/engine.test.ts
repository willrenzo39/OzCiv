// The rules (GAME.md §5) on hand-made boards. Where a test is about sharing, every supply's levels add
// up to the board's people, so a place needs one level of each a person (src/test/made-up-board.ts).
import { describe, expect, it } from "vitest";
import { madeUpBoard, warnings } from "../test/made-up-board";
import type { Board } from "./board";
import { Game, type Action } from "./engine";

const route = (from: number, to: number): Action => ({
  kind: "route",
  from,
  to,
});
const step = (place: number, supply: 0 | 1 | 2): Action => ({
  kind: "step",
  place,
  supply,
});
const FILLER = { code: "90001", at: 100, people: 1 };

const game = (
  board: Board,
  startingRoutes: [number, number][] = [],
  byTurn: Record<number, number[]> = {},
) => new Game(board, 1, { startingRoutes, disruptions: warnings(byTurn) });

/** Two places: the first is short of Production, which the second has to spare. */
const pair = (gold = 7) =>
  madeUpBoard([
    { code: "10001", at: 0, people: 6, yields: [6, 3, 6], gold },
    { code: "10002", at: 4, people: 4, yields: [4, 7, 4], gold: 5 },
  ]);

describe("rule 1: supply and need", () => {
  it("sets each need from that supply's own total", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 6, yields: [8, 4, 2] },
      { code: "10002", at: 4, people: 4, yields: [2, 1, 3] },
    ]);
    const { need } = game(board);
    expect([...need].map((n) => +n.toFixed(9))).toEqual([6, 3, 3, 4, 2, 2]);
  });
});

describe("rules 3 and 4: sharing and served", () => {
  it("meets a place's own need first and serves it to its scarcest supply", () => {
    const g = game(pair());
    expect(g.served(0)).toBeCloseTo(0.5, 9);
    expect(g.served(1)).toBe(1);
    expect(g.share()).toBeCloseTo(70, 9);
    expect(g.gain(route(0, 1))).toBeCloseTo(3, 9);
    g.beginTurn();
    g.buy(route(0, 1));
    expect(g.share()).toBeCloseTo(100, 9);
  });

  it("sends supply to the nearest shortfall first", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 2, yields: 6 },
      { code: "10002", at: 3, people: 6, yields: 3 },
      { code: "10003", at: -2, people: 6, yields: 3 },
      { ...FILLER, yields: 3 },
    ]);
    const g = game(board, [
      [0, 1],
      [0, 2],
    ]);
    expect(g.served(2)).toBe(1);
    expect(g.served(1)).toBeCloseTo(4 / 6, 9);
  });

  it("breaks a tie by more people, then by the lower code of the place in need", () => {
    const routes: [number, number][] = [
      [0, 1],
      [0, 2],
    ];
    const morePeople = madeUpBoard([
      { code: "10001", at: 0, people: 2, yields: 4 },
      { code: "10002", at: 3, people: 4, yields: 2 },
      { code: "10003", at: -3, people: 5, yields: 3 },
      { ...FILLER, yields: 3 },
    ]);
    const a = game(morePeople, routes);
    expect([a.served(1), a.served(2)]).toEqual([0.5, 1]);
    const samePeople = madeUpBoard([
      { code: "10001", at: 0, people: 2, yields: 4 },
      { code: "10002", at: 3, people: 4, yields: 2 },
      { code: "10003", at: -3, people: 4, yields: 2 },
      { ...FILLER, yields: 3 },
    ]);
    const b = game(samePeople, routes);
    expect([b.served(1), b.served(2)]).toEqual([1, 0.5]);
  });

  it("breaks the last tie by the lower code of the place with a surplus", () => {
    // 10001 can take from 10002 or 10003, both 3 away. It takes from 10002, so 10004, which is
    // nearest to 10002, goes short, and 10005, nearest to 10003, does not.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 3, yields: 1 },
      { code: "10002", at: 3, people: 1, yields: 3 },
      { code: "10003", at: -3, people: 1, yields: 3 },
      { code: "10004", at: 7, people: 3, yields: 1 },
      { code: "10005", at: -8, people: 3, yields: 1 },
      { ...FILLER, yields: 3 },
    ]);
    const g = game(board, [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 4],
    ]);
    expect(g.served(0)).toBe(1);
    expect(g.served(3)).toBeCloseTo(1 / 3, 9);
    expect(g.served(4)).toBe(1);
  });

  it("lets a new route lower the number served", () => {
    // 10003 is nearer to 10001's Food than 10002 is, and has no use for it: Production holds it back.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 2, yields: [3, 2, 2] },
      { code: "10002", at: 5, people: 3, yields: [2, 3, 3] },
      { code: "10003", at: -2, people: 10, yields: [9, 5, 10] },
      { ...FILLER, yields: [2, 6, 1] },
    ]);
    const g = game(board, [[0, 1]]);
    expect(g.served(1)).toBe(1);
    expect(g.gain(route(0, 2))).toBeCloseTo(-1, 9);
    g.beginTurn();
    g.buy(route(0, 2));
    expect(g.served(1)).toBeCloseTo(2 / 3, 9);
  });
});

describe("rules 2, 5 and 6: what things cost and what comes in", () => {
  it("charges a sea crossing 25 more, between landmasses only", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1, yields: 1 },
      { code: "60001", at: 5, people: 1, yields: 1, landmass: "Tasmania" },
      { code: "60002", at: 9, people: 1, yields: 1, landmass: "Tasmania" },
    ]);
    const g = game(board);
    expect(g.cost(route(0, 1))).toBe(30);
    expect(g.cost(route(1, 2))).toBe(4);
  });

  it("charges a step its level plus 1, each place and supply on its own, up to level 10", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1, yields: [8, 2, 2] },
      { code: "10002", at: 5, people: 1, yields: 1 },
    ]);
    const g = game(board);
    g.beginTurn();
    expect(g.cost(step(0, 0))).toBe(9);
    g.buy(step(0, 0));
    expect(g.cost(step(0, 0))).toBe(10);
    expect(g.cost(step(0, 1))).toBe(3);
    g.buy(step(0, 0));
    expect(g.money).toBe(42 - 19);
    expect(g.cost(step(0, 0))).toBe(Infinity);
    expect(() => g.buy(step(0, 0))).toThrow("already at 10");
  });

  it("starts turn 1 with 42, carries money over, and pays income for newly served places only", () => {
    const g = game(pair());
    g.beginTurn();
    expect(g.money).toBe(42);
    g.buy(route(0, 1));
    g.endTurn();
    g.beginTurn();
    // 10001 is newly served and has Gold 7. 10002 was fully served at the start and never pays.
    expect(g.money).toBe(50.35);
  });

  it("counts money in whole twentieths, so 19 incomes of 0.2 add up to exactly 3.8 (R8)", () => {
    // As decimals the total comes to 269.7999999999999.
    const g = game(pair(4)).play((g) => {
      if (g.turn === 1) g.buy(route(0, 1));
    });
    expect(g.income).toBe(0.2);
    expect(g.money).toBe(269.8);
  });

  it("refuses what cannot be paid for, and a second route between two places", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1, yields: 1 },
      { code: "10002", at: 5, people: 1, yields: 1 },
      { code: "10003", at: 43, people: 1, yields: 1 },
    ]);
    const g = game(board, [[0, 1]]);
    g.beginTurn();
    expect(() => g.buy(route(0, 2))).toThrow("not enough money");
    expect(() => g.buy(route(1, 0))).toThrow();
    expect(() => g.buy(route(1, 1))).toThrow();
    expect(g.money).toBe(42);
    expect(g.purchases).toEqual([]);
  });
});

describe("rules 7 to 9: turns, disruptions and the score", () => {
  it("strikes a place for two turns from the turn after its warning", () => {
    // 10001 lives on 10003's surplus, which passes through 10002. 10002 is warned in turn 2.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 4, yields: 2 },
      { code: "10002", at: 3, people: 2, yields: 2 },
      { code: "10003", at: 6, people: 2, yields: 4 },
    ]);
    const routes: [number, number][] = [
      [0, 1],
      [1, 2],
    ];
    const g = game(board, routes, { 2: [1] }).play(() => {});
    expect(g.shares).toHaveLength(20);
    expect(g.shares.slice(0, 6).map((s) => +s.toFixed(9))).toEqual([
      100, 100, 50, 50, 100, 100,
    ]);
    expect(g.score()).toBeCloseTo(95, 9);
  });

  it("lets a route to a struck place be bought; it carries nothing until the disruption ends", () => {
    const g = game(pair(), [], { 1: [1] }).play((turn) => {
      if (turn.turn !== 2) return;
      expect(turn.gain(route(0, 1))).toBe(0);
      turn.buy(route(0, 1));
    });
    expect(g.shares.slice(0, 5).map((s) => +s.toFixed(9))).toEqual([
      70, 30, 30, 100, 100,
    ]);
  });
});
