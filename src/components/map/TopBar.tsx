// The top bar (session 4.2e, ruling 1; DESIGN.md §8): the wordmark, then the search field (5.1d),
// then on the desktop the links About and All regions, and below 1,280 px the menu (5.2b, Menu.tsx).
// 52 px on the desktop and compact layouts; on a phone a 48 px bar over the map's top holding the
// wordmark's hexagon (the word is kept for screen readers), the field, which fills the bar up to the
// menu button, and the button. Above the panel, so the search list and the menu lie over whatever
// else is open (5.1d, ruling 3; 5.2b, ruling 4). 6.3a-6, ruling 5: the hexagon and the word are one
// link to `/` inside the `h1`, named by the word it wraps; a press is the map's (`onHome`).
import type { MouseEventHandler, ReactNode } from "react";

/**
 * The wordmark's hexagon, shared with the pages' own bar (src/components/site/SiteFrame.tsx) and
 * Whole map (6.3a-6, ruling 4: 14 px wide there).
 */
export function Hexagon({
  className = "h-[22px] w-5",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 20 22" aria-hidden="true" className={className}>
      <path
        d="M10 1.2 18.6 6v10L10 20.8 1.4 16V6z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M10 6.4 14 8.7v4.6l-4 2.3-4-2.3V8.7z" fill="currentColor" />
    </svg>
  );
}

export function TopBar({
  className = "",
  onHome,
  children,
}: {
  className?: string;
  /** A press on the wordmark's link (6.3a-6, ruling 5). */
  onHome?: MouseEventHandler<HTMLAnchorElement>;
  children?: ReactNode;
}) {
  return (
    <header
      className={`relative z-40 flex h-12 items-center gap-2.5 border-b-2 border-chrome-rule bg-chrome px-2.5 text-chrome-ink min-[900px]:h-[52px] min-[900px]:gap-[18px] min-[900px]:px-4 ${className}`}
    >
      <h1 className="flex flex-none items-center font-[family-name:var(--font-display)] text-[21px] leading-none font-bold tracking-[0.16em] uppercase [font-stretch:78%]">
        {/* 6.3a-6, ruling 5: a target of at least 40 by 40 px, by padding a negative margin takes
          back, so the hexagon, the word and the search field stay where they were. Before the map
          is awake it is a plain link. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load until the map is awake: the map reads its address once, on load (5.2a, ruling 6) */}
        <a
          href="/"
          onClick={onHome}
          className="-mx-[10px] -my-[9px] flex items-center gap-[9px] px-[10px] py-[9px] text-chrome-ink no-underline"
        >
          <Hexagon />
          <span className="sr-only min-[900px]:not-sr-only">OzCiv</span>
        </a>
      </h1>
      {children}
    </header>
  );
}
