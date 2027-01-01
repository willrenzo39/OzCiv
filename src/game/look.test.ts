// What the screen is told about a game (GAME-TICKETS.md, G2), and rule 7's order of a turn.
import { describe, expect, it } from "vitest";
import { board, expectShares, results } from "../test/game-results";
import { madeUpBoard } from "../test/made-up-board";
import { SUPPLIES, type Supply } from "./board";
import { Game } from "./engine";
import {
  averageAfter,
  endTurn,
  levelText,
  lookAt,
  moneyText,
  openGame,
  outcome,
  shareText,
} from "./look";

const SUPPLY_INDEXES = SUPPLIES.map((_, k) => k as Supply);

describe("twenty turns of doing nothing", () => {
  it.each(results.seeds)(
    "seed $seed: every share, every struck and warned place, and the score are the file's",
    (expected) => {
      const game = openGame(board, expected.seed);
      const codes = (places: readonly number[]) =>
        places.map((i) => board.places[i].code).sort();
      const warnedIn = (turn: number) => expected.disruptions[turn - 1] ?? [];
      const shares: number[] = [];
      for (let turn = 1; turn <= 20; turn++) {
        const look = lookAt(game);
        expect(look.turn).toBe(turn);
        expect(look.over).toBe(false);
        expect(codes(look.newlyStruck)).toEqual([...warnedIn(turn - 1)].sort());
        expect(codes(look.stillStruck)).toEqual([...warnedIn(turn - 2)].sort());
        expect(codes(look.warned)).toEqual([...warnedIn(turn)].sort());
        endTurn(game);
        shares.push(lookAt(game).last!.share);
      }
      expectShares(shares, expected.idleShares);
      const look = lookAt(game);
      expect(look.over).toBe(true);
      expect(look.turn).toBe(20);
      expect(look.average).toBeCloseTo(
        expected.idleShares.reduce((a, b) => a + b, 0) / 20,
        9,
      );
      // Past the end, End turn does nothing.
      endTurn(game);
      expect(game.shares).toHaveLength(20);
    },
  );
});

describe("a place as the screen shows it", () => {
  it("has the engine's need met, game yields and costs, for all 157 places", () => {
    const game = openGame(board, 22);
    for (let turn = 1; turn < 5; turn++) endTurn(game);
    const { places } = lookAt(game);
    expect(places).toHaveLength(157);
    places.forEach((place, i) => {
      expect(place.served).toBe(game.served(i));
      expect(place.full).toBe(game.isFullyServed(i));
      for (const k of SUPPLY_INDEXES) {
        expect(place.levels[k]).toBe(board.places[i].yields[k]);
        expect(place.costs[k]).toBe(
          game.cost({ kind: "step", place: i, supply: k }),
        );
      }
      if (!place.struck)
        expect(Math.min(...place.needMet)).toBe(game.served(i));
      expect(place.holdsBack.length > 0).toBe(!place.full && !place.struck);
    });
    expect(places.some((p) => p.struck)).toBe(true);
  });

  // Needs are exactly one level a person here (made-up-board.ts).
  const small = madeUpBoard([
    { code: "1", at: 0, people: 4, yields: [2, 4, 2] },
    { code: "2", at: 2, people: 1, yields: [1, 1, 1] },
    { code: "9", at: 500, people: 5, yields: [7, 5, 7] },
  ]);
  const start = { startingRoutes: [[0, 1]] as [number, number][] };

  it("names every supply that holds it back, and none once it is fully served", () => {
    const game = new Game(small, 1, { ...start, disruptions: [] });
    game.beginTurn();
    const [first, second] = lookAt(game).places;
    expect(first).toMatchObject({
      served: 0.5,
      full: false,
      needMet: [0.5, 1, 0.5],
      holdsBack: [0, 2],
    });
    expect(second).toMatchObject({ served: 1, full: true, holdsBack: [] });
  });

  it("keeps Food, Production and Science apart", () => {
    const uneven = madeUpBoard([
      { code: "1", at: 0, people: 4, yields: [1, 2, 3] },
      { code: "9", at: 500, people: 6, yields: [9, 8, 7] },
    ]);
    const game = new Game(uneven, 1, { startingRoutes: [], disruptions: [] });
    game.beginTurn();
    expect(lookAt(game).places[0]).toMatchObject({
      needMet: [0.25, 0.5, 0.75],
      levels: [1, 2, 3],
      holdsBack: [0],
    });
  });

  it("marks a struck place, and its routes as out of use, for two turns after the warning", () => {
    const game = new Game(small, 1, { ...start, disruptions: [[], [1]] });
    game.beginTurn();
    const seen = [];
    for (let turn = 1; turn <= 4; turn++) {
      const look = lookAt(game);
      const { warned, struck } = look.places[1];
      seen.push({ warned, struck, inUse: look.routes[0].inUse });
      endTurn(game);
    }
    expect(seen).toEqual([
      { warned: true, struck: false, inUse: true },
      { warned: false, struck: true, inUse: false },
      { warned: false, struck: true, inUse: false },
      { warned: false, struck: false, inUse: true },
    ]);
  });

  it("lists a route once it is bought", () => {
    const game = new Game(small, 1, { ...start, disruptions: [] });
    game.money = 1000;
    game.beginTurn();
    game.buy({ kind: "route", from: 2, to: 0 });
    expect(lookAt(game).routes).toEqual([
      { from: 0, to: 1, inUse: true },
      { from: 0, to: 2, inUse: true },
    ]);
  });
});

describe("a turn's money and share", () => {
  it("has no last turn and no average on turn 1, and 42 to spend", () => {
    const look = lookAt(openGame(board, 22));
    expect(look).toMatchObject({ last: null, average: null, money: 42 });
    expect(look.moneyIn).toBe(12);
  });

  it("gives the last share with its change, the first against the starting share", () => {
    const game = openGame(board, 22);
    endTurn(game);
    const { share, change } = lookAt(game).last!;
    expect(share).toBe(game.shares[0]);
    expect(change).toBeCloseTo(
      Number(shareText(share)) - Number(shareText(game.startingShare)),
      9,
    );
  });

  // Rounded from the exact shares, turn 13 read "no change" after 44.7 and 44.8, and turn 6 0.2.
  it("counts the change between the shares as they are shown (R9)", () => {
    const game = openGame(board, 22);
    const shown: string[] = [];
    const changes: string[] = [];
    while (!lookAt(game).over) {
      endTurn(game);
      const { share, change } = lookAt(game).last!;
      shown.push(shareText(share));
      changes.push(shareText(change));
    }
    expect([shown[4], shown[5], changes[5]]).toEqual(["45.4", "45.7", "0.3"]);
    expect([shown[11], shown[12], changes[12]]).toEqual([
      "44.7",
      "44.8",
      "0.1",
    ]);
    changes.slice(1).forEach((change, i) => {
      expect(Number(change)).toBeCloseTo(
        Number(shown[i + 1]) - Number(shown[i]),
        9,
      );
    });
  });
});

describe("the numbers as they are written", () => {
  it("writes money in twentieths, without rounding error or spare zeros", () => {
    expect(moneyText(2.9999999999999964)).toBe("3");
    expect(moneyText(14.7)).toBe("14.7");
    expect(moneyText(12.050000000000001)).toBe("12.05");
    expect(moneyText(-1e-15)).toBe("0");
  });

  it("writes 100% only for a place that is fully served, and 0% only for nobody", () => {
    expect(levelText(1)).toBe("100%");
    expect(levelText(0.9996)).toBe("99%");
    expect(levelText(0.474)).toBe("47%");
    expect(levelText(0.001)).toBe("1%");
    expect(levelText(0)).toBe("0%");
  });

  it("averages the first turns only, and nothing before the first", () => {
    expect(averageAfter([10, 20, 60], 2)).toBe(15);
    expect(averageAfter([10, 20, 60], 0)).toBeNull();
  });

  it("decides the game by the shown scores: an equal one matches par", () => {
    expect(shareText(71.96)).toBe("72.0");
    expect(outcome(72.04, 71.96)).toBe("matched");
    expect(outcome(72.06, 72.04)).toBe("won");
    expect(outcome(71.9, 72)).toBe("below");
  });
});
