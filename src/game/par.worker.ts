// Par, worked out in a worker so that the page stays free (GAME.md §6). It is sent the board's places
// and a seed, and answers once with par's 20 shares: the page shows par's average after as many turns
// as the player has ended, and its final score. The planner's moves are never sent.
import { makeBoard, type Place } from "./board";
import { playPar } from "./par";

export type ParRequest = { places: readonly Place[]; seed: number };
export type ParAnswer = { shares: readonly number[] };

addEventListener("message", (event: MessageEvent<ParRequest>) => {
  const { places, seed } = event.data;
  const answer: ParAnswer = {
    shares: playPar(makeBoard(places), seed).shares,
  };
  postMessage(answer);
});
