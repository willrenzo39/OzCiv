// The plan (GAME-TICKETS.md, G3): what it costs, what it would change, and building it at End turn.
import { describe, expect, it } from "vitest";
import {
  action,
  board,
  expectShares,
  results,
  seed22,
} from "../test/game-results";
import { madeUpBoard, warnings } from "../test/made-up-board";
import { Game, type Action } from "./engine";
import { lookAt, openGame } from "./look";
import {
  endTurnWith,
  lookAtPlan,
  marksOf,
  offerOf,
  type Change,
  type Plan,
} from "./plan";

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

type Rows = typeof seed22.purchases;
const planOf = (rows: Rows, turn: number): Plan =>
  rows.filter((r) => r[0] === turn).map(action);
/** The shares of a game that buys `rows` up to the end of `turn` and nothing after it. */
const sharesUpTo = (seed: number, rows: Rows, turn: number) =>
  new Game(board, seed).play((game) => {
    if (game.turn <= turn) for (const a of planOf(rows, game.turn)) game.buy(a);
  }).shares;

describe("whole games entered as a plan a turn", () => {
  const games = [
    { name: "Renzo's seed 22 game", seed: 22, ...seed22, score: "74.9" },
    ...[22, 8, 5001].map((seed) => {
      const { parPurchases, parShares } = results.seeds.find(
        (s) => s.seed === seed,
      )!;
      const score = parShares.reduce((a, b) => a + b, 0) / 20;
      return {
        name: `par's game on seed ${seed}`,
        seed,
        purchases: parPurchases,
        shares: parShares,
        score: score.toFixed(1),
      };
    }),
  ];
  it.each(games)(
    "$name ends on $score, and each turn's two figures are what then happens",
    ({ seed, purchases, shares, score }) => {
      const game = openGame(board, seed);
      for (let turn = 1; turn <= 20; turn++) {
        const plan = planOf(purchases, turn);
        const seen = lookAtPlan(game, plan);
        const played = sharesUpTo(seed, purchases, turn);
        const idle = sharesUpTo(seed, purchases, turn - 1);
        expect(seen.now.before).toBeCloseTo(idle[turn - 1], 9);
        expect(seen.now.after).toBeCloseTo(played[turn - 1], 9);
        if (turn === 20) expect(seen.next).toBeNull();
        else {
          expect(seen.next!.before).toBeCloseTo(idle[turn], 9);
          expect(seen.next!.after).toBeCloseTo(played[turn], 9);
        }
        endTurnWith(game, plan);
        const { money, moneyIn } = lookAt(game);
        expect(money).toBeCloseTo(seen.left + moneyIn, 9);
      }
      expectShares(game.shares, shares);
      expect(lookAt(game).average!.toFixed(1)).toBe(score);
    },
  );

  it("on turn 7 of the seed 22 game one route alone lowers the share, and the two raise it by 6.8", () => {
    const game = openGame(board, 22);
    for (let turn = 1; turn < 7; turn++)
      endTurnWith(game, planOf(seed22.purchases, turn));
    const pair = planOf(seed22.purchases, 7);
    expect(pair).toHaveLength(2);
    const moves = [[pair[0]], [pair[1]], pair].map((plan) => {
      const { now, next } = lookAtPlan(game, plan);
      return [now, next!].map((e) => (e.after - e.before).toFixed(1));
    });
    // Each pair of figures: this End turn, and the next, when the places now warned are struck.
    expect(moves).toEqual([
      ["0.0", "3.1"],
      ["0.0", "-0.5"],
      ["0.0", "6.8"],
    ]);
  });
});

/** A game on a made-up board, with its first turn begun: 42 in hand. */
function opened(
  places: Parameters<typeof madeUpBoard>[0],
  start: ConstructorParameters<typeof Game>[2] = {},
) {
  const game = new Game(madeUpBoard(places), 1, {
    startingRoutes: [],
    disruptions: warnings(),
    ...start,
  });
  game.beginTurn();
  return game;
}

// Needs are one level a person here. Place 1 has 4 to spare, which place 5 uses until the nearer
// place 2 is joined.
const RIVALS = [
  { code: "1", at: 0, people: 1, yields: 5 },
  { code: "2", at: 2, people: 4, yields: 0 },
  { code: "5", at: 5, people: 5, yields: 1 },
  { code: "9", at: 42, people: 2, yields: 6 },
];
const [SPARE, NEAR, FAR, FILLER] = [0, 1, 2, 3];

describe("what a plan changes", () => {
  it("lists who loses and who gains, even when the share stays the same", () => {
    const game = opened(RIVALS, { startingRoutes: [[SPARE, FAR]] });
    const seen = lookAtPlan(game, [route(NEAR, SPARE)]);
    expect(seen.now.losses).toEqual([
      { place: FAR, before: 1, after: expect.closeTo(0.2, 9) },
    ]);
    expect(seen.now.gains).toEqual([{ place: NEAR, before: 0, after: 1 }]);
    expect(seen.now.after).toBeCloseTo(seen.now.before, 9);
  });

  it("lists the next End turn's losses and gains on their own, and marks a place by both", () => {
    // The place with supply to spare is struck next turn. Until then its route feeds the near one.
    const game = opened(RIVALS, {
      startingRoutes: [[SPARE, FAR]],
      disruptions: warnings({ 1: [SPARE] }),
    });
    const now = lookAtPlan(game, [route(NEAR, SPARE)]);
    expect(now.now.losses.map((c) => c.place)).toEqual([FAR]);
    expect(now.now.gains.map((c) => c.place)).toEqual([NEAR]);
    expect(now.next).toMatchObject({ losses: [], gains: [] });
    expect(marksOf(now)).toMatchObject({ down: [FAR], up: [NEAR] });

    // And the other way: nothing at this End turn, a gain at the next, when the disruption ends.
    for (let turn = 1; turn < 3; turn++) endTurnWith(game, []);
    const next = lookAtPlan(game, [route(NEAR, SPARE)]);
    expect(next.now).toMatchObject({ losses: [], gains: [] });
    expect(next.next!.losses).toEqual([
      { place: FAR, before: 1, after: expect.closeTo(0.2, 9) },
    ]);
    expect(next.next!.gains).toEqual([{ place: NEAR, before: 0, after: 1 }]);
    expect(marksOf(next)).toMatchObject({ down: [FAR], up: [NEAR] });
  });

  it("marks a place that loses at one End turn and gains at the other as losing", () => {
    const change = (place: number): Change => ({ place, before: 0, after: 1 });
    const none = { before: 0, after: 0, losses: [], gains: [] };
    const empty = { items: [], total: 0, left: 0 };
    const [a, b, c] = [change(4), change(2), change(7)];
    expect(
      marksOf({
        ...empty,
        now: { ...none, losses: [a], gains: [b] },
        next: { ...none, losses: [b], gains: [a, c] },
      }),
    ).toMatchObject({ down: [4, 2], up: [7] });
    expect(
      marksOf({ ...empty, now: { ...none, gains: [a] }, next: null }),
    ).toMatchObject({ down: [], up: [4] });
  });

  it("counts a place as changed from one person, and not under it (R6)", () => {
    // Needs are two levels a person, so each step serves half a person more.
    const game = opened([
      { code: "1", at: 0, people: 4, yields: [0, 8, 8] },
      { code: "9", at: 42, people: 6, yields: [20, 12, 12] },
    ]);
    const one = lookAtPlan(game, [step(0, 0)]);
    expect(one.now.after).toBeGreaterThan(one.now.before);
    expect(one.now.gains).toEqual([]);
    expect(lookAtPlan(game, [step(0, 0), step(0, 0)]).now.gains).toEqual([
      { place: 0, before: 0, after: 0.25 },
    ]);
  });

  it("puts the biggest change in people first at both End turns, over a whole game", () => {
    const game = openGame(board, 22);
    const lost = [0, 0];
    for (let turn = 1; turn <= 20; turn++) {
      const plan = planOf(seed22.purchases, turn);
      const seen = lookAtPlan(game, plan);
      const without = game.copy();
      const bought = game.copy();
      for (const a of plan) bought.buy(a);
      [seen.now, seen.next].forEach((shown, later) => {
        if (!shown) return;
        if (later)
          for (const played of [without, bought]) {
            played.endTurn();
            played.beginTurn();
          }
        const people = board.places.map(
          (p, i) => p.people * (bought.served(i) - without.served(i)),
        );
        const sorted = (sign: number) =>
          [...people.keys()]
            .filter((i) => sign * people[i] >= 1)
            .sort((a, b) => sign * (people[b] - people[a]))
            .map((place) => ({
              place,
              before: without.served(place),
              after: bought.served(place),
            }));
        expect(shown.losses).toEqual(sorted(-1));
        expect(shown.gains).toEqual(sorted(1));
        lost[later] += shown.losses.length;
      });
      endTurnWith(game, plan);
    }
    expect(Math.min(...lost)).toBeGreaterThan(0);
  });

  it("gives the map its routes, and each place with steps once", () => {
    const game = opened(RIVALS);
    const plan = [step(FAR, 1), route(SPARE, NEAR), step(FAR, 0)];
    const { routes, steps } = marksOf(lookAtPlan(game, plan));
    expect(routes).toEqual([plan[1]]);
    expect(steps).toEqual([FAR]);
  });

  it("is tried on a copy that has the game's money, income and everything the screen shows", () => {
    const game = openGame(board, 22);
    for (let turn = 1; turn < 7; turn++)
      endTurnWith(game, planOf(seed22.purchases, turn));
    expect(game.income).toBeGreaterThan(0);
    expect(lookAt(game.copy())).toEqual(lookAt(game));
  });

  it("leaves the game as it is: nothing is built, paid or played on", () => {
    const game = openGame(board, 22);
    for (let turn = 1; turn < 7; turn++)
      endTurnWith(game, planOf(seed22.purchases, turn));
    const before = lookAt(game);
    lookAtPlan(game, planOf(seed22.purchases, 7));
    expect(lookAt(game)).toEqual(before);
    expect(game.purchases.some((p) => p.turn === 7)).toBe(false);
  });
});

describe("what a plan costs", () => {
  const offer = (game: Game, plan: Plan, wanted: Action) =>
    offerOf(game.board, lookAt(game), lookAtPlan(game, plan), wanted);

  it("can take all the money in hand and no more", () => {
    const game = opened(RIVALS);
    expect(game.money).toBe(42);
    expect(offer(game, [], route(SPARE, FILLER))).toEqual({
      cost: 42,
      state: "open",
    });
    expect(lookAtPlan(game, [route(SPARE, FILLER)]).left).toBe(0);
    const some = [step(NEAR, 0)];
    expect(offer(game, some, route(SPARE, FILLER)).state).toBe("too dear");
    expect(() => lookAtPlan(game, [...some, route(SPARE, FILLER)])).toThrow(
      "not enough money",
    );
  });

  it("charges each step on one game yield more than the last, in whatever order they are taken out", () => {
    const game = opened(RIVALS);
    const costs = (plan: Plan) =>
      lookAtPlan(game, plan).items.map((item) => item.cost);
    const plan = [step(FAR, 1), route(SPARE, NEAR), step(FAR, 1)];
    expect(costs(plan)).toEqual([2, 2, 3]);
    expect(lookAtPlan(game, plan)).toMatchObject({ total: 7, left: 35 });
    expect(offer(game, plan, step(FAR, 1)).cost).toBe(4);
    expect(offer(game, plan, step(FAR, 2)).cost).toBe(2);
    expect(costs(plan.slice(1))).toEqual([2, 2]);
    expect(offer(game, plan.slice(1), step(FAR, 1)).cost).toBe(3);
  });

  it("lets anything be taken out again", () => {
    const game = openGame(board, 22);
    const plan = planOf(seed22.purchases, 1);
    const { total } = lookAtPlan(game, plan);
    plan.forEach((out, i) => {
      const rest = lookAtPlan(game, plan.toSpliced(i, 1));
      expect(rest.total).toBe(total - game.cost(out));
      expect(rest.left).toBe(game.money - rest.total);
    });
    const none = lookAtPlan(game, []);
    expect(none).toMatchObject({ items: [], total: 0, left: game.money });
    for (const shown of [none.now, none.next!])
      expect([shown.losses, shown.gains]).toEqual([[], []]);
    expect(none.now.after).toBe(none.now.before);
    expect(none.next!.after).toBe(none.next!.before);
  });

  it("offers nothing once the game is over, whatever money is left", () => {
    const game = openGame(board, 101);
    for (let turn = 1; turn < 20; turn++) endTurnWith(game, []);
    const to = board.places.findIndex(
      (_, i) =>
        i > 0 && !game.routes().some((r) => r.includes(0) && r.includes(i)),
    );
    const actions = [step(0, 0), route(0, to)];
    const stateOf = (action: Action) =>
      offerOf(board, lookAt(game), lookAtPlan(game, []), action).state;
    expect(actions.map(stateOf)).toEqual(["open", "open"]);
    endTurnWith(game, []);
    expect(lookAt(game).over).toBe(true);
    expect(actions.map(stateOf)).toEqual(["over", "over"]);
  });

  it("offers no route twice, from either end, and no step past 10", () => {
    const game = opened(
      [{ ...RIVALS[0], yields: [9, 5, 5] }, ...RIVALS.slice(1)],
      { startingRoutes: [[SPARE, FAR]] },
    );
    expect(offer(game, [], route(FAR, SPARE)).state).toBe("built");
    const plan = [route(SPARE, NEAR), step(SPARE, 0)];
    expect(offer(game, plan, route(NEAR, SPARE)).state).toBe("planned");
    expect(offer(game, [], step(SPARE, 0))).toEqual({
      cost: 10,
      state: "open",
    });
    expect(offer(game, plan, step(SPARE, 0)).state).toBe("top");
  });
});

describe("a route to a struck place", () => {
  it("can be bought, and carries nothing until the disruption ends", () => {
    // The place with supply to spare is warned on turn 1, so it is struck on turns 2 and 3.
    const game = opened(RIVALS, { disruptions: warnings({ 1: [SPARE] }) });
    endTurnWith(game, []);
    const plan = [route(NEAR, SPARE)];
    const seen = lookAtPlan(game, plan);
    expect(seen).toMatchObject({
      total: 2,
      now: { gains: [], losses: [] },
      next: { gains: [], losses: [] },
    });
    expect(seen.now.after).toBe(seen.now.before);
    expect(seen.next!.after).toBe(seen.next!.before);
    endTurnWith(game, plan);
    expect(lookAt(game).routes).toEqual([
      { from: SPARE, to: NEAR, inUse: false },
    ]);
    expect(lookAt(game).places[NEAR].served).toBe(0);
    endTurnWith(game, []);
    expect(lookAt(game).routes[0].inUse).toBe(true);
    expect(lookAt(game).places[NEAR].served).toBe(1);
  });
});
