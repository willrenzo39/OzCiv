// What the page shows of a game (GAME.md §8): `lookAt` reads everything off it at one moment, so the
// screen never holds the game itself. Also rule 7's order of a turn, which Game does not guard, and
// how the game's numbers are written.
import type { Board, Supply } from "./board";
import { Game } from "./engine";
import { NUMBERS, TURNS } from "./numbers";

type Three = readonly [number, number, number];

export type PlaceLook = {
  /** The part of its people who are served, 0 to 1. */
  served: number;
  full: boolean;
  struck: boolean;
  warned: boolean;
  /** For Food, Production and Science: the part of its need that is met, 0 to 1. */
  needMet: Three;
  /** Its game yields. */
  levels: Three;
  /** What raising each by 1 costs; Infinity at the highest. */
  costs: Three;
  /** The supplies its served level comes from; none if it is fully served or struck. */
  holdsBack: readonly Supply[];
};

export type Look = {
  turn: number;
  /** Turn 20 has ended. */
  over: boolean;
  money: number;
  /** What this turn brought. */
  moneyIn: number;
  startingShare: number;
  /** The last End turn's share, and how far the share shown moved, in percent; null before the first. */
  last: { share: number; change: number } | null;
  /** The player's average so far; null before the first End turn. */
  average: number | null;
  turnsEnded: number;
  /** Place indexes: struck as this turn began, struck since last turn, and to be struck next turn. */
  newlyStruck: readonly number[];
  stillStruck: readonly number[];
  warned: readonly number[];
  places: readonly PlaceLook[];
  routes: readonly { from: number; to: number; inUse: boolean }[];
};

/** A game with its first turn begun. */
export function openGame(board: Board, seed: number): Game {
  const game = new Game(board, seed);
  game.beginTurn();
  return game;
}

const isOver = (game: Game) => game.shares.length >= TURNS;

/** Rule 7: ends the turn and begins the next. After turn 20 there is none, and this does nothing. */
export function endTurn(game: Game): void {
  if (isOver(game)) return;
  game.endTurn();
  if (!isOver(game)) game.beginTurn();
}

export function lookAt(game: Game): Look {
  const { turn, shares, disruptions, startingShare } = game;
  const warned = disruptions[turn] ?? [];
  const three = (of: (supply: Supply) => number): Three => [
    of(0),
    of(1),
    of(2),
  ];
  const over = isOver(game);
  const share = shares.at(-1);
  return {
    turn,
    over,
    money: game.money,
    // At the end `income` is already what a 21st turn would have brought.
    moneyIn: over ? 0 : NUMBERS.fixedMoney + game.income,
    startingShare,
    last:
      share === undefined
        ? null
        : {
            share,
            change: shownChange(shares.at(-2) ?? startingShare, share),
          },
    average: averageAfter(shares, shares.length),
    turnsEnded: shares.length,
    newlyStruck: disruptions[turn - 1] ?? [],
    stillStruck: disruptions[turn - 2] ?? [],
    warned,
    places: game.board.places.map((_, i) => ({
      served: game.served(i),
      full: game.isFullyServed(i),
      struck: game.isStruck(i),
      warned: warned.includes(i),
      needMet: three((k) => game.needMet(i, k)),
      levels: three((k) => game.level(i, k)),
      costs: three((k) => game.cost({ kind: "step", place: i, supply: k })),
      holdsBack: game.holdsBack(i),
    })),
    routes: game.routes().map(([from, to]) => ({
      from,
      to,
      inUse: !game.isStruck(from) && !game.isStruck(to),
    })),
  };
}

/** The average of the first `turns` shares (GAME.md §6: the player's and par's after the same number). */
export function averageAfter(
  shares: readonly number[],
  turns: number,
): number | null {
  if (turns === 0) return null;
  return shares.slice(0, turns).reduce((a, b) => a + b, 0) / turns;
}

/** A share or a score, to one decimal place. */
export function shareText(share: number): string {
  return share.toFixed(1);
}

/** R9: a change is the difference of the two shares as they are shown, so the three always agree. */
export function shownChange(from: number, to: number): number {
  return Number(shareText(Number(shareText(to)) - Number(shareText(from))));
}

/** A change in a share: "up 6.8", "down 0.5" or "no change". */
export function changeText(change: number): string {
  const by = shareText(Math.abs(change));
  return by === "0.0" ? "no change" : `${change > 0 ? "up" : "down"} ${by}`;
}

/** Money counts in twentieths; what is under one is rounding error. */
export function moneyText(money: number): string {
  return String(Math.round(Math.abs(money) * 20) / 20);
}

/** A part from 0 to 1 as a whole percent. 100% is only ever everyone, and 0% nobody. */
export function levelText(part: number): string {
  if (part >= 1 - 1e-9) return "100%";
  if (part <= 0) return "0%";
  return `${Math.min(99, Math.max(1, Math.round(100 * part)))}%`;
}

export type Outcome = "won" | "matched" | "below";

/** GAME.md §6: the shown scores decide, and an equal one is not a win. */
export function outcome(score: number, par: number): Outcome {
  const [mine, theirs] = [score, par].map((s) => Number(shareText(s)));
  return mine > theirs ? "won" : mine === theirs ? "matched" : "below";
}

export const SUPPLY_NAMES: Record<Supply, string> = {
  0: "Food",
  1: "Production",
  2: "Science",
};
