// The game's address (GAME.md §8 and R7): /play?seed=22&v=1, and a bare /play.
import { describe, expect, it } from "vitest";
import { gameAddress, randomSeed, readAddress } from "./address";

describe("the game's address", () => {
  it("reads the seed and the game version", () => {
    expect(readAddress("?seed=22&v=1")).toEqual({ seed: 22, version: 1 });
    expect(readAddress("?v=3&seed=9999")).toEqual({ seed: 9999, version: 3 });
  });

  it("reads a missing version as null", () => {
    expect(readAddress("?seed=22")).toEqual({ seed: 22, version: null });
  });

  it("has no seed when there is none, or it is not a whole number from 1 to 9,999", () => {
    for (const search of [
      "",
      "?v=1",
      "?seed=",
      "?seed=0",
      "?seed=-4",
      "?seed=2.5",
      "?seed=1e3",
      "?seed=10000",
      "?seed=abc",
      "?seed=%3Cscript%3E",
    ])
      expect(readAddress(search).seed, search).toBeNull();
  });

  it("writes the address under the current version", () => {
    expect(gameAddress(22)).toBe("/play?seed=22&v=1");
  });

  it("picks a seed from 1 to 9,999", () => {
    expect(randomSeed(() => 0)).toBe(1);
    expect(randomSeed(() => 0.999999999)).toBe(9999);
  });
});
