// Par (GAME.md §6): the score of a simple built-in planner on the same seed under the same rules. It
// buys the single action that serves the most people more for its cost, again and again, and never
// looks more than one action or one turn ahead.
import { SUPPLIES, type Board, type Supply } from "./board";
import { Game, type Action } from "./engine";
import { NUMBERS } from "./numbers";
import { routeCost } from "./seed";

/** R6: a gain of less than one person counts as none. */
const LEAST_GAIN = 1;
/** Two ratios this near each other, as a part of the larger, are a tie. */
const SAME_RATIO = 1e-9;

type Candidate = {
  action: Action;
  /** The places whose networks the gain depends on, the lower code first. */
  ends: [number, number];
};
type Priced = { candidate: Candidate; cost: number; ratio: number };

/**
 * Every investing step, and every route up to 5 hexes (R3). In the order of R4's last ties, because
 * `better` keeps the earlier of two that it cannot tell apart: steps before routes, a step by place
 * and then Food, Production, Science, and a route by cost, its lower end and its other end, which is
 * also the simulation's order.
 */
function shortlist(board: Board): Candidate[] {
  const steps: Candidate[] = board.places.flatMap((_, place) =>
    SUPPLIES.map((_, k) => ({
      action: { kind: "step", place, supply: k as Supply },
      ends: [place, place],
    })),
  );
  const routes: { candidate: Candidate; cost: number }[] = [];
  for (let from = 0; from < board.size; from++)
    for (let to = from + 1; to < board.size; to++)
      if (board.distance[from * board.size + to] <= NUMBERS.parRouteLength)
        routes.push({
          candidate: { action: { kind: "route", from, to }, ends: [from, to] },
          cost: routeCost(board, from, to),
        });
  routes.sort(
    (x, y) =>
      x.cost - y.cost ||
      x.candidate.ends[0] - y.candidate.ends[0] ||
      x.candidate.ends[1] - y.candidate.ends[1],
  );
  return [...steps, ...routes.map((route) => route.candidate)];
}

/** R4: the better ratio, then the cheaper action, then the lower place code. */
function better(a: Priced, b: Priced | null): boolean {
  if (!b) return true;
  const same = SAME_RATIO * Math.max(a.ratio, b.ratio);
  if (a.ratio > b.ratio + same) return true;
  if (a.ratio < b.ratio - same) return false;
  if (a.cost !== b.cost) return a.cost < b.cost;
  return a.candidate.ends[0] < b.candidate.ends[0];
}

/** The planner's turn: buys the best action it can afford until nothing serves anyone more. */
export function planTurn(game: Game): void {
  const candidates = shortlist(game.board);
  // A gain stays the same until one of its networks changes.
  const gains = candidates.map(() => ({ a: 0, b: 0, gain: 0 }));
  const gainOf = (i: number): number => {
    const { action, ends } = candidates[i];
    const kept = gains[i];
    const a = game.networkVersion(ends[0]);
    const b = game.networkVersion(ends[1]);
    if (kept.a !== a || kept.b !== b)
      gains[i] = { a, b, gain: game.gain(action) };
    return gains[i].gain;
  };
  for (;;) {
    let best: Priced | null = null;
    for (let i = 0; i < candidates.length; i++) {
      const candidate = candidates[i];
      const cost = game.cost(candidate.action);
      if (cost > game.money) continue;
      const gain = gainOf(i);
      if (gain < LEAST_GAIN) continue;
      const priced = { candidate, cost, ratio: gain / cost };
      if (better(priced, best)) best = priced;
    }
    if (!best) return;
    game.buy(best.candidate.action);
  }
}

/** The planner's whole game on a seed. Its score is par. */
export function playPar(board: Board, seed: number): Game {
  return new Game(board, seed).play(planTurn);
}
