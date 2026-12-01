// The top bar (session 4.2e, ruling 1; DESIGN.md §8), built with the wordmark alone until 5.1 and
// 5.2 add search, the menu, About, All regions and Share. 52 px on the desktop and compact layouts;
// on a phone a 48 px bar over the map's top holding the wordmark's hexagon (the word is kept for
// screen readers).
export function TopBar({ className = "" }: { className?: string }) {
  return (
    <header
      className={`relative z-20 flex h-12 items-center border-b-2 border-chrome-rule bg-chrome px-2.5 text-chrome-ink min-[900px]:h-[52px] min-[900px]:px-4 ${className}`}
    >
      <h1 className="flex items-center gap-[9px] font-[family-name:var(--font-display)] text-[21px] leading-none font-bold tracking-[0.16em] uppercase [font-stretch:78%]">
        <svg viewBox="0 0 20 22" aria-hidden="true" className="h-[22px] w-5">
          <path
            d="M10 1.2 18.6 6v10L10 20.8 1.4 16V6z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M10 6.4 14 8.7v4.6l-4 2.3-4-2.3V8.7z" fill="currentColor" />
        </svg>
        <span className="sr-only min-[900px]:not-sr-only">OzCiv</span>
      </h1>
    </header>
  );
}
