// The game's address (GAME.md §8 and R7): /play?seed=22&v=1. Pure; the page reads and writes it.
import { GAME_VERSION } from "./numbers";

/** A bare /play picks a seed from 1 to this, and an address holds no other. */
const LAST_SEED = 9999;

/** The seed and the game version in an address; null for one that is missing or cannot be read. */
export function readAddress(search: string): {
  seed: number | null;
  version: number | null;
} {
  const params = new URLSearchParams(search);
  const whole = (name: string) => {
    const text = params.get(name) ?? "";
    return /^[1-9][0-9]{0,3}$/.test(text) ? Number(text) : null;
  };
  return { seed: whole("seed"), version: whole("v") };
}

/** A game's address under the current game version. */
export function gameAddress(seed: number): string {
  return `/play?seed=${seed}&v=${GAME_VERSION}`;
}

export function randomSeed(random: () => number = Math.random): number {
  return 1 + Math.floor(random() * LAST_SEED);
}
