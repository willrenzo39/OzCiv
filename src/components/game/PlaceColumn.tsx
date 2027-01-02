// The left column (GAME.md §8, S11 and S12): the list of every place, with search, or one place's
// details, where a route to another place and a step on a game yield are priced and go into the plan.
// Tab stops once at the list; the arrow keys move in it, Enter picks and Escape comes back.
"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import {
  SUPPLIES,
  type Board,
  type Place,
  type Supply,
} from "../../game/board";
import type { Action } from "../../game/engine";
import {
  levelText,
  moneyText,
  SUPPLY_NAMES,
  type Look,
  type PlaceLook,
} from "../../game/look";
import { offerOf, sameAction, type PlanLook } from "../../game/plan";
import { normalise } from "../../lib/search";
import { isSecondClick } from "./clicks";
import type { Picked } from "./PlayPage";
import { ACTION, HEAD, LINK, NAME, SMALL } from "./type";
import { servedColour } from "./tokens";

type Props = {
  board: Board;
  look: Look;
  plan: PlanLook;
  picked: Picked;
  onPick: (place: number) => void;
  onJoin: (other: number) => void;
  onAdd: (action: Action) => void;
  /** By its place in the plan. */
  onTakeOut: (at: number) => void;
};

/** The places with a word that starts as `query` does, in alphabetical order. */
function matching(places: readonly Place[], query: string): number[] {
  const wanted = normalise(query);
  return [...places.keys()]
    .filter((i) => ` ${normalise(places[i].name)}`.includes(` ${wanted}`))
    .sort((a, b) => places[a].name.localeCompare(places[b].name, "en"));
}

export function PlaceColumn(props: Props) {
  const { board, look, onPick } = props;
  const picked = props.picked.place;
  const [query, setQuery] = useState("");
  // The place last looked at, where the list takes the focus back.
  const [last, setLast] = useState(-1);
  if (picked >= 0 && picked !== last) setLast(picked);
  return (
    <section
      aria-label="Places"
      className="flex min-h-0 flex-col border-r-2 border-ink bg-panel text-ink"
    >
      {picked >= 0 ? (
        <Details key={picked} {...props} />
      ) : (
        <List
          places={board.places}
          looks={look.places}
          onPick={onPick}
          query={query}
          onQuery={setQuery}
          last={last}
        />
      )}
    </section>
  );
}

function List({
  places,
  looks,
  onPick,
  query,
  onQuery,
  last,
}: {
  places: readonly Place[];
  looks: readonly PlaceLook[];
  onPick: (place: number) => void;
  query: string;
  onQuery: (query: string) => void;
  last: number;
}) {
  const list = useRef<HTMLUListElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [at, setAt] = useState(last);
  const wanted = normalise(query);
  const shown = matching(places, query);
  const stop = shown.includes(at) ? at : shown[0];

  const rowOf = (place: number) =>
    list.current?.querySelector<HTMLElement>(`[data-place="${place}"]`);
  // Back from a place: to its row, or to the search when that leaves the place out.
  useEffect(() => {
    if (last < 0) return;
    const row = list.current?.querySelector<HTMLElement>(
      `[data-place="${last}"]`,
    );
    (row ?? search.current)?.focus();
  }, [last]);

  const go = (place: number | undefined) => {
    if (place === undefined) return;
    setAt(place);
    rowOf(place)?.focus();
  };
  const onListKey = (e: KeyboardEvent) => {
    const now = shown.indexOf(stop);
    const to = {
      ArrowDown: now + 1,
      ArrowUp: now - 1,
      PageDown: Math.min(shown.length - 1, now + 10),
      PageUp: Math.max(0, now - 10),
      Home: 0,
      End: shown.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(shown[to]);
  };

  return (
    <>
      <div className="flex-none border-b-2 border-ink px-4 pt-3.5 pb-3">
        <h2 className={HEAD}>{places.length} places</h2>
        <input
          ref={search}
          type="text"
          aria-label="Search places"
          placeholder="Search places"
          maxLength={80}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              go(shown[0]);
            } else if (e.key === "Enter" && wanted && shown.length > 0)
              onPick(shown[0]);
            else if (e.key === "Escape") onQuery("");
          }}
          className="mt-2 h-8 w-full rounded-[3px] border border-ink bg-transparent px-2.5 text-[14px] placeholder:text-muted"
        />
        <p role="status" className="sr-only">
          {wanted && `${shown.length} found`}
        </p>
      </div>
      {shown.length === 0 && (
        <p className="px-4 py-3 text-[13px]">No place has that name.</p>
      )}
      <ul
        ref={list}
        aria-label="Places"
        onKeyDown={onListKey}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {shown.map((i) => {
          const { struck, warned, served } = looks[i];
          return (
            <li key={places[i].code}>
              <button
                type="button"
                data-place={i}
                tabIndex={i === stop ? 0 : -1}
                onFocus={() => setAt(i)}
                onClick={() => onPick(i)}
                className="flex w-full cursor-pointer items-center gap-2 border-b border-rule px-4 py-[5px] text-left text-[13px] leading-[1.3] hover:bg-track focus-visible:-outline-offset-2"
              >
                <i
                  className="size-2.5 flex-none border border-ink"
                  style={{ background: servedColour(looks[i]) }}
                />
                <span className="min-w-0 flex-1">{places[i].name}</span>
                {(struck || warned) && (
                  <span className={struck ? TAG_STRUCK : TAG_WARNED}>
                    {struck ? "Struck" : "Warned"}
                  </span>
                )}
                <span className="w-9 flex-none text-right font-bold">
                  {levelText(served)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

const TAG = "flex-none rounded-[3px] border border-ink px-1 text-[10px]";
const TAG_STRUCK = `${TAG} bg-ink text-panel`;
const TAG_WARNED = `${TAG} border-dashed`;

function Details(props: Props) {
  const { board, picked, onPick, onJoin } = props;
  const place = board.places[picked.place];
  const look = props.look.places[picked.place];
  const onBack = () => onPick(-1);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div
      data-testid="details"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        if (picked.other >= 0) onJoin(-1);
        else onBack();
      }}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-5"
    >
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 cursor-pointer px-1 py-1 text-[13px] text-accent-ink underline underline-offset-2"
      >
        All {board.places.length} places
      </button>
      <h2 ref={heading} tabIndex={-1} className={`${NAME} mt-1 outline-none`}>
        {place.name}
      </h2>
      <p data-testid="served" className="mt-1.5 text-[14px] leading-[1.4]">
        <b>{levelText(look.served)} served.</b> {whyNot(look)}
      </p>
      {look.warned && (
        <p className="mt-1 text-[14px] leading-[1.4]">
          Warned: it is struck next turn.
        </p>
      )}
      <h3 className={`${HEAD} mt-4 border-t-2 border-ink pt-2`}>
        Join to another place
      </h3>
      <Join {...props} />
      <h3 className={`${HEAD} mt-4 border-t-2 border-ink pt-2`}>Supplies</h3>
      {SUPPLIES.map((id, k) => (
        <SupplyRow key={id} {...props} supply={k as Supply} />
      ))}
    </div>
  );
}

const MOST_FOUND = 6;
const OVER = "The game is over.";

/** A search for the place to join to, or the direct route to the one picked, with its price. */
function Join(props: Props) {
  const { board, look, plan, picked, onPick, onJoin, onAdd, onTakeOut } = props;
  const { place, other } = picked;
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const priceId = useId();
  // What was focused goes when one of the two takes the other's place.
  const before = useRef(-1);
  useEffect(() => {
    if (other >= 0) add.current?.focus({ preventScroll: true });
    else if (before.current >= 0) search.current?.focus();
    before.current = other;
  }, [other]);

  const join = (to: number) => {
    setQuery("");
    onJoin(to);
  };
  if (other < 0) {
    const found = normalise(query)
      ? matching(board.places, query).filter((i) => i !== place)
      : [];
    return (
      <>
        <input
          ref={search}
          type="text"
          aria-label="Search for a place to join to"
          placeholder="Search, or click it on the map"
          maxLength={80}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && found.length > 0) {
              // Or the same press would work "Add to plan", which takes the focus.
              e.preventDefault();
              join(found[0]);
            } else if (e.key === "Escape" && query) {
              e.stopPropagation();
              setQuery("");
            }
          }}
          className="mt-2 h-8 w-full rounded-[3px] border border-ink bg-transparent px-2.5 text-[14px] placeholder:text-muted"
        />
        <ul aria-label="Places to join to" className="text-[13px]">
          {found.slice(0, MOST_FOUND).map((i) => (
            <li key={i}>
              <button type="button" onClick={() => join(i)} className={LINK}>
                {board.places[i].name}
              </button>
            </li>
          ))}
        </ul>
        <p role="status" className={SMALL}>
          {normalise(query) &&
            (found.length > MOST_FOUND
              ? `${found.length} found; the first ${MOST_FOUND} are shown.`
              : `${found.length} found.`)}
        </p>
      </>
    );
  }

  const route: Action = { kind: "route", from: place, to: other };
  const { cost, state } = offerOf(board, look, plan, route);
  const said = {
    open: `It costs ${moneyText(cost)}.`,
    "too dear": `It costs ${moneyText(cost)}. The plan leaves ${moneyText(plan.left)}.`,
    planned: `It costs ${moneyText(cost)} and is in the plan.`,
    built: "It is built.",
    over: `It costs ${moneyText(cost)}. ${OVER}`,
  }[state as Exclude<typeof state, "top">];
  const struck = [place, other].some((i) => look.places[i].struck);
  return (
    <div data-testid="route" className="mt-1.5 text-[14px] leading-[1.4]">
      <p id={priceId}>
        Route to <b>{board.places[other].name}</b>. {said}
        {struck && " It carries nothing until the disruption ends."}
      </p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
        <button
          ref={add}
          type="button"
          aria-disabled={state !== "open" && state !== "planned"}
          aria-describedby={priceId}
          onClick={(e) => {
            if (isSecondClick(e)) return;
            if (state !== "planned") onAdd(route);
            else
              onTakeOut(
                plan.items.findIndex((item) => sameAction(item.action, route)),
              );
          }}
          className={ACTION}
        >
          {state === "planned" ? "Take out of the plan" : "Add to plan"}
        </button>
        <button
          type="button"
          onClick={() => onPick(other)}
          className={`${LINK} text-[13px]`}
        >
          Its details
        </button>
        <button
          type="button"
          onClick={() => onJoin(-1)}
          className={`${LINK} text-[13px]`}
        >
          Another place
        </button>
      </div>
    </div>
  );
}

function whyNot({ struck, full, holdsBack }: PlaceLook): string {
  if (struck) return "It is struck, so nobody here is served.";
  if (full) return "Nothing holds it back.";
  const names = holdsBack.map((k) => SUPPLY_NAMES[k]);
  if (names.length === 1) return `${names[0]} holds it back.`;
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)} hold it back.`;
}

function SupplyRow(props: Props & { supply: Supply }) {
  const { board, plan, supply, onAdd } = props;
  const { place } = props.picked;
  const look = props.look.places[place];
  const id = useId();
  const priceId = useId();
  const met = look.needMet[supply];
  const level = look.levels[supply];
  const step: Action = { kind: "step", place, supply };
  const { cost, state } = offerOf(board, props.look, plan, step);
  const planned = plan.items.filter((i) => sameAction(i.action, step)).length;
  return (
    <div className="border-b border-rule py-2.5">
      <section aria-labelledby={id} data-supply={SUPPLIES[supply]}>
        <div className="flex justify-between text-[14px]">
          <h4 id={id} className="font-bold">
            {SUPPLY_NAMES[supply]}
          </h4>
          <span>{levelText(met)} of need met</span>
        </div>
        <div className="my-1.5 h-2 bg-track" aria-hidden="true">
          <div
            className="h-full"
            style={{
              width: `${100 * met}%`,
              background: servedColour({
                served: met,
                full: met >= 1,
                struck: look.struck,
              }),
              outline: "1px solid var(--ink)",
            }}
          />
        </div>
        <p id={priceId} className={SMALL}>
          Game yield {level}
          {planned > 0 && `, and ${level + planned} with the plan`}.{" "}
          {cost === Infinity
            ? "It cannot be raised further."
            : `Raising it by 1 costs ${moneyText(cost)}.`}
        </p>
      </section>
      <div className="mt-1.5 flex items-center gap-3">
        <button
          type="button"
          aria-label={`Add to plan: ${SUPPLY_NAMES[supply]} by 1`}
          aria-describedby={priceId}
          aria-disabled={state !== "open"}
          onClick={() => onAdd(step)}
          className={ACTION}
        >
          Add to plan
        </button>
        {state === "too dear" && (
          <span className={SMALL}>The plan leaves {moneyText(plan.left)}.</span>
        )}
        {state === "over" && <span className={SMALL}>{OVER}</span>}
      </div>
    </div>
  );
}
