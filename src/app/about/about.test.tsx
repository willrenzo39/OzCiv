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
      .replace(/ ([.:])/g, "$1")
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
