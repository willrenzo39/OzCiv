// The left column (GAME.md §8, S11 and S12): the list of every place, with search, or one place's
// details. Tab stops once at the list; the arrow keys move in it, Enter picks and Escape comes back.
"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { SUPPLIES, type Place, type Supply } from "../../game/board";
import {
  levelText,
  moneyText,
  SUPPLY_NAMES,
  type PlaceLook,
} from "../../game/look";
import { normalise } from "../../lib/search";
import { HEAD, NAME, SMALL } from "./type";
import { servedColour } from "./tokens";

type Props = {
  places: readonly Place[];
  looks: readonly PlaceLook[];
  /** A place's index, or -1 for the list. */
  picked: number;
  onPick: (place: number) => void;
};

export function PlaceColumn(props: Props) {
  const { places, looks, picked, onPick } = props;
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
        <Details
          key={picked}
          place={places[picked]}
          look={looks[picked]}
          count={places.length}
          onBack={() => onPick(-1)}
        />
      ) : (
        <List {...props} query={query} onQuery={setQuery} last={last} />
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
}: Props & { query: string; onQuery: (query: string) => void; last: number }) {
  const list = useRef<HTMLUListElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [at, setAt] = useState(last);
  const wanted = normalise(query);
  const shown = [...places.keys()]
    .filter((i) => ` ${normalise(places[i].name)}`.includes(` ${wanted}`))
    .sort((a, b) => places[a].name.localeCompare(places[b].name, "en"));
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

function Details({
  place,
  look,
  count,
  onBack,
}: {
  place: Place;
  look: PlaceLook;
  count: number;
  onBack: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus({ preventScroll: true }), []);
  return (
    <div
      data-testid="details"
      onKeyDown={(e) => {
        if (e.key === "Escape") onBack();
      }}
      className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-3 pb-5"
    >
      <button
        type="button"
        onClick={onBack}
        className="-ml-1 cursor-pointer px-1 py-1 text-[13px] text-accent-ink underline underline-offset-2"
      >
        All {count} places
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
      <h3 className={`${HEAD} mt-4 border-t-2 border-ink pt-2`}>Supplies</h3>
      {SUPPLIES.map((id, k) => (
        <SupplyRow key={id} look={look} supply={k as Supply} />
      ))}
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

function SupplyRow({ look, supply }: { look: PlaceLook; supply: Supply }) {
  const id = useId();
  const met = look.needMet[supply];
  const cost = look.costs[supply];
  return (
    <section
      aria-labelledby={id}
      data-supply={SUPPLIES[supply]}
      className="border-b border-rule py-2.5"
    >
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
      <p className={SMALL}>
        Game yield {look.levels[supply]}.{" "}
        {cost === Infinity
          ? "It cannot be raised further."
          : `Raising it by 1 costs ${moneyText(cost)}.`}
      </p>
    </section>
  );
}
