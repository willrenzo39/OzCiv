// All regions (PHASES 5.2b, ruling 2; PLAN §11.1): every region's figures as a table, built when the
// site is built from 5.1a's model, so a visitor who cannot use the map can read and sort them all.
import type { Metadata } from "next";
import { RegionsTable } from "../../components/site/RegionsTable";
import { SiteFrame } from "../../components/site/SiteFrame";
import { BODY, H1, H2, LINK } from "../../components/site/type";
import { regionsTable } from "../../lib/table";
import { readSiteData } from "../site-data";
import { REGIONS_DESCRIPTION } from "../../lib/share";

// PHASES 6.3a-5, rulings 1 and 2: the page's description and the home page's card.
export const metadata: Metadata = {
  title: "All regions | OzCiv",
  description: REGIONS_DESCRIPTION,
  openGraph: {
    title: "All regions | OzCiv",
    description: REGIONS_DESCRIPTION,
    url: "/regions",
    images: [{ url: "/share-card.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

export default function Regions() {
  const table = regionsTable(readSiteData());
  // 5.3a, ruling 9: every column with a note, in the table's order: the six yields, then the figures.
  const noted = table.columns.filter((c) => c.note.length > 0);
  return (
    <SiteFrame page="regions">
      <div className={`max-w-[680px] ${BODY}`}>
        <h1 className={H1}>All regions</h1>
        <p className="mt-3">
          {
            "Every region with its badge, its six yields and 27 of its panel's figures, as a table. Press a column's heading to sort by it. A region's name opens it on the map. Each column's period and source are listed under the table."
          }
        </p>
        <p className="mt-3">
          {
            "The Aboriginal and Torres Strait Islander share of each region's population is in its panel and not in this table: it is never ranked."
          }
        </p>
      </div>
      <RegionsTable table={table} />
      <section className={`mt-10 max-w-[680px] ${BODY}`}>
        <h2 className={H2}>Columns</h2>
        <p className="mt-3">
          {
            "A yield runs from 1 to 10: which tenth of the regions a region falls in, on the figure named under it here. For Housing and Hazard, 10 means the most pressure."
          }
        </p>
        <dl data-testid="columns">
          {noted.map((c) => (
            <div key={c.id} className="border-b border-rule py-2.5">
              <dt className="font-bold">{c.label}</dt>
              {c.period && (
                <dd className="text-[11px] leading-[1.35] text-muted">
                  {c.period}
                </dd>
              )}
              {c.note.map((line, k) => (
                <dd key={k} className="text-[11px] leading-[1.35]">
                  {line}
                </dd>
              ))}
            </div>
          ))}
        </dl>
        <p className="mt-4">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load: the map reads its address once, on load (5.2a, ruling 6) */}
          <a href="/?sources=1" className={LINK}>
            Data &amp; Sources
          </a>
        </p>
      </section>
    </SiteFrame>
  );
}
