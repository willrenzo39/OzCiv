// The top bar's way to the other pages (PHASES 5.2b, ruling 4; DESIGN.md §8). From 1,280 px the
// links About and All regions follow the search field. Below it a menu button at the bar's right end
// opens a `panel` card under it with About, All regions, Data & Sources and (5.2c, ruling 3) Share
// this map. From 1,280 px "Share" follows the links, as a button that looks like them. The page
// keeps whether the menu is open, and closes it by the button, `Esc`, a choice, and a press outside
// it (HexMap.tsx); like the search list, it lies above whatever is open and changes nothing under it.
import type { RefObject } from "react";

const LINK =
  "border-b border-transparent text-[13px] text-chrome-ink no-underline hover:border-current";

/** The desktop's links, after the search field, and then its Share button (5.2c, ruling 3). */
export function TopLinks({
  onShare,
}: {
  onShare: (opener: HTMLElement) => void;
}) {
  return (
    <>
      <nav
        aria-label="Pages"
        className="ml-auto hidden flex-none gap-[18px] min-[1280px]:flex"
      >
        <a href="/about" className={LINK}>
          About
        </a>
        <a href="/regions" className={LINK}>
          All regions
        </a>
      </nav>
      {/* Not a page, so not in the "Pages" nav. */}
      <button
        type="button"
        onClick={(e) => onShare(e.currentTarget)}
        className={`hidden flex-none cursor-pointer min-[1280px]:block ${LINK}`}
      >
        Share
      </button>
    </>
  );
}

const ITEM =
  "flex min-h-11 w-full cursor-pointer items-center px-3.5 text-left text-[14px] text-ink no-underline hover:bg-track";

export function Menu({
  open,
  onToggle,
  onChoose,
  onSources,
  onShare,
  boxRef,
  buttonRef,
}: {
  open: boolean;
  onToggle: () => void;
  /** An item was chosen: the menu closes. */
  onChoose: () => void;
  /** "Data & Sources": the drawer opens on its first tab. */
  onSources: () => void;
  /** "Share this map": the same as the panel's Share button (5.2c, ruling 3). */
  onShare: () => void;
  /** The button and the card together, so the page can tell a press outside them. */
  boxRef: RefObject<HTMLDivElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <div
      ref={boxRef}
      className="ml-auto flex-none min-[900px]:relative min-[1280px]:hidden"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={open ? "menu" : undefined}
        onClick={onToggle}
        className="flex size-10 cursor-pointer items-center justify-center rounded-[3px] border border-chrome-rule text-chrome-ink"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M4 7h16 M4 12h16 M4 17h16" />
        </svg>
      </button>
      {open && (
        <ul
          id="menu"
          data-testid="menu"
          aria-label="Menu"
          className="absolute top-[calc(100%+4px)] right-2.5 z-50 min-w-[190px] overflow-hidden rounded-[3px] border-2 border-ink bg-panel text-ink shadow-[var(--shadow-card)] min-[900px]:top-[calc(100%+10px)] min-[900px]:right-0"
        >
          <li>
            <a href="/about" onClick={onChoose} className={ITEM}>
              About
            </a>
          </li>
          <li className="border-t border-rule">
            <a href="/regions" onClick={onChoose} className={ITEM}>
              All regions
            </a>
          </li>
          <li className="border-t border-rule">
            <button
              type="button"
              onClick={() => {
                onChoose();
                onSources();
              }}
              className={ITEM}
            >
              Data &amp; Sources
            </button>
          </li>
          <li className="border-t border-rule">
            <button
              type="button"
              onClick={() => {
                onChoose();
                onShare();
              }}
              className={ITEM}
            >
              Share this map
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
