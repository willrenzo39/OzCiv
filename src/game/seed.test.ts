// What a seed sets (GAME.md §7; rule 8): the starting routes, with R5's cheapest network, and the
// disruption list.
import { describe, expect, it } from "vitest";
import { madeUpBoard } from "../test/made-up-board";
import { siteData } from "../test/site-files";
import { boardFile, makeBoard } from "./board";
import { cheapestNetwork, disruptions, startingRoutes } from "./seed";

// From 101, because seeds 23 and 50 are to be played unseen (GAME-TICKETS.md, G8).
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 101);

describe("R5: the cheapest network", () => {
  it("gives ties to the lower code of the lower end, then of the other end", () => {
    // Three places one hex from each other: any two of the three routes would join them.
    const at = [
      [0, 0],
      [1, 0],
      [0, 1],
    ];
    const line = madeUpBoard(
      at.map((_, i) => ({ code: `1000${i}`, at: i, people: 1, yields: 1 })),
    );
    const board = makeBoard(
      line.places.map((p, i) => ({ ...p, q: at[i][0], r: at[i][1] })),
    );
    expect(cheapestNetwork(board)).toEqual([
      [0, 1],
      [0, 2],
    ]);
  });

  it("looks at the lower end before the other end", () => {
    // 0-3 and 1-2 are both one hex. By the other end first, 1-2 would be taken first.
    const board = madeUpBoard([
      { code: "10000", at: 0, people: 1, yields: 1 },
      { code: "10001", at: 10, people: 1, yields: 1 },
      { code: "10002", at: 11, people: 1, yields: 1 },
      { code: "10003", at: 1, people: 1, yields: 1 },
    ]);
    expect(cheapestNetwork(board)).toEqual([
      [0, 3],
      [1, 2],
      [1, 3],
    ]);
  });

  it("counts the sea charge in a route's price, and takes the cheapest first", () => {
    // By length alone it would be 0-1 and 1-2, two crossings.
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1, yields: 1 },
      { code: "60001", at: 1, people: 1, yields: 1, landmass: "Tasmania" },
      { code: "70001", at: 4, people: 1, yields: 1 },
    ]);
    expect(cheapestNetwork(board)).toEqual([
      [0, 2],
      [0, 1],
    ]);
  });

  it("measures the 20-hex limit without the sea charge, so a crossing can start built", () => {
    const board = madeUpBoard([
      { code: "10001", at: 0, people: 1, yields: 1 },
      { code: "10002", at: 20, people: 1, yields: 1 },
      { code: "10003", at: 41, people: 1, yields: 1 },
      { code: "60001", at: -11, people: 1, yields: 1, landmass: "Tasmania" },
    ]);
    const built = (a: number, b: number) =>
      SEEDS.filter((seed) =>
        startingRoutes(board, seed).some(([x, y]) => x === a && y === b),
      ).length;
    expect(built(1, 2)).toBe(0); // 21 hexes
    for (const count of [built(0, 1), built(0, 3)]) {
      expect(count).toBeGreaterThan(120); // about three in four of 200
      expect(count).toBeLessThan(180);
    }
  });
});

describe("the starting routes' draws", () => {
  it("are one for each route, the ones over 20 hexes included", () => {
    // The crossing is drawn second. Whether the route before it is 20 hexes or 21 must not move it.
    const crossingBuilt = (at: number) => {
      const board = madeUpBoard([
        { code: "10001", at: 0, people: 1, yields: 1 },
        { code: "10002", at, people: 1, yields: 1 },
        { code: "60001", at: -11, people: 1, yields: 1, landmass: "Tasmania" },
      ]);
      return SEEDS.filter((seed) =>
        startingRoutes(board, seed).some(([, b]) => b === 2),
      );
    };
    expect(crossingBuilt(21)).toEqual(crossingBuilt(20));
  });
});

describe("the disruption list", () => {
  const board = makeBoard(boardFile(siteData()).places);
  const jervisBay = board.places.findIndex((p) => p.name === "Jervis Bay");

  it("warns three places in each of turns 1 to 19, never Jervis Bay, and never one under warning or disruption", () => {
    for (const seed of SEEDS) {
      const list = disruptions(board, seed);
      expect(list).toHaveLength(20);
      expect(list[0]).toEqual([]);
      for (let turn = 1; turn <= 19; turn++) {
        expect(list[turn]).toHaveLength(3);
        expect(list[turn]).not.toContain(jervisBay);
        const last = [list[turn], list[turn - 1], list[turn - 2] ?? []].flat();
        expect(new Set(last).size, `seed ${seed}, turn ${turn}`).toBe(
          last.length,
        );
      }
    }
  });

  it("is the same for the same seed and differs between seeds", () => {
    expect(disruptions(board, 7)).toEqual(disruptions(board, 7));
    expect(disruptions(board, 7)).not.toEqual(disruptions(board, 8));
    expect(startingRoutes(board, 7)).not.toEqual(startingRoutes(board, 8));
  });
});
