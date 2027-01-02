// Par's planner (GAME.md §6): R4's ties and R6's line, on hand-made boards. People are in thousands,
// so one level serves 1,000 people and every gain here is far above one person, but for R6's own test.
import { describe, expect, it } from "vitest";
import { madeUpBoard, warnings } from "../test/made-up-board";
import type { Board } from "./board";
import { Game } from "./engine";
import { planTurn } from "./par";

const FAR = { code: "90001", at: 1000 };

/** What par buys in turn 1, by code. */
function firstTurn(board: Board, startingRoutes: [number, number][] = []) {
  const game = new Game(board, 1, { startingRoutes, disruptions: warnings() });
  game.beginTurn();
  planTurn(game);
  const code = (i: number) => board.places[i].code;
  return game.purchases.map(({ action }) =>
    action.kind === "route"
      ? `route ${code(action.from)} ${code(action.to)}`
      : `step ${code(action.place)} ${["food", "production", "science"][action.supply]}`,
  );
}

describe("R4: par's ties", () => {
  it("takes the cheaper of two actions at the same ratio, whatever their codes", () => {
    // The route costs 4 and serves 2,000; 10003's step costs 2 and serves 1,000.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1000, yields: [3, 1, 1] },
      { code: "10002", at: 4, people: 6000, yields: [4, 6, 6] },
      { code: "10003", at: 50, people: 2000, yields: [1, 2, 2] },
      { ...FAR, people: 1000, yields: [2, 1, 1] },
    ]);
    expect(firstTurn(board).slice(0, 2)).toEqual([
      "step 10003 food",
      "route 10001 10002",
    ]);
  });

  it("then the lower place code", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 5000, yields: [4, 5, 5] },
      { code: "10002", at: 50, people: 5000, yields: [4, 5, 5] },
      { ...FAR, people: 1000, yields: [3, 1, 1] },
    ]);
    expect(firstTurn(board)).toEqual(["step 10001 food", "step 10002 food"]);
  });

  it("the lower place code being a route's lower end, against a step elsewhere", () => {
    // Both cost 4 and serve 1,000. Steps are looked at first, so only the code puts the route first.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1000, yields: [2, 1, 1] },
      { code: "10002", at: 4, people: 5000, yields: [4, 5, 5] },
      { code: "10003", at: 50, people: 5000, yields: [3, 5, 5] },
      { ...FAR, people: 1000, yields: [3, 1, 1] },
    ]);
    expect(firstTurn(board).slice(0, 2)).toEqual([
      "route 10001 10002",
      "step 10003 food",
    ]);
  });

  it("then, of two routes from the same lower end, the one whose other end has the lower code", () => {
    // 10003 has more people, which does not count here (R4's turned-down reading).
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 5000, yields: [4, 5, 5] },
      { code: "10002", at: 3, people: 1000, yields: [2, 1, 1] },
      { code: "10003", at: -3, people: 2000, yields: [3, 2, 2] },
      { ...FAR, people: 1000, yields: [0, 1, 1] },
    ]);
    // FAR has no Food at all: its own step, at cost 1, comes first and is not what is tested.
    expect(firstTurn(board)).toEqual(["step 90001 food", "route 10001 10002"]);
  });

  it("then an investing step before a route", () => {
    // Both cost 4, serve 1,000 and have 10001 as their lower code.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 5000, yields: [3, 5, 5] },
      { code: "10002", at: 4, people: 1000, yields: [2, 1, 1] },
      { ...FAR, people: 1000, yields: [2, 1, 1] },
    ]);
    expect(firstTurn(board)).toEqual(["step 10001 food", "route 10001 10002"]);
  });

  it("then Food before Production before Science", () => {
    // 10001 feeds three places, each short of a different supply.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1000, yields: 1 },
      { code: "10002", at: 1, people: 5000, yields: [5, 5, 3] },
      { code: "10003", at: 2, people: 5000, yields: [5, 3, 5] },
      { code: "10004", at: 3, people: 5000, yields: [3, 5, 5] },
      { ...FAR, people: 1000, yields: 3 },
    ]);
    const routes: [number, number][] = [
      [0, 1],
      [0, 2],
      [0, 3],
    ];
    expect(firstTurn(board, routes).slice(0, 3)).toEqual([
      "step 10001 food",
      "step 10001 production",
      "step 10001 science",
    ]);
  });
});

describe("R6: a gain of less than one person counts as none", () => {
  it("leaves a step that serves half a person more", () => {
    // Two levels a person: the step takes one person from half served to fully served.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1, yields: [1, 2, 2] },
      { ...FAR, people: 1, yields: [3, 2, 2] },
    ]);
    expect(firstTurn(board)).toEqual([]);
  });

  it("draws the line at one person: 0.99 is none and 1.01 is a gain", () => {
    // A level serves the board's people over its 100 levels. 10001 is short of Food alone; the far
    // place is a little short too, but its levels are past 10 and it cannot be raised.
    const board = (people: number, production: number) =>
      madeUpBoard([
        {
          code: "10001",
          at: 0,
          people: 4,
          yields: [1, production, production],
        },
        {
          ...FAR,
          people: people - 4,
          yields: [99, 100 - production, 100 - production],
        },
      ]);
    expect(firstTurn(board(99, 5))).toEqual([]);
    // The third step would serve 0.97 of a person: 10001 needs a little under 4 levels.
    expect(firstTurn(board(101, 4))).toEqual([
      "step 10001 food",
      "step 10001 food",
    ]);
  });

  it("buys a step that serves two people more", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 4, yields: [1, 2, 2] },
      { ...FAR, people: 4, yields: [3, 2, 2] },
    ]);
    expect(firstTurn(board)).toEqual(["step 10001 food"]);
  });
});

describe("R8: money in whole twentieths", () => {
  it("buys a step that costs exactly the money it holds, after five incomes of 0.2", () => {
    // 10001's one step makes it newly served, and its Gold 4 pays 0.2 from turn 2. The other four want
    // Food more than par can pay for, so it spends all it can each turn. By turn 6 it has had 42, five
    // times 12 and five times 0.2. Added up as decimals, 6.9999999999999964 is left for a step that costs 7.
    const hungry = {
      people: 10_000,
      yields: [1, 10, 10] as [number, number, number],
    };
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 2000, yields: [1, 2, 2], gold: 4 },
      { code: "10002", at: 20, ...hungry },
      { code: "10003", at: 40, ...hungry },
      { code: "10004", at: 60, ...hungry },
      { code: "10005", at: 80, ...hungry },
      { ...FAR, people: 1000, yields: [38, 1, 1] },
    ]);
    const game = new Game(board, 1, {
      startingRoutes: [],
      disruptions: warnings(),
    });
    while (game.turn < 6) {
      game.beginTurn();
      planTurn(game);
      if (game.turn < 6) game.endTurn();
    }
    // The last step takes 10004 from level 6 to 7.
    expect([1, 2, 3, 4].map((place) => game.level(place, 0))).toEqual([
      7, 7, 7, 6,
    ]);
    expect(game.money).toBe(0);
  });
});

describe("par's shortlist", () => {
  it("holds routes of 5 hexes and none of 6", () => {
    const board = (at: number) =>
      madeUpBoard([
        { code: "10001", at: 0, people: 10_000, yields: [10, 9, 10] },
        { code: "10002", at, people: 1000, yields: [1, 2, 1] },
      ]);
    expect(firstTurn(board(5))).toEqual(["route 10001 10002"]);
    expect(firstTurn(board(6))).toEqual(["step 10001 production"]);
  });

  it("keeps its money when nothing serves anyone more", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1000, yields: 1 },
      { code: "10002", at: 1, people: 1000, yields: 1 },
    ]);
    const game = new Game(board, 1, {
      startingRoutes: [],
      disruptions: warnings(),
    }).play(planTurn);
    expect(game.purchases).toEqual([]);
    expect(game.money).toBe(30 + 20 * 12);
  });
});
