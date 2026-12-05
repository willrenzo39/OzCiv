// The frame of the pages beside the map, About and All regions (PHASES 5.2b, ruling 1): the top bar,
// with the wordmark as a link back to the map (a link, not a heading: each page has its own `<h1>`)
// and the links Map, About and All regions, the current one marked; no search field and no menu.
// Under it the page, on `panel` ground in `ink`, scrolling as a whole.
import type { ReactNode } from "react";
import { Hexagon } from "../map/TopBar";

export type SitePage = "about" | "regions";

const PAGES: { id: SitePage | "map"; href: string; name: string }[] = [
  { id: "map", href: "/", name: "Map" },
  { id: "about", href: "/about", name: "About" },
  { id: "regions", href: "/regions", name: "All regions" },
];

/** `page` marks the current link; null marks none (6.3a-1, ruling 9: the missing page). */
export function SiteFrame({
  page,
  children,
}: {
  page: SitePage | null;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-col bg-panel text-ink">
      <header className="flex h-12 flex-none items-center gap-2.5 border-b-2 border-chrome-rule bg-chrome px-2.5 text-chrome-ink min-[900px]:h-[52px] min-[900px]:gap-[18px] min-[900px]:px-4">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load: the map reads its address once, on load (5.2a, ruling 6) */}
        <a
          href="/"
          aria-label="OzCiv, back to the map"
          className="flex flex-none items-center gap-[9px] font-[family-name:var(--font-display)] text-[21px] leading-none font-bold tracking-[0.16em] text-chrome-ink uppercase no-underline [font-stretch:78%]"
        >
          <Hexagon />
          <span aria-hidden="true">OzCiv</span>
        </a>
        <nav
          aria-label="Pages"
          className="ml-auto flex flex-none gap-3.5 text-[13px] min-[900px]:gap-[18px]"
        >
          {PAGES.map((p) => (
            <a
              key={p.id}
              href={p.href}
              aria-current={p.id === page ? "page" : undefined}
              className="border-b border-transparent py-1 text-chrome-ink no-underline hover:border-current aria-[current=page]:border-accent aria-[current=page]:font-bold"
            >
              {p.name}
            </a>
          ))}
        </nav>
      </header>
      <main className="flex-1 px-4 pt-6 pb-16 min-[900px]:px-8 min-[900px]:pt-10">
        {children}
      </main>
    </div>
  );
}
