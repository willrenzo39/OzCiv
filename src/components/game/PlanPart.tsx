// The plan in the right column (GAME.md §8, S2, S3 and S5): what is in it and what each costs, the
// share it would give at this End turn and the next, and who loses and who gains at each.
import { useRef, type Ref } from "react";
import type { Place } from "../../game/board";
import {
  changeText,
  levelText,
  moneyText,
  shareText,
  shownChange,
  SUPPLY_NAMES,
  type Look,
} from "../../game/look";
import {
  sameAction,
  type Change,
  type EndTurnEffect,
  type PlanLook,
} from "../../game/plan";
import { isSecondClick } from "./clicks";
import { ACTION, HEAD, LINK } from "./type";

const NOW = "This End turn";
const NEXT = "Next End turn, if nothing more is bought";

export function PlanPart({
  top,
  places,
  look,
  plan,
  onPick,
  onTakeOut,
}: {
  /** The plan itself, which the column scrolls to. */
  top: Ref<HTMLElement>;
  places: readonly Place[];
  look: Look;
  plan: PlanLook;
  onPick: (place: number) => void;
  onTakeOut: (at: number) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { items, total, left, now, next } = plan;
  const empty = items.length === 0;
  const nameOf = (at: number) => {
    const { action } = items[at];
    if (action.kind === "route")
      return `Route: ${places[action.from].name} to ${places[action.to].name}`;
    const { place, supply } = action;
    const level =
      look.places[place].levels[supply] +
      items.slice(0, at).filter((i) => sameAction(i.action, action)).length;
    return `${SUPPLY_NAMES[supply]} at ${places[place].name}: game yield ${level} to ${level + 1}`;
  };
  const share = (name: string, id: string, effect: EndTurnEffect) => (
    <div className="mt-1">
      <dt>{name}</dt>
      <dd data-testid={id} className="text-[15px] font-bold">
        {empty
          ? `${shareText(effect.before)}%`
          : `${shareText(effect.before)}% to ${shareText(effect.after)}%, ${changeText(shownChange(effect.before, effect.after))}`}
      </dd>
    </div>
  );
  return (
    <>
      <section
        ref={top}
        aria-label="The plan"
        data-testid="plan"
        className={PART}
      >
        <h2 ref={heading} tabIndex={-1} className={`${HEAD} outline-none`}>
          The plan
        </h2>
        {empty && (
          <p className="mt-1">
            Nothing is in it. Pick a place to price a route or raise a game
            yield.
          </p>
        )}
        <ul>
          {items.map(({ cost }, at) => (
            <li key={at} className="flex items-start gap-2 py-1">
              <span className="min-w-0 flex-1">{nameOf(at)}</span>
              <b>{moneyText(cost)}</b>
              <button
                type="button"
                aria-label={`Take out ${nameOf(at)}`}
                onClick={(e) => {
                  if (isSecondClick(e)) return;
                  onTakeOut(at);
                  // The button goes with its line.
                  heading.current?.focus({ preventScroll: true });
                }}
                className={ACTION}
              >
                Take out
              </button>
            </li>
          ))}
        </ul>
        {!empty && (
          <p data-testid="total" className="border-t border-rule pt-1">
            Total <b>{moneyText(total)}</b> of {moneyText(look.money)}, which
            leaves {moneyText(left)}.
          </p>
        )}
      </section>
      <section aria-label="The effect" className={PART}>
        <h2 className={HEAD}>People served</h2>
        <dl>
          {share(NOW, "effect-now", now)}
          {next && share(NEXT, "effect-next", next)}
        </dl>
      </section>
      {!empty && (
        <>
          <WhoChanges
            {...{ places, onPick }}
            name={NOW}
            id="now"
            effect={now}
          />
          {next && (
            <WhoChanges
              {...{ places, onPick }}
              name={NEXT}
              id="next"
              effect={next}
            />
          )}
        </>
      )}
    </>
  );
}

const PART = "mt-3.5 border-t-2 border-ink pt-2";

/** S5: who loses, always open if anyone does; then who gains, which can be closed. */
function WhoChanges({
  places,
  onPick,
  name,
  id,
  effect: { losses, gains },
}: {
  places: readonly Place[];
  onPick: (place: number) => void;
  name: string;
  id: "now" | "next";
  effect: EndTurnEffect;
}) {
  const list = (changes: readonly Change[]) => (
    <ul>
      {changes.map(({ place, before, after }) => (
        <li key={place} className="flex items-baseline gap-2">
          <span className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onPick(place)}
              className={LINK}
            >
              {places[place].name}
            </button>
          </span>
          <span className="flex-none">
            {levelText(before)} to {levelText(after)}
          </span>
        </li>
      ))}
    </ul>
  );
  const count = (n: number) => (n === 1 ? "1 place" : `${n} places`);
  return (
    <section aria-label={name} data-testid={`who-${id}`} className={PART}>
      <h2 className={HEAD}>{name}</h2>
      <div data-testid={`losses-${id}`} className="mt-1">
        <h3 className="font-bold">
          {losses.length > 0
            ? `Who loses: ${count(losses.length)}`
            : "Nobody loses."}
        </h3>
        {list(losses)}
      </div>
      <div data-testid={`gains-${id}`} className="mt-1">
        {gains.length === 0 ? (
          <h3 className="font-bold">Nobody gains.</h3>
        ) : (
          <details open>
            <summary className="cursor-pointer font-bold">
              Who gains: {count(gains.length)}
            </summary>
            {list(gains)}
          </details>
        )}
      </div>
    </section>
  );
}
