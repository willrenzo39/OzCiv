// Par, worked out in a worker so that the page stays free (GAME.md §6). It is sent the board's places
// and a seed, and answers once. The planner's moves are never sent: the player is shown par alone.
import { makeBoard, type Place } from "./board";
import { playPar } from "./par";

export type ParRequest = { places: readonly Place[]; seed: number };
export type ParAnswer = { score: number };

addEventListener("message", (event: MessageEvent<ParRequest>) => {
  const { places, seed } = event.data;
  const answer: ParAnswer = { score: playPar(makeBoard(places), seed).score() };
  postMessage(answer);
});
