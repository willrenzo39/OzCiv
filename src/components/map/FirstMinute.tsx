// The intro line and Whole map (PHASES 6.3a-6, rulings 1 to 4; DESIGN.md §3.6): one column over the
// map at its top left, the line's card above and the Whole map link under it with an 8 px gap. Its
// top-left corner is 10 px in and 94 px down on a phone (4 px under the chip row's foot), 14 px in and
// 48 px down in the compact layout, 14 px in and 14 px down on the desktop. Each child takes only the
// width it needs; the column itself takes no press. Its right edge stops 10 px short of the map
// area's right edge, or of the panel's left edge while the panel is at the right, as the pill's does.
import type { MouseEventHandler } from "react";
import { Hexagon } from "./TopBar";

/** The intro line's sentence (ruling 2), Fable's words; its first word is set as the wordmark. */
const FIRST_WORD = "OzCiv";
const REST =
  "is Australia drawn as a strategy-game map. Pick any region to see its real figures.";

const CARD =
  "pointer-events-auto rounded-[3px] border-2 border-ink bg-panel text-ink shadow-[var(--shadow-card)]";

export function FirstMinute({
  intro,
  whole,
  sideShown,
  onCloseIntro,
  onWhole,
}: {
  /** Whether the intro line shows (ruling 3). */
  intro: boolean;
  /** Whether Whole map shows (ruling 4). */
  whole: boolean;
  /** Whether the panel is at the right. */
  sideShown: boolean;
  onCloseIntro: () => void;
  onWhole: MouseEventHandler<HTMLAnchorElement>;
}) {
  if (!intro && !whole) return null;
  return (
    <div
      className={`pointer-events-none absolute top-[94px] left-[10px] z-10 flex flex-col items-start gap-2 min-[900px]:top-[48px] min-[900px]:left-[14px] min-[1280px]:top-[14px] ${sideShown ? "right-[354px] min-[900px]:right-[414px]" : "right-[10px]"}`}
    >
      {intro && (
        <div
          data-testid="intro"
          className={`${CARD} flex max-w-[420px] items-start gap-1 py-[3px] pr-[3px] pl-3`}
        >
          <p className="py-[6px] text-[13px] leading-[1.35]">
            <span className="font-[family-name:var(--font-display)] font-bold tracking-[0.16em] uppercase [font-stretch:78%]">
              {FIRST_WORD}
            </span>{" "}
            {REST}
          </p>
          <button
            type="button"
            aria-label="Close introduction"
            onClick={onCloseIntro}
            className="grid size-9 flex-none place-items-center text-[19px] leading-none"
          >
            ×
          </button>
        </div>
      )}
      {whole && (
        // eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load until the map is awake (ruling 4)
        <a
          href="/"
          data-testid="whole-map"
          onClick={onWhole}
          className={`${CARD} flex min-h-9 items-center gap-2 px-2.5 text-[13px] leading-none no-underline`}
        >
          <Hexagon className="h-[15.4px] w-[14px] flex-none" />
          Whole map
        </a>
      )}
    </div>
  );
}
