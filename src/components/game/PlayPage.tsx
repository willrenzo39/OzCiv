// The game's page, so far without a board (GAME-TICKETS.md, G1): the seed from the address, the share
// served at the start, and par, which a worker works out.
"use client";

import { useEffect, useState } from "react";
import { gameAddress, randomSeed, readAddress } from "../../game/address";
import { makeBoard, type BoardFile } from "../../game/board";
import { Game } from "../../game/engine";
import type { ParAnswer, ParRequest } from "../../game/par.worker";
import { BODY, H1 } from "../site/type";

async function loadBoard(): Promise<BoardFile> {
  const response = await fetch("/data/game.v1.json");
  if (!response.ok) throw new Error(`game.v1.json: HTTP ${response.status}`);
  const file = (await response.json()) as BoardFile;
  if (file.version !== 1) throw new Error("game.v1.json: not version 1");
  return file;
}

type Opened = { seed: number; startingShare: number };
type Par = { state: "working" | "failed" } | { state: "ready"; score: number };

export function PlayPage() {
  const [opened, setOpened] = useState<Opened | "failed" | null>(null);
  const [par, setPar] = useState<Par>({ state: "working" });

  useEffect(() => {
    let left = false;
    let worker: Worker | undefined;
    // R7: a bare /play picks a seed and writes it into the address at once.
    const seed = readAddress(window.location.search).seed ?? randomSeed();
    // An address from another game version opens the same seed under this one; saying so is G6's.
    window.history.replaceState(null, "", gameAddress(seed));

    const open = (places: BoardFile["places"]) => {
      if (left) return;
      const { startingShare } = new Game(makeBoard(places), seed);
      setOpened({ seed, startingShare });
      worker = new Worker(new URL("../../game/par.worker.ts", import.meta.url));
      worker.onmessage = (event: MessageEvent<ParAnswer>) => {
        setPar({ state: "ready", score: event.data.score });
        worker?.terminate();
      };
      worker.onerror = (event) => {
        console.error(event.message);
        setPar({ state: "failed" });
      };
      const request: ParRequest = { places, seed };
      worker.postMessage(request);
    };
    loadBoard().then(
      (file) => open(file.places),
      (error: unknown) => {
        console.error(error);
        if (!left) setOpened("failed");
      },
    );
    return () => {
      left = true;
      worker?.terminate();
    };
  }, []);

  return (
    <div className={`mx-auto max-w-[680px] ${BODY}`}>
      <h1 className={H1}>Game</h1>
      {opened === null && <p className="mt-3">Loading the board.</p>}
      {opened === "failed" && (
        <p className="mt-3" role="alert">
          The board could not be loaded. Reload the page to try again.
        </p>
      )}
      {opened !== null && opened !== "failed" && (
        <>
          <p className="mt-3">Seed {opened.seed}</p>
          <p className="mt-3">
            Share served at the start: {opened.startingShare.toFixed(1)}%
          </p>
          <p
            className="mt-3"
            role="status"
            data-testid="par"
            data-state={par.state}
          >
            {par.state === "working" && "Par is being worked out."}
            {par.state === "failed" &&
              "Par could not be worked out. Reload the page to try again."}
            {par.state === "ready" && `Par: ${par.score.toFixed(1)}`}
          </p>
        </>
      )}
    </div>
  );
}
