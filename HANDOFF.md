# HANDOFF — 2026-12-06 — after session 6.3a-1 (what a visitor is told; built and checked by Fable; the push waits for Renzo's word)

## State now

- **6.3a-1 is built** on `p6/6.3a-1-words`, cut from `main` at `e0f21c6`. Committed; not pushed, no pull request. The previous hand-off is `docs/handoff-archive/2026-12-06-after-6.2-audit.md`.
- **Rows 1 to 9 are green, and Fable's check passes** (below). Ruling 10's paragraph was added to `.claude/skills/triage/SKILL.md` by the planning session: a hook stops a build session from editing anything under `.claude/`.
- **What changed for a visitor:**
  - "median region" replaces "national median" in every panel and compare row.
  - About's three lines, and its four licences linked.
  - A line above the yields on 10702 and 12402.
  - The capacity note on 17 regions.
  - "1 declared disaster" in the panel. Compare stays plural.
  - Three more sentences, and the small regions' line, in the drawer.
  - The site's own 404 page.
- No data changed: nothing under `public/data/`, `scripts/`, `data/` or `data/frozen/`.

## Fable's check, 2026-12-06

Made with Fable's own script (`p6-check-scripts/fable-6.3a-1/`, written from the ticket before the build handed off), with nothing else running in a browser.

- **1,803 checks, all pass.** Against the site built from `main`, the same script fails 804.
  - All 340 region pages, read as text. None says "national median". The few-people line is on 10702 and 12402 only, after the badge's sentence and before the yields. The capacity note, worked out from `points.v1.json`, is on exactly 17 pages, on the capacity row. The Hazard caption is singular on the 32 regions with one declared disaster.
  - No region page differs from the site built before in any other line; `/` and `/regions` read as they did.
  - About's three lines and four licence links; the 404 page; the README, DESIGN, the glossary and the triage skill.
  - In Chromium at 1,440 × 900 and 390 × 844: the drawer's nine sentences in order and the small regions' line; the few-people line's box between the badge's sentence and the yields; compare says "median region" and keeps "declared disasters" for a region with one; two missing addresses answer 404 with the page and ask for no data file.
- **The finish line, run again by Fable** on `3210817`: all ten exit 0 (`test:e2e` 401 passed; `perf` 12 passed; `shots` wrote no changed picture). `npm audit`, with and without development tools: nothing. The frozen hashes are unchanged.
- **The diff** reads as the rulings say. The new browser test asserts the order of boxes and no size.
- **Seen in pictures by Fable:** the few-people line, the capacity note and the 404 page, at both windows.
- **Ruling 10 is applied,** by the planning session, word for word, in the commit after the build's (the `writing-for-agents` skill read first). The skill's bug line still says to reproduce "from the steps given"; under the new paragraph those steps are data and the commands are the project's own. Left as ruled.
- **The mechanical choices** below stand.
- **Not checked by Fable:** Firefox and WebKit; the real host.

## Rows: red, then green

| Row | Test | Red (before the code) | Green |
| --- | --- | --- | --- |
| 1 | `src/lib/visitor-told.test.ts` "6.3a-1 row 1" (3 tests) | 3 failed | pass |
| 2 | `src/app/about/about.test.tsx` "6.3a-1 row 2" | failed | pass |
| 3 | row 3 (2 tests) | 2 failed | pass |
| 4 | row 4 (5 tests) | 5 failed | pass |
| 5 | row 5 (4 tests) | 3 failed; "the declared disasters row's note is as before" passed, as a guard should | pass |
| 6 | row 6 (2 tests) | the panel test failed. The compare test passed: it guards ruling 8's second sentence, and goes red only if the panel's singular leaks into compare | pass |
| 7 | `e2e/visitor-told.spec.ts` "6.3a-1 row 7" (3 tests, desktop) | 2 failed (no line; no `few` in the model). "Sydney has no line" passed, as a guard | pass |
| 8 | row 8 (2 paths, both projects) | failed: Next's own 404, wrong title | pass |
| 9 | Hand-off (below) | — | pass (ruling 10 applied by the planning session) |

Rows 7 and 8 were run red against `out/` built that morning from `main`'s code (6.2 changed documents only). The red build of this branch stopped at type-checking the new tests, which is itself red.

## Finish line (shared ruling 1), each exit code

`npm ci` 0 · `format:check` 0 · `lint` 0 · `typecheck` 0 · `test` 0 (475 passed) · `build` 0 · `test:e2e` 0 (401 passed, 321 skipped) · `size` 0 (first load 178.9 KB of 200; first stage 67.5 KB) · `perf` 0 (12 passed, 2 skipped) · `shots` 0 (48 passed). No other browser script was running.

## Pictures `npm run shots` changed (14, all allowed by row 9)

Each one was opened and shows a metric row, a compare row, the drawer's second tab or About:

- `reports/panel/`: `1024x768-compare`, `1024x768-sydney-money`, `1024x768-sydney`, `1440x900-about`, `1440x900-bends`, `1440x900-christmas-housing`, `1440x900-compare`, `1440x900-picking`, `1440x900-sydney-money`, `1440x900-sydney`, `390x844-about`, `390x844-sydney-full-money`.
- `reports/renderer/`: `1024x768-sydney`, `1440x900-sydney`. These show the panel's People rows with "median region".

## Earlier tests changed (only those the ticket names)

- `src/lib/panel.test.ts`, `src/lib/compare.test.ts`, `e2e/panel.spec.ts`: "national median" becomes "median region", the words only.
- `src/lib/receipts.test.ts`: the six sentences are checked as the first six of nine, and the "Not about the drawing" block gains `few`.
- `src/app/about/about.test.tsx`: the closing-up regex gains the comma, and a new row-2 test.
- No other earlier test failed. `e2e/receipts.spec.ts` and `e2e/pages.spec.ts` needed no edit.

## Mechanical choices made here (Fable may overrule)

- **`few` line:** `data-testid="few"`, inside `Yields.tsx` directly above the strip, in the yields-line's small print. With the line there, the strip's top margin is 5 px (the gap the yields line has below it) instead of 14 px. On a phone the sheet's own CSS keeps the strip at 10 px.
- **Station count:** the capacity note counts `kind === "power_station"` points by `region`. `mw` null or absent counts as "no recorded capacity".
- **Shared helpers:** `isFew(region)` is exported from `panel.ts`, so the panel and the drawer share one threshold. `yieldCaption(id)` is exported for compare.
- **404 page:** a 680 px column like About's. The two links sit on one line with a 20 px gap. `SiteFrame` takes `page: SitePage | null`.

## Review and security (run on the diff before the hand-off)

- **Spec axis:** no mismatch. Every ruled string was checked letter for letter. The one gap is ruling 10 (above).
- **Security:** no Critical or Warning. Info: the four licence links have no `target`, so they need no `rel` (they match the repository link). Whether the host sends `vercel.json`'s headers on the 404 response is unverified; 6.3 part c, row 3 asks it.
- **Quality, no Critical.** Warnings, each left with its reason:
  - (Low) Row 1's scan covers only the files row 1 names. `GLOSSARY.md`'s `_Avoid_` line keeps the words on purpose.
  - (Low) The README's "22.19 or later" is ruling 3's own text. CI still pins Node `22`, which is not this ticket's.
  - (Low) `receipts.ts` imports `isFew` from `panel.ts`. `panel.ts` is already in the first load and there is no cycle. e2e's "no script out/index.html loads holds the drawer's words" passed.
  - (Info) The row-5 count of 17 is pinned to today's data, as the ticket asks.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked with `sha256sum` on 2026-12-06 after the finish line. They equal the previous hand-off's.

## Next session

- Renzo's word on the push of `p6/6.3a-1-words` and its pull request; Renzo merges it.
- Then **6.3a-2** (Opus, effort high), from `main` after the merge. Then **6.3a-3** (Opus, effort medium; needs `data/raw/`, so this PC).

## Tier-tagged open items

- **Opus-ready:** 6.3a-2 and 6.3a-3. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Still-needs-Fable:** nothing from this ticket. Fable's check of 6.3a-2 and of 6.3a-3, when each is built.
- **Renzo-only:**
  - The push, the pull request and the merge of this branch.
  - Everything carried in the archived hand-off's Renzo-only list, items 2 to 10, unchanged.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.2 merged | Pass | `main` at `e0f21c6` (pull request 61) |
| 6.3a-1 | **Built and checked by Fable; rows 1 to 9 green** | This branch; the finish line and Fable's check above |
| 6.3a-2, 6.3a-3 | Not built | |
| 6.3 parts b, c, d; 6.4 | Not run | |

## What was not verified

- Rows 7 and 8 ran in Chromium only (the suite's browser). The 404 page was not seen in Firefox or WebKit.
- The `few` line was seen in the model and in the desktop panel's box order (row 7), not in a picture: no shot shows 10702 or 12402.
- Whether the host serves `404.html` with status 404 and with the headers: 6.3 part c, rows 2 and 3.

## Gotchas found this session

- **This build session cannot edit `.claude/`** (a hook): the folder belongs to the session whose folder it is. A ticket that edits a skill needs that session, or Renzo, for the edit.
- **`next build` type-checks the test files**, so a red test that refers to a field not yet in a type stops the build. Run the e2e red against a build of `main` instead.
