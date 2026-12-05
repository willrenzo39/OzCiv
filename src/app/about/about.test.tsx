// Session 5.2b, ruling 3: the About page is docs/copy/about.md word for word (from the review: row 6
// checks only the headings and one sentence, so a changed paragraph would pass it).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { REPO_URL } from "../../lib/site";
import About from "./page";

const md = readFileSync(join(process.cwd(), "docs/copy/about.md"), "utf8");
// The notes above the file's `---` and its closing comment are not on the page.
const body = md.slice(md.indexOf("\n---\n") + 5, md.indexOf("<!--"));
const html = renderToStaticMarkup(<About />);
const article = html.slice(
  html.indexOf("<article"),
  html.indexOf("</article>"),
);

const decode = (s: string) =>
  s
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
const words = (s: string) => s.split(/\s+/).filter(Boolean).join(" ");

describe("About", () => {
  it("is the file's words, in order, under the page's own title", () => {
    const want = words(
      body
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/\*\*/g, "")
        .replace(/^(## |- )/gm, ""),
    );
    const got = words(decode(article.replace(/<[^>]+>/g, " ")))
      .replace(/ ([.:,])/g, "$1")
      .replace(/^About OzCiv /, "");
    expect(got).toBe(want);
  });

  it("makes each [words](address) a link, REPO being the repository", () => {
    const want = [...body.matchAll(/\[([^\]]+)\]\(([^)]*)\)/g)].map((m) => [
      m[1],
      m[2] === "REPO" ? REPO_URL : m[2],
    ]);
    const got = [
      ...article.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g),
    ].map((m) => [decode(m[2]), decode(m[1])]);
    expect(got).toEqual(want);
  });

  it("6.3a-1 row 2: ruling 2's three lines, word for word, and ruling 3's four licences linked", () => {
    const lines = [
      "A yield is a score from 1 to 10: which tenth of regions this one falls in on one stated quantity, which is always shown underneath. The quantity is a published figure or is worked out from published figures: a median income, a share of local jobs, a count of declared disasters, a house price divided by an income and, for Science, the average of three ranks.",
      "Each figure is set beside the same figure for the other regions: where this region stands among them, and the median region's figure, the one in the middle of the 340. That is not the figure for Australia as a whole, which the ABS works out across every person or household, not across regions. There is no overall score, and no place is called best or worst.",
      "Places are shown by their gazetted names, traditional and dual names among them: Uluru, K'gari, Kati Thanda–Lake Eyre, Purnululu.",
    ];
    const text = decode(article.replace(/<[^>]+>/g, ""));
    for (const line of lines) {
      expect(body).toContain(line);
      expect(text).toContain(line);
    }
    expect(body).toContain(
      "**Data:** every dataset keeps its publisher's licence: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) for most; [Attribution 3.0 Australia](https://creativecommons.org/licenses/by/3.0/au/), [Attribution 2.5 Australia](https://creativecommons.org/licenses/by/2.5/au/) or [CC0](https://creativecommons.org/publicdomain/zero/1.0/) for the others; and a requested citation for the cyclone tracks. OzCiv's figures are based on those datasets. OzCiv has aggregated, re-allocated and summarised them, so they are not the publishers' own figures, and no publisher endorses OzCiv.",
    );
    const links = new Map(
      [...article.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(
        (m) => [decode(m[2]), decode(m[1])],
      ),
    );
    expect(links.get("Creative Commons Attribution 4.0")).toBe(
      "https://creativecommons.org/licenses/by/4.0/",
    );
    expect(links.get("Attribution 3.0 Australia")).toBe(
      "https://creativecommons.org/licenses/by/3.0/au/",
    );
    expect(links.get("Attribution 2.5 Australia")).toBe(
      "https://creativecommons.org/licenses/by/2.5/au/",
    );
    expect(links.get("CC0")).toBe(
      "https://creativecommons.org/publicdomain/zero/1.0/",
    );
  });

  it("makes each **words** strong and each ## an h2", () => {
    const strong = [...body.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);
    expect(
      [...article.matchAll(/<strong>([^<]+)<\/strong>/g)].map((m) =>
        decode(m[1]),
      ),
    ).toEqual(strong);
    const h2 = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
    expect(
      [...article.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => decode(m[1])),
    ).toEqual(h2);
  });
});
