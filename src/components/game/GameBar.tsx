// The game's top bar (GAME.md §8, S11, and §6 "When par is shown"): the name with the Game tag, the
// turn, the money, the player's average beside par's after the same number of turns, par's final
// score, and the seed. Par's later turns are not shown.
import { averageAfter, moneyText, shareText, type Look } from "../../game/look";
import { TURNS } from "../../game/numbers";
import { Hexagon } from "../map/TopBar";
import type { Par } from "./PlayPage";

export function GameBar({
  seed,
  look,
  par,
}: {
  seed: number | null;
  look: Look | null;
  par: Par;
}) {
  const ended = look?.turnsEnded ?? 0;
  const parSoFar =
    par.state === "ready" ? averageAfter(par.shares, ended) : null;
  const figure = "text-[17px] font-bold";
  return (
    <header className="flex h-[52px] flex-none items-center gap-6 border-b-2 border-chrome-rule bg-chrome px-4 text-[14px] text-chrome-ink">
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load: the map reads its address once, on load (5.2a, ruling 6) */}
      <a
        href="/"
        aria-label="OzCiv, back to the map"
        className="flex flex-none items-center gap-[9px] font-[family-name:var(--font-display)] text-[21px] leading-none font-bold tracking-[0.16em] text-chrome-ink uppercase no-underline [font-stretch:78%]"
      >
        <Hexagon />
        <span aria-hidden="true">OzCiv</span>
      </a>
      <h1 className="rounded-[3px] bg-accent px-2 py-0.5 font-[family-name:var(--font-display)] text-[13px] font-bold tracking-[0.1em] text-ink uppercase">
        Game
      </h1>
      {look && (
        <div className="hidden flex-1 items-baseline gap-6 min-[1280px]:flex">
          <span data-testid="turn">
            Turn <b className={figure}>{look.turn}</b> of {TURNS}
          </span>
          <span data-testid="money">
            Money <b className={figure}>{moneyText(look.money)}</b>
          </span>
          {look.average !== null && (
            <span data-testid="averages">
              You <b className={figure}>{shareText(look.average)}</b>
              {parSoFar !== null && (
                <>
                  {" · Par "}
                  <b className={figure}>{shareText(parSoFar)}</b>
                </>
              )}
              {` after ${ended} ${ended === 1 ? "turn" : "turns"}`}
            </span>
          )}
          <span role="status" data-testid="par" data-state={par.state}>
            {par.state === "working" && "Par is being worked out."}
            {par.state === "failed" &&
              "Par could not be worked out. Reload the page to try again."}
            {par.state === "ready" && (
              <>
                Final par <b className={figure}>{shareText(par.score)}</b>
              </>
            )}
          </span>
          <span className="ml-auto">Seed {seed}</span>
        </div>
      )}
    </header>
  );
}
