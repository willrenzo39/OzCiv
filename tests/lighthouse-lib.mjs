// `npm run lighthouse`'s pure parts (PHASES 6.1d, ruling 2): a page's figures from its runs, the
// verdict against PLAN §13.4's bar, and where the site is read. `tests/lighthouse.mjs` runs them on
// real Lighthouse results; src/lib/lighthouse.test.ts on made-up ones.

/** PLAN §13.4: Lighthouse's phone run, and the largest paint on the ordinary line. */
export const BAR = { performance: 90, accessibility: 95, ordinaryLcpMs: 2500 };

/**
 * The middle value of a list of numbers (of five runs, the third smallest). NaN if any is not a
 * number (a run that read nothing), so the page fails rather than drop the run.
 */
export function middle(values) {
  if (values.some((v) => Number.isNaN(v))) return Number.NaN;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

const score = (lhr, name) => lhr.categories[name]?.score ?? Number.NaN;
const audit = (lhr, id) => lhr.audits[id]?.numericValue ?? Number.NaN;

/**
 * A page's figures: the middle of its runs' scores (each times 100 and rounded) and of each of
 * largest paint, blocking time and layout shift on its own; and the ordinary line's largest paint.
 */
export function pageFigures(page, runs, ordinary) {
  const mid = (read) => middle(runs.map(read));
  return {
    page,
    performance: Math.round(mid((r) => score(r, "performance")) * 100),
    accessibility: Math.round(mid((r) => score(r, "accessibility")) * 100),
    lcp: mid((r) => audit(r, "largest-contentful-paint")),
    tbt: mid((r) => audit(r, "total-blocking-time")),
    cls: mid((r) => audit(r, "cumulative-layout-shift")),
    ordinaryLcp: audit(ordinary, "largest-contentful-paint"),
  };
}

/** Whether every page meets the bar, and a line for each figure that does not. */
export function verdict(pages) {
  const failures = [];
  if (pages.length === 0) failures.push("no page was read");
  for (const p of pages) {
    if (!(p.performance >= BAR.performance))
      failures.push(
        `${p.page}: Performance ${p.performance}, below ${BAR.performance}`,
      );
    if (!(p.accessibility >= BAR.accessibility))
      failures.push(
        `${p.page}: Accessibility ${p.accessibility}, below ${BAR.accessibility}`,
      );
    if (!(p.ordinaryLcp <= BAR.ordinaryLcpMs))
      failures.push(
        `${p.page}: largest paint on the ordinary line ${Math.round(p.ordinaryLcp)} ms, over ${BAR.ordinaryLcpMs} ms`,
      );
  }
  return { pass: failures.length === 0, failures };
}

/**
 * Where the site is read: with OZCIV_E2E_URL set and not empty (6.1c, ruling 6), that address's
 * origin and no server; else out/, served by the command.
 */
export function siteTarget(env) {
  const url = env.OZCIV_E2E_URL;
  if (url) return { serve: false, origin: new URL(url).origin };
  return { serve: true };
}
