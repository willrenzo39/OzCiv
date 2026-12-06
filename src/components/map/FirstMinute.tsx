// The intro line and Whole map (PHASES 6.3a-6, rulings 1 to 4, and amendment 1; DESIGN.md §3.6).
// The intro line is alone in a column over the map at its top left: 10 px in and 94 px down on a
// phone (4 px under the chip row's foot), 14 px in and 48 px down in the compact layout, 14 px in and
// 14 px down on the desktop. The card takes only the width it needs; the column takes no press. Its
// right edge stops 10 px short of the map area's right edge, or of the panel's left edge while the
// panel is at the right. Whole map is placed by HexMap at the map's bottom right (amendment 1, A1).
import type { MouseEventHandler } from "react";
import { Hexagon } from "./TopBar";

/** The intro line's sentence (ruling 2), Fable's words; its first word is set as the wordmark. */
const FIRST_WORD = "OzCiv";
const REST =
  "is Australia drawn as a strategy-game map. Pick any region to see its real figures.";

const CARD =
  "pointer-events-auto rounded-[3px] border-2 border-ink bg-panel text-ink shadow-[var(--shadow-card)]";

export function IntroLine({
  sideShown,
  onClose,
}: {
  /** Whether the panel is at the right. */
  sideShown: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className={`pointer-events-none absolute top-[94px] left-[10px] z-10 flex flex-col items-start min-[900px]:top-[48px] min-[900px]:left-[14px] min-[1280px]:top-[14px] ${sideShown ? "right-[354px] min-[900px]:right-[414px]" : "right-[10px]"}`}
    >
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
          onClick={onClose}
          className="grid size-9 flex-none place-items-center text-[19px] leading-none"
        >
          ×
        </button>
      </div>
    </div>
  );
}

/** Whole map (ruling 4): a link to `/` set as a card, at least 36 px high. */
export function WholeMapLink({
  onPress,
  className = "",
}: {
  onPress: MouseEventHandler<HTMLAnchorElement>;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load until the map is awake (ruling 4)
    <a
      href="/"
      data-testid="whole-map"
      onClick={onPress}
      className={`${CARD} flex min-h-9 items-center gap-2 px-2.5 text-[13px] leading-none no-underline ${className}`}
    >
      <Hexagon className="h-[15.4px] w-[14px] flex-none" />
      Whole map
    </a>
  );
}
