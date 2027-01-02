// The game's page (GAME.md §8): the seed from the address, the board, and twenty turns, each with a
// plan that End turn builds and pays for. Par is worked out in a worker. The game itself and the plan
// are kept out of the page's state, which holds only what `lookAt` and `lookAtPlan` read off them.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gameAddress, randomSeed, readAddress } from "../../game/address";
import { makeBoard, readBoardFile, type Place } from "../../game/board";
import type { Action, Game } from "../../game/engine";
import { averageAfter, lookAt, openGame, type Look } from "../../game/look";
import {
  endTurnWith,
  lookAtPlan,
  offerOf,
  type Plan,
  type PlanLook,
} from "../../game/plan";
import type { ParAnswer, ParRequest } from "../../game/par.worker";
import { boardMap, readHexFile, type BoardMap } from "./board-scene";
import { BoardView } from "./BoardView";
import { GameBar } from "./GameBar";
import { PlaceColumn } from "./PlaceColumn";
import { TurnColumn } from "./TurnColumn";

/** GAME.md §8 (Q24). The CSS below switches at the same width (`min-[1280px]:`). */
const WIDE = "(min-width: 1280px)";

export type Par =
  | { state: "working" | "failed" }
  | { state: "ready"; shares: readonly number[]; score: number };
type Opened = { seed: number; map: BoardMap };
/** The place picked, and the one a route from it is priced to; -1 for none. */
export type Picked = { place: number; other: number };
const NONE: Picked = { place: -1, other: -1 };

async function getJson(name: string): Promise<unknown> {
  const response = await fetch(`/data/${name}`);
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`);
  return response.json();
}

/** Starts par's worker; `say` hears once. A browser that refuses the worker is a failure like any other. */
function startPar(
  places: readonly Place[],
  seed: number,
  say: (par: Par) => void,
): Worker | undefined {
  const failed = (why: unknown) => {
    console.error(why);
    say({ state: "failed" });
  };
  try {
    const worker = new Worker(
      new URL("../../game/par.worker.ts", import.meta.url),
    );
    worker.onmessage = ({ data }: MessageEvent<ParAnswer>) => {
      const { shares } = data;
      say({
        state: "ready",
        shares,
        score: averageAfter(shares, shares.length)!,
      });
      worker.terminate();
    };
    worker.onerror = (event) => failed(event.message);
    const request: ParRequest = { places, seed };
    worker.postMessage(request);
    return worker;
  } catch (error) {
    failed(error);
  }
}

export function PlayPage() {
  const [opened, setOpened] = useState<Opened | "failed" | null>(null);
  const [look, setLook] = useState<Look | null>(null);
  const [par, setPar] = useState<Par>({ state: "working" });
  const [planLook, setPlanLook] = useState<PlanLook | null>(null);
  const [picked, setPicked] = useState(NONE);
  const game = useRef<Game>(null);
  const plan = useRef<Plan>([]);

  useEffect(() => {
    let left = false;
    let worker: Worker | undefined;
    // R7: a bare /play picks a seed and writes it into the address at once.
    const seed = readAddress(window.location.search).seed ?? randomSeed();
    // An address from another game version opens the same seed under this one; saying so is G6's.
    window.history.replaceState(null, "", gameAddress(seed));

    const open = async () => {
      try {
        const [boardJson, hexJson] = await Promise.all([
          getJson("game.v1.json"),
          getJson("hexes.v1.json"),
        ]);
        if (left) return;
        const { places, placeOf } = readBoardFile(boardJson);
        const board = makeBoard(places);
        const map = boardMap(board, placeOf, readHexFile(hexJson, placeOf));
        game.current = openGame(board, seed);
        setLook(lookAt(game.current));
        setPlanLook(lookAtPlan(game.current, []));
        setOpened({ seed, map });
        worker = startPar(places, seed, setPar);
      } catch (error) {
        console.error(error);
        if (!left) setOpened("failed");
      }
    };
    // Nothing is loaded until the window is wide enough to play in.
    const wide = window.matchMedia(WIDE);
    const whenWide = () => {
      if (!wide.matches) return;
      wide.removeEventListener("change", whenWide);
      void open();
    };
    wide.addEventListener("change", whenWide);
    whenWide();
    return () => {
      left = true;
      wide.removeEventListener("change", whenWide);
      worker?.terminate();
    };
  }, []);

  const onEndTurn = useCallback(() => {
    if (!game.current) return;
    endTurnWith(game.current, plan.current);
    plan.current = [];
    setLook(lookAt(game.current));
    setPlanLook(lookAtPlan(game.current, []));
  }, []);
  const replan = (next: Plan) => {
    plan.current = next;
    setPlanLook(lookAtPlan(game.current!, next));
  };
  const onAdd = (action: Action) => {
    // A button that can do nothing stays focusable, so a press on it comes here and is refused.
    const now = game.current!;
    const planned = lookAtPlan(now, plan.current);
    if (offerOf(now.board, lookAt(now), planned, action).state === "open")
      replan([...plan.current, action]);
  };
  const onTakeOut = (at: number) => replan(plan.current.toSpliced(at, 1));

  const onPick = useCallback(
    (place: number) => setPicked({ place, other: -1 }),
    [],
  );
  const onJoin = useCallback(
    (other: number) => setPicked(({ place }) => ({ place, other })),
    [],
  );
  /** On the map, a second place prices the route to it; the first again, or the sea, puts that away. */
  const onPickOnMap = useCallback(
    (at: number) =>
      setPicked(({ place }) =>
        at < 0 || place < 0 || at === place
          ? { place: at, other: -1 }
          : { place, other: at },
      ),
    [],
  );

  const ready =
    opened !== null &&
    opened !== "failed" &&
    look !== null &&
    planLook !== null;
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-sea text-panel">
      <GameBar seed={ready ? opened.seed : null} look={look} par={par} />
      <p
        data-testid="too-small"
        className="m-auto max-w-[34ch] px-5 text-center text-[16px] leading-[1.45] min-[1280px]:hidden"
      >
        The game needs a bigger screen: a window at least 1,280 pixels wide.
      </p>
      <main className="hidden min-h-0 flex-1 min-[1280px]:flex">
        {opened === null && <p className="m-auto">Loading the board.</p>}
        {opened === "failed" && (
          <p className="m-auto" role="alert">
            The board could not be loaded. Reload the page to try again.
          </p>
        )}
        {ready && (
          <div className="grid min-h-0 flex-1 grid-cols-[288px_minmax(0,1fr)_312px]">
            <PlaceColumn
              board={opened.map.board}
              look={look}
              plan={planLook}
              picked={picked}
              onPick={onPick}
              onJoin={onJoin}
              onAdd={onAdd}
              onTakeOut={onTakeOut}
            />
            <BoardView
              map={opened.map}
              look={look}
              plan={planLook}
              picked={picked}
              onPick={onPickOnMap}
            />
            <TurnColumn
              places={opened.map.board.places}
              look={look}
              plan={planLook}
              par={par}
              onPick={onPick}
              onTakeOut={onTakeOut}
              onEndTurn={onEndTurn}
            />
          </div>
        )}
      </main>
    </div>
  );
}
