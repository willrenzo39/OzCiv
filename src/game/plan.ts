// The plan (GAME.md §8, S2, S3 and S5): what the player has picked this turn and not yet paid for.
// It is a list of actions that the page keeps beside the game. `lookAtPlan` carries it out on a copy
// and reads off what it costs and changes, and `endTurnWith` builds and pays for all of it.
import type { Board } from "./board";
import type { Action, Game } from "./engine";
import { endTurn, type Look } from "./look";
import { LEAST_PEOPLE, stepCost, TURNS } from "./numbers";
import { routeCost } from "./seed";

export type Plan = readonly Action[];

/** A share or a place's served level, without the plan and with it. */
export type Effect = { before: number; after: number };

/** A place the plan changes, with the part of its people served, 0 to 1. */
export type Change = Effect & { place: number };

/** What the plan changes at one End turn: the share, in percent, and the places. */
export type EndTurnEffect = Effect & {
  /** The places with fewer people served, and with more; the most people first. */
  losses: readonly Change[];
  gains: readonly Change[];
};

export type PlanLook = {
  /** In the order picked. A second step on one game yield costs more than the first. */
  items: readonly { action: Action; cost: number }[];
  total: number;
  /** The money in hand that the plan leaves. */
  left: number;
  /** This End turn. */
  now: EndTurnEffect;
  /** And the next one if nothing more is bought; null on turn 20, which has none. */
  next: EndTurnEffect | null;
};

/** How two games on one board differ at the End turn both have reached. */
function compare(without: Game, withIt: Game): EndTurnEffect {
  const changes: (Change & { people: number })[] = [];
  without.board.places.forEach(({ people }, place) => {
    const [before, after] = [without.served(place), withIt.served(place)];
    const moved = people * (after - before);
    if (Math.abs(moved) >= LEAST_PEOPLE)
      changes.push({ place, before, after, people: moved });
  });
  const listed = (sign: 1 | -1): Change[] =>
    changes
      .filter(({ people }) => sign * people > 0)
      .sort((a, b) => sign * (b.people - a.people) || a.place - b.place)
      .map(({ place, before, after }) => ({ place, before, after }));
  return {
    before: without.share(),
    after: withIt.share(),
    losses: listed(-1),
    gains: listed(1),
  };
}

/** What the plan costs and changes. Throws if it costs more than the money in hand. */
export function lookAtPlan(game: Game, plan: Plan): PlanLook {
  const without = game.copy();
  const withIt = game.copy();
  const items = plan.map((action) => {
    const cost = withIt.cost(action);
    withIt.buy(action);
    return { action, cost };
  });
  const left = withIt.money;
  const now = compare(without, withIt);
  let next: EndTurnEffect | null = null;
  if (game.turn < TURNS) {
    for (const copy of [without, withIt]) {
      copy.endTurn();
      copy.beginTurn();
    }
    next = compare(without, withIt);
  }
  const total = items.reduce((sum, { cost }) => sum + cost, 0);
  return { items, total, left, now, next };
}

/** What the map draws of a plan. */
export type PlanMarks = {
  routes: readonly Ends[];
  /** The places with an investing step planned. */
  steps: readonly number[];
  /** Down for a place that loses at either End turn, and otherwise up if it gains at either. */
  down: readonly number[];
  up: readonly number[];
};

export function marksOf({ items, now, next }: PlanLook): PlanMarks {
  const actions = items.map(({ action }) => action);
  const places = (which: "losses" | "gains") => [
    ...new Set(
      [now, next].flatMap((e) => e?.[which] ?? []).map((c) => c.place),
    ),
  ];
  const down = places("losses");
  return {
    routes: actions.filter((a) => a.kind === "route"),
    steps: [
      ...new Set(actions.flatMap((a) => (a.kind === "step" ? [a.place] : []))),
    ],
    down,
    up: places("gains").filter((i) => !down.includes(i)),
  };
}

/** Rule 7: builds and pays for the plan, ends the turn and begins the next. */
export function endTurnWith(game: Game, plan: Plan): void {
  for (const action of plan) game.buy(action);
  endTurn(game);
}

/** What an action would cost on top of the plan, and whether it can join it. */
export type Offer = {
  cost: number;
  /**
   * "built" and "planned" are a route there is already; "top" is a game yield at 10; "over" is a game
   * with no End turn left to build it.
   */
  state: "open" | "built" | "planned" | "top" | "too dear" | "over";
};

/** Two actions that build one route, or raise one game yield. */
export function sameAction(a: Action, b: Action): boolean {
  if (a.kind === "step")
    return b.kind === "step" && a.place === b.place && a.supply === b.supply;
  return b.kind === "route" && sameEnds(a, b);
}

type Ends = { from: number; to: number };
const sameEnds = (a: Ends, b: Ends) =>
  (a.from === b.from && a.to === b.to) || (a.from === b.to && a.to === b.from);

export function offerOf(
  board: Board,
  look: Look,
  plan: PlanLook,
  action: Action,
): Offer {
  const planned = plan.items.filter((item) => sameAction(item.action, action));
  const affordable = (cost: number) => {
    if (look.over) return "over";
    return cost > plan.left ? "too dear" : "open";
  };
  if (action.kind === "route") {
    const cost = routeCost(board, action.from, action.to);
    if (look.routes.some((route) => sameEnds(route, action)))
      return { cost, state: "built" };
    if (planned.length > 0) return { cost, state: "planned" };
    return { cost, state: affordable(cost) };
  }
  const level = look.places[action.place].levels[action.supply];
  const cost = stepCost(level + planned.length);
  if (cost === Infinity) return { cost, state: "top" };
  return { cost, state: affordable(cost) };
}
