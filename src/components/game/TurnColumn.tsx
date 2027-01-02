// The right column (GAME.md §8, S11, S13 and S14): the short report that opens a turn, the plan and
// what it would change (PlanPart.tsx), End turn, and after turn 20 the result. Nothing pops up and
// there is nothing to dismiss.
"use client";

import { useEffect, useRef } from "react";
import type { Place } from "../../game/board";
import {
  changeText,
  moneyText,
  outcome,
  shareText,
  type Look,
} from "../../game/look";
import { NUMBERS } from "../../game/numbers";
import type { PlanLook } from "../../game/plan";
import { isSecondClick } from "./clicks";
import { PlanPart } from "./PlanPart";
import type { Par } from "./PlayPage";
import { BUTTON, HEAD, LINK, NAME } from "./type";

export function TurnColumn({
  places,
  look,
  plan,
  par,
  onPick,
  onTakeOut,
  onEndTurn,
}: {
  places: readonly Place[];
  look: Look;
  plan: PlanLook;
  par: Par;
  onPick: (place: number) => void;
  onTakeOut: (at: number) => void;
  onEndTurn: () => void;
}) {
  const { turn, over, last, startingShare, moneyIn } = look;
  const box = useRef<HTMLDivElement>(null);
  const planTop = useRef<HTMLElement>(null);
  const planned = plan.items.length;
  // In a low window the report fills the column. A turn opens with it; what goes into the plan
  // brings the plan to the top, with its effect under it.
  useEffect(() => {
    if (planned === 0 || !planTop.current) return;
    box.current!.scrollTop +=
      planTop.current.getBoundingClientRect().top -
      box.current!.getBoundingClientRect().top;
  }, [planned]);
  useEffect(() => void (box.current!.scrollTop = 0), [turn, over]);
  const group = (title: string, struck: readonly number[], none?: string) =>
    (struck.length > 0 || none) && (
      <div className="mt-3">
        <h3 className={HEAD}>{title}</h3>
        {struck.length === 0 && <p>{none}</p>}
        <ul>
          {struck.map((i) => (
            <li key={i}>
              <button type="button" onClick={() => onPick(i)} className={LINK}>
                {places[i].name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  return (
    <section
      aria-label="This turn"
      className="flex min-h-0 flex-col border-l-2 border-ink bg-panel text-ink"
    >
      <div
        ref={box}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3.5 pb-5 text-[14px] leading-[1.4]"
      >
        {over && <Result look={look} par={par} />}
        <div role="status" data-testid="report">
          <h2 className={HEAD}>{over ? "The last turn" : `Turn ${turn}`}</h2>
          <p className="mt-1" data-testid="last-share">
            {last
              ? `Turn ${look.turnsEnded}: ${shareText(last.share)}% of people served, ${changeText(last.change)}.`
              : `${shareText(startingShare)}% of people are served at the start.`}
          </p>
          {!over && (
            <p data-testid="money-in">
              {turn === 1
                ? `Money in: ${moneyText(moneyIn)}, on top of the ${NUMBERS.startingMoney} you start with.`
                : `Money in: ${moneyText(moneyIn)}.`}
            </p>
          )}
          {!over && (
            <>
              {group(
                "Struck now, for this turn and the next",
                look.newlyStruck,
                look.stillStruck.length === 0
                  ? "No place is struck."
                  : undefined,
              )}
              {group("Struck last turn, and this turn too", look.stillStruck)}
              {group(
                "Warned: struck next turn",
                look.warned,
                "No place is warned.",
              )}
            </>
          )}
        </div>
        {!over && (
          <PlanPart
            top={planTop}
            places={places}
            look={look}
            plan={plan}
            onPick={onPick}
            onTakeOut={onTakeOut}
          />
        )}
      </div>
      {!over && (
        <div className="flex-none border-t-2 border-ink px-4 py-3">
          <button
            type="button"
            onClick={(e) => {
              if (!isSecondClick(e)) onEndTurn();
            }}
            className={`${BUTTON} h-[42px]`}
          >
            End turn
          </button>
        </div>
      )}
    </section>
  );
}

const SAID = {
  won: "You beat par.",
  matched: "You matched par, which is not a win.",
  below: "You finished below par.",
};

function Result({ look, par }: { look: Look; par: Par }) {
  const heading = useRef<HTMLHeadingElement>(null);
  // End turn is gone, and the focus with it.
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  const score = look.average!;
  return (
    <div
      data-testid="result"
      className="mb-4 border-b-2 border-ink pb-4 text-[14px]"
    >
      <h2 ref={heading} tabIndex={-1} className={`${NAME} outline-none`}>
        {par.state === "ready"
          ? SAID[outcome(score, par.score)]
          : "The game is over."}
      </h2>
      <dl className="mt-2 grid grid-cols-[1fr_auto] gap-y-1 text-[18px]">
        <dt>Your score</dt>
        <dd className="font-bold">{shareText(score)}</dd>
        <dt>Par</dt>
        <dd className="font-bold">
          {par.state === "ready" ? shareText(par.score) : "not known"}
        </dd>
      </dl>
      <p className="mt-2">
        A score is the average share of people served over the 20 turns.
      </p>
    </div>
  );
}
