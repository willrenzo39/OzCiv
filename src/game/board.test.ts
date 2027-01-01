// The board's known facts (GAME.md §3 and §9; GAME-TICKETS.md, G1 row 3), on the committed site files.
import { describe, expect, it } from "vitest";
import { siteData } from "../test/site-files";
import { boardFile, makeBoard } from "./board";
import { Game } from "./engine";
import { NUMBERS } from "./numbers";
import { cheapestNetwork } from "./seed";

const file = boardFile(siteData());
const board = makeBoard(file.places);
const named = (name: string) => {
  const place = board.places.find((p) => p.name === name);
  if (!place) throw new Error(`no place named ${name}`);
  return place;
};
const distance = (a: number, b: number) => board.distance[a * board.size + b];

describe("the board from the site's own data", () => {
  it("has 157 places in code order, the capitals under the names in GAME.md's table", () => {
    expect(board.size).toBe(157);
    const codes = board.places.map((p) => p.code);
    expect(codes).toEqual([...codes].sort());
    expect(new Set(codes).size).toBe(157);
    expect(
      board.places.filter((p) => p.capital).map((p) => [p.name, p.code]),
    ).toEqual([
      ["Sydney", "11703"],
      ["Melbourne", "20604"],
      ["Brisbane", "30501"],
      ["Adelaide", "40101"],
      ["Perth", "50302"],
      ["Hobart", "60105"],
      ["Darwin", "70101"],
      ["Canberra", "80105"],
    ]);
  });

  it("leaves off five regions, which hold 5,155 of 27,613,654 people", () => {
    const all = siteData().regions.regions.reduce(
      (sum, r) => sum + Number(r.metrics.population),
      0,
    );
    expect(all).toBe(27_613_654);
    expect(all - board.people).toBe(5_155);
  });

  it("no two places share a hex", () => {
    const hexes = new Set(board.places.map((p) => `${p.q},${p.r}`));
    expect(hexes.size).toBe(157);
  });

  it("adds up to GAME.md's levels, the capitals' rounded averages included", () => {
    expect(board.levels).toEqual([1153, 990, 576]);
    const capitals = board.places.filter((p) => p.capital);
    const levels = [0, 1, 2].map((k) =>
      capitals.reduce((sum, p) => sum + p.yields[k], 0),
    );
    expect(levels).toEqual([32, 37, 55]);
  });

  it("is the mainland and ten Tasmanian places, Kangaroo Island counted as mainland", () => {
    const count = (landmass: string) =>
      board.places.filter((p) => p.landmass === landmass).length;
    expect(count("Mainland")).toBe(147);
    expect(count("Tasmania")).toBe(10);
    expect(named("Fleurieu - Kangaroo Island").landmass).toBe("Mainland");
  });

  it("gives Jervis Bay no Hazard yield", () => {
    expect(named("Jervis Bay").hazard).toBe(0);
  });

  it("serves 31.2% of people and 117 places fully before any route", () => {
    const game = new Game(board, 1, { startingRoutes: [], disruptions: [] });
    expect(game.share().toFixed(1)).toBe("31.2");
    const full = board.places.filter((_, i) => game.isFullyServed(i));
    expect(full).toHaveLength(117);
  });

  it("has a cheapest network of 156 routes and 722 hexes with one sea crossing", () => {
    const network = cheapestNetwork(board);
    expect(network).toHaveLength(156);
    expect(network.reduce((sum, [a, b]) => sum + distance(a, b), 0)).toBe(722);
    const crossings = network.filter(
      ([a, b]) => board.places[a].landmass !== board.places[b].landmass,
    );
    expect(
      crossings.map(([a, b]) => [board.places[a].name, board.places[b].name]),
    ).toEqual([["Gippsland - South West", "West Coast"]]);
    expect(distance(...crossings[0])).toBe(11);
  });

  it("has 435 pairs of places within par's reach, of 12,246", () => {
    let near = 0;
    let all = 0;
    for (let a = 0; a < board.size; a++)
      for (let b = a + 1; b < board.size; b++) {
        all++;
        if (distance(a, b) <= NUMBERS.parRouteLength) near++;
      }
    expect([near, all]).toEqual([435, 12_246]);
  });
});
