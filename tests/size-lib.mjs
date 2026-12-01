// The first-load gate's sums (PLAN §13.4; PHASES §7, shared ruling 7; session 5.1a, ruling 1).
// `tests/size.mjs` runs them on the built out/index.html; src/lib/size.test.ts on made-up pages.

/** At most 200 KB gzipped, counting what a current browser downloads. */
export const LIMIT = 200_000;

const kb = (n) => `${(n / 1000).toFixed(1)} KB`;

/**
 * Every <script> tag of `html`. A script with a `src` is measured by `sizeOf(src)`, its gzipped
 * size in bytes; an inline one carries no file and is returned as its text. `modern` adds up the
 * script files that are not `nomodule` (what a current browser downloads); `withNomodule` adds
 * up all of them.
 */
export function firstLoad(html, sizeOf) {
  const files = [];
  const inline = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    // Double-quoted, single-quoted or bare: a script file is never counted as inline.
    const q = /(?:^|\s)src=(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/i.exec(m[1]);
    const src = q?.[1] ?? q?.[2] ?? q?.[3];
    if (!src) {
      inline.push(m[2]);
      continue;
    }
    files.push({
      src,
      bytes: sizeOf(src),
      nomodule: /(?:^|\s)nomodule\b/i.test(m[1]),
    });
  }
  const sum = (list) => list.reduce((a, f) => a + f.bytes, 0);
  return {
    modern: sum(files.filter((f) => !f.nomodule)),
    withNomodule: sum(files),
    files,
    inline,
  };
}

/** The lines `npm run size` prints, and whether the first load is within the limit. */
export function report({ modern, withNomodule, files }) {
  const lines = files.map(
    (f) =>
      `${kb(f.bytes).padStart(9)}  ${f.src}${f.nomodule ? "  (nomodule)" : ""}`,
  );
  lines.push(
    `First load: ${kb(modern)} gzipped (level 9), limit ${kb(LIMIT)}; ${kb(withNomodule)} with the nomodule polyfills, which a current browser skips.`,
  );
  const pass = modern <= LIMIT;
  if (!pass) lines.push(`Over the limit by ${kb(modern - LIMIT)}.`);
  return { pass, lines };
}
