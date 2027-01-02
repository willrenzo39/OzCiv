// The middle column: the board on its canvases, the zoom buttons and the legend. Everything on it is
// also in the list of places and the report, which a keyboard and a screen reader use.
"use client";

import { useEffect, useRef, useState } from "react";
import type { Look } from "../../game/look";
import { marksOf, type PlanLook } from "../../game/plan";
import { MAP, UI } from "../../lib/tokens";
import { ZoomButtons } from "../map/ZoomButtons";
import { BoardController } from "./BoardController";
import type { BoardMap } from "./board-scene";
import {
  ARROW,
  PLANNED_CORE,
  ROUTE_CASE,
  ROUTE_DASH,
  ROUTE_WIDTH,
} from "./draw-board";
import type { Picked } from "./PlayPage";
import { FULL, SHORT, STRUCK } from "./tokens";

export function BoardView({
  map,
  look,
  plan,
  picked,
  onPick,
}: {
  map: BoardMap;
  look: Look;
  plan: PlanLook;
  picked: Picked;
  onPick: (place: number) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLCanvasElement>(null);
  const [controller, setController] = useState<BoardController | null>(null);
  // The look the controller starts with; later ones reach it through `show`.
  const [firstLook] = useState(look);

  useEffect(() => {
    const made = new BoardController(
      root.current!,
      {
        base: base.current!,
        overlay: overlay.current!,
        names: names.current!,
      },
      map,
      firstLook,
      onPick,
    );
    setController(made);
    return () => made.destroy();
  }, [map, firstLook, onPick]);
  useEffect(
    () => controller?.show(look, marksOf(plan)),
    [controller, look, plan],
  );
  useEffect(
    () => controller?.pick(picked.place, picked.other),
    [controller, picked],
  );

  const canvas = "pointer-events-none absolute top-0 left-0 origin-top-left";
  return (
    <div className="relative min-w-0 overflow-hidden bg-sea">
      <div
        ref={root}
        data-testid="board"
        role="img"
        aria-label="Map of the board. The list of places, the report and the plan say what it shows."
        className="absolute inset-0 cursor-pointer touch-none overflow-hidden"
      >
        <canvas ref={base} className={canvas} />
        <canvas ref={overlay} className={canvas} />
        <canvas ref={names} className={canvas} />
      </div>
      <Legend />
      <ZoomButtons
        onZoom={(factor) => controller?.zoomBy(factor)}
        className="flex"
      />
    </div>
  );
}

function Legend() {
  const row = "flex items-center gap-2";
  const key = "h-[14px] w-[26px] flex-none";
  return (
    <div
      data-testid="legend"
      className="pointer-events-none absolute bottom-[14px] left-[14px] z-10 grid grid-flow-col grid-rows-5 gap-x-5 gap-y-1 rounded-[3px] border-2 border-ink bg-panel px-3 py-2 text-[11px] leading-[1.35] text-ink shadow-[var(--shadow-card)]"
    >
      <span className={row}>
        <i
          className={`${key} border border-rule`}
          style={{ background: FULL }}
        />
        Fully served
      </span>
      <span className={row}>
        <span className="flex" aria-hidden="true">
          {SHORT.map((colour) => (
            <i
              key={colour}
              className="h-[14px] w-[9px]"
              style={{ background: colour }}
            />
          ))}
        </span>
        Short: a little to all
      </span>
      <span className={row}>
        <svg viewBox="0 0 26 14" className={key} aria-hidden="true">
          <rect width="26" height="14" fill={STRUCK} />
          <circle cx="13" cy="7" r="6" fill={UI.ink} stroke={MAP.select} />
          <path
            d="M10.5 4.5l5 5M15.5 4.5l-5 5"
            stroke={MAP.select}
            strokeWidth="1.6"
          />
        </svg>
        Struck
      </span>
      <span className={row}>
        <svg viewBox="0 0 26 14" className={key} aria-hidden="true">
          <path
            d="M13 1l7 12H6z"
            fill={MAP.select}
            stroke={UI.ink}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M13 5.5v3.5M13 10.6v.6" stroke={UI.ink} strokeWidth="1.5" />
        </svg>
        Warned: struck next turn
      </span>
      {[
        { name: "Route" },
        { name: "Route out of use", dash: ROUTE_DASH.join(" ") },
        { name: "Route in the plan", planned: true },
      ].map(({ name, dash, planned }) => (
        <span key={name} className={row}>
          <svg viewBox="0 0 26 14" className={key} aria-hidden="true">
            <rect width="26" height="14" fill={FULL} />
            <path
              d="M0 7h26"
              stroke={planned ? UI.ink : MAP.select}
              strokeWidth={ROUTE_WIDTH + ROUTE_CASE}
            />
            <path
              d="M0 7h26"
              stroke={planned ? MAP.select : UI.ink}
              strokeWidth={planned ? PLANNED_CORE : ROUTE_WIDTH}
              strokeDasharray={dash}
            />
          </svg>
          {name}
        </span>
      ))}
      <span className={row}>
        <svg viewBox="0 0 26 14" className={key} aria-hidden="true">
          <rect
            x="7"
            y="1"
            width="12"
            height="12"
            fill={MAP.select}
            stroke={UI.ink}
            strokeWidth="1.5"
          />
          <path d="M13 4v6M10 7h6" stroke={UI.ink} strokeWidth="1.8" />
        </svg>
        Game yield raised in the plan
      </span>
      {[
        {
          name: "Loses by the plan",
          turn: 180,
          fill: UI.ink,
          edge: MAP.select,
        },
        { name: "Gains by the plan", turn: 0, fill: MAP.select, edge: UI.ink },
      ].map(({ name, turn, fill, edge }) => (
        <span key={name} className={row}>
          <svg viewBox="-13 -7 26 14" className={key} aria-hidden="true">
            <polygon
              points={ARROW.map(([x, y]) => `${x * 0.72},${y * 0.72}`).join(
                " ",
              )}
              transform={`rotate(${turn})`}
              fill={fill}
              stroke={edge}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
          {name}
        </span>
      ))}
    </div>
  );
}
