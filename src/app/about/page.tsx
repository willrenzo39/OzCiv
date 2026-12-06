// About (PHASES 5.2b, ruling 3): docs/copy/about.md word for word, under the page's own `<h1>`, in a
// column up to 680 px wide. Each `##` is an `<h2>`, each paragraph a `<p>`, each `-` list a `<ul>`,
// `**words**` are `<strong>` and `[words](address)` a link; the notes above the file's `---` and its
// closing comment are not on the page. `REPO` is REPO_URL. The words are set here, in JSX: a
// Markdown library would be a new dependency. If the file changes, this page changes with it.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFrame } from "../../components/site/SiteFrame";
import { BODY, H1, H2, LINK } from "../../components/site/type";
import { REPO_URL } from "../../lib/site";
import { ABOUT_DESCRIPTION } from "../../lib/share";

// PHASES 6.3a-5, rulings 1 and 2: the page's description and the home page's card.
export const metadata: Metadata = {
  title: "About | OzCiv",
  description: ABOUT_DESCRIPTION,
  openGraph: {
    title: "About | OzCiv",
    description: ABOUT_DESCRIPTION,
    url: "/about",
    images: [{ url: "/share-card.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};

function Heading({ children }: { children: ReactNode }) {
  return <h2 className={`mt-8 ${H2}`}>{children}</h2>;
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-3">{children}</p>;
}

function Ul({ children }: { children: ReactNode }) {
  return <ul className="mt-3 list-disc space-y-2 pl-5">{children}</ul>;
}

export default function About() {
  return (
    <SiteFrame page="about">
      <article className={`mx-auto max-w-[680px] ${BODY}`}>
        <h1 className={H1}>About OzCiv</h1>

        <Heading>Acknowledgement of Country</Heading>
        <P>
          {
            "OzCiv acknowledges the Traditional Custodians of Country throughout Australia and their continuing connection to land, waters and community, and pays respect to Elders past and present."
          }
        </P>

        <Heading>What this is</Heading>
        <P>
          {
            "OzCiv is a map of Australia drawn as a strategy-game board. Each of the 340 regions that the Australian Bureau of Statistics calls SA3 is a territory of hexes, and each carries real public figures: who lives there, what work is done there, what a house costs, what has flooded or burnt."
          }
        </P>
        <P>
          {
            "Nothing on it is invented. Where a figure is missing, the map says so, and why."
          }
        </P>

        <Heading>How to read it</Heading>
        <Ul>
          <li>
            {
              "Tap a tile to open its region. Every figure has its period beside it and its source one tap away."
            }
          </li>
          <li>
            {
              "A yield is a score from 1 to 10: which tenth of regions this one falls in on one stated quantity, which is always shown underneath. The quantity is a published figure or is worked out from published figures: a median income, a share of local jobs, a count of declared disasters, a house price divided by an income and, for Science, the average of three ranks."
            }
          </li>
          <li>
            {
              'A badge is a playful label for a local economy, decided by a written rule. "Why this badge" shows the rule, its thresholds and the region\'s own numbers.'
            }
          </li>
          <li>
            {
              "Each figure is set beside the same figure for the other regions: where this region stands among them, and the median region's figure, the one in the middle of the 340. That is not the figure for Australia as a whole, which the ABS works out across every person or household, not across regions. There is no overall score, and no place is called best or worst."
            }
          </li>
        </Ul>

        <Heading>Where the map bends the truth</Heading>
        <P>
          {
            "Every region gets a tile, even when it is smaller than one 28 km hex. So eleven cities are drawn larger than life, and the country just outside them is drawn smaller. Statistics are always counted on true boundaries. Only the drawing bends."
          }
        </P>
        <P>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load: the map reads its address once, on load (5.2a, ruling 6) */}
          <a href="/?sources=bends" className={LINK}>
            Every way the map bends the truth
          </a>
        </P>

        <Heading>How it is made</Heading>
        <Ul>
          <li>
            <strong>Regions.</strong>
            {
              " The 340 regions are the ABS's Statistical Areas Level 3, on their 2021 boundaries."
            }
          </li>
          <li>
            <strong>The grid.</strong>
            {
              " A hex is 28 km across and covers 679 km². Every region is given at least one hex, as near its true place as the grid allows. Four far-offshore regions are drawn as inset hexes near the mainland."
            }
          </li>
          <li>
            <strong>The figures.</strong>
            {
              " They come from the 2021 Census and from the latest of each other series its publisher had out in November 2026, when the data was fetched. The 2021 Census was taken during lockdowns in Sydney, Melbourne and Canberra, which affects the counts of where people worked there."
            }
          </li>
          <li>
            <strong>Where things are counted.</strong>
            {
              " People are counted where they live and jobs where the work is done. Each figure's source note says which."
            }
          </li>
          <li>
            <strong>Yields and badges.</strong>
            {
              " They come from two rule files that were frozen on 29 November 2026. The rule files, and the pipeline that builds every number, are in "
            }
            <a href={REPO_URL} className={LINK}>
              {"the project's repository"}
            </a>
            .
          </li>
        </Ul>
        <P>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load: the map reads its address once, on load (5.2a, ruling 6) */}
          <a href="/?sources=1" className={LINK}>
            Every dataset, its licence and how its gaps were handled
          </a>
        </P>

        <Heading>Country and names</Heading>
        <P>
          {
            "The Aboriginal and Torres Strait Islander share of a region's population is shown as a plain statistic. It is never ranked, and no badge or trait uses it. A badge is a label for a local economy, not for who lives there."
          }
        </P>
        <P>
          {
            "Places are shown by their gazetted names, traditional and dual names among them: Uluru, K'gari, Kati Thanda–Lake Eyre, Purnululu."
          }
        </P>

        <Heading>Credit</Heading>
        <P>
          {
            "OzCiv was inspired by Andrej Karpathy's usaciv, a hex map of the United States built from county data. OzCiv is written from scratch."
          }
        </P>

        <Heading>Licences and privacy</Heading>
        <Ul>
          <li>
            <strong>Code:</strong>
            {" MIT."}
          </li>
          <li>
            <strong>Data:</strong>
            {" every dataset keeps its publisher's licence: "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              className={LINK}
            >
              Creative Commons Attribution 4.0
            </a>
            {" for most; "}
            <a
              href="https://creativecommons.org/licenses/by/3.0/au/"
              className={LINK}
            >
              Attribution 3.0 Australia
            </a>
            {", "}
            <a
              href="https://creativecommons.org/licenses/by/2.5/au/"
              className={LINK}
            >
              Attribution 2.5 Australia
            </a>
            {" or "}
            <a
              href="https://creativecommons.org/publicdomain/zero/1.0/"
              className={LINK}
            >
              CC0
            </a>
            {
              " for the others; and a requested citation for the cyclone tracks. OzCiv's figures are based on those datasets. OzCiv has aggregated, re-allocated and summarised them, so they are not the publishers' own figures, and no publisher endorses OzCiv."
            }
          </li>
          <li>
            <strong>Privacy:</strong>
            {" no accounts, no cookies and no analytics."}
          </li>
          <li>
            <strong>Share images</strong>
            {" are set in Roboto Condensed, used under its open licence."}
          </li>
        </Ul>
      </article>
    </SiteFrame>
  );
}
