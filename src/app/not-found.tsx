// The site's own page for a missing address (PHASES 6.3a-1, ruling 9): the frame of About and All
// regions with no link marked, one heading, one line and two links. It asks for no data file and
// holds no canvas. Next carries the root not-found in every route's payload, so it stays a Server
// Component with plain links. The static export writes it as out/404.html.
import type { Metadata } from "next";
import { SiteFrame } from "../components/site/SiteFrame";
import { BODY, H1, LINK } from "../components/site/type";

export const metadata: Metadata = { title: "Page not found | OzCiv" };

export default function NotFound() {
  return (
    <SiteFrame page={null}>
      <div className={`mx-auto max-w-[680px] ${BODY}`}>
        <h1 className={H1}>No such page</h1>
        <p className="mt-3">Nothing lives at this address.</p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load: the map reads its address once, on load (5.2a, ruling 6) */}
          <a href="/" className={LINK}>
            Back to the map
          </a>
          <a href="/regions" className={LINK}>
            All regions
          </a>
        </p>
      </div>
    </SiteFrame>
  );
}
