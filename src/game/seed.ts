// What a seed sets (GAME.md §7 and rule 8): which routes start built and which places are warned in
// each turn. The generator, the order of its draws and the order of the network are the simulation's:
// changing any of them changes every game and every par.
import type { Board } from "./board";
import { NUMBERS, TURNS } from "./numbers";

/** Two places by index, the lower first. */
export type Pair = [number, number];

/** Numbers from 0 up to 1, the same ones for the same start. */
function generator(start: number): () => number {
  let a = start >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One of a seed's separate streams of numbers, so that one kind of draw does not move another. */
function stream(seed: number, which: number): () => number {
  const next = generator(Math.imul(seed, 2654435761) ^ Math.imul(which, 40503));
  next();
  next();
  return next;
}
const ROUTES = 1;
const DISRUPTIONS = 2;

/** What a route costs: its hexes, and 25 more between two landmasses (rule 2). */
export function routeCost(board: Board, a: number, b: number): number {
  const sea = board.places[a].landmass !== board.places[b].landmass;
  return board.distance[a * board.size + b] + (sea ? NUMBERS.seaCrossing : 0);
}

/**
 * R5: the cheapest network that joins every place, in the order its routes are taken, cheapest first.
 * Of two routes at one price, the lower code of the lower end, then of the other end.
 */
export function cheapestNetwork(board: Board): Pair[] {
  const routes: { cost: number; a: number; b: number }[] = [];
  for (let a = 0; a < board.size; a++)
    for (let b = a + 1; b < board.size; b++)
      routes.push({ cost: routeCost(board, a, b), a, b });
  routes.sort((x, y) => x.cost - y.cost || x.a - y.a || x.b - y.b);

  const parent = Array.from({ length: board.size }, (_, i) => i);
  const root = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const network: Pair[] = [];
  for (const { a, b } of routes) {
    if (root(a) === root(b)) continue;
    parent[root(a)] = root(b);
    network.push([a, b]);
  }
  return network;
}

/** The cheapest network's routes that start built. One draw for each, the too-long ones included. */
export function startingRoutes(board: Board, seed: number): Pair[] {
  const next = stream(seed, ROUTES);
  return cheapestNetwork(board).filter(([a, b]) => {
    const drawn = next() < NUMBERS.startingRouteChance;
    const length = board.distance[a * board.size + b];
    return drawn && length <= NUMBERS.startingRouteLength;
  });
}

/**
 * The places warned in each turn, at the turn's number: turns 1 to 19, and nothing at 0. A place
 * warned in turn t is struck in t + 1 and t + 2, and is not drawn again until t + 3.
 */
export function disruptions(board: Board, seed: number): number[][] {
  const next = stream(seed, DISRUPTIONS);
  const hazard = board.places.map((p) => p.hazard);
  const busyUntil = new Int32Array(board.size);
  const list: number[][] = [[]];
  for (let turn = 1; turn < TURNS; turn++) {
    const warned: number[] = [];
    list.push(warned);
    next(); // The simulation draws once a turn for a part of a place; the number is whole, so unused.
    for (let n = 0; n < NUMBERS.warnedEachTurn; n++) {
      let total = 0;
      for (let i = 0; i < board.size; i++)
        if (busyUntil[i] < turn) total += hazard[i];
      let left = next() * total;
      let pick = -1;
      for (let i = 0; i < board.size; i++) {
        if (busyUntil[i] >= turn || hazard[i] === 0) continue;
        pick = i;
        left -= hazard[i];
        if (left < 0) break;
      }
      if (pick < 0) break;
      warned.push(pick);
      busyUntil[pick] = turn + 2;
    }
  }
  return list;
}
