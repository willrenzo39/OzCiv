# HANDOFF — 2026-12-05 — after session 6.1d (built, not pushed); row 12 needs Fable

## State now

- **6.1d is built** on `p6/6.1d-load`: code in `b01797a`, this hand-off in the commit after it. Not pushed, no pull request (Renzo's word starts both).
- **Row 12 is red: `npm run shots` changes pictures** (below, "Row 12: the pictures"). Every finish-line command exits 0, `npm run lighthouse` included. The question went to the planning session; `reports/` is left as committed.
- **Next:** Fable's ruling on row 12 and Fable's check of 6.1d, then Renzo's push and merge, then **6.2**.
- **What is built:**
  - **The first file:** `src/app/data/first.v1.json/route.ts` (`force-static`, through `readSiteData()`) builds `out/data/first.v1.json` from `firstFile()` in `src/lib/data.ts`: each region without `flags`, `aka`, `topIndustries`, `wonders`, `metrics` = `{ population }`. 175,879 bytes, 20.6 KB gzipped.
  - **Two stages** in `src/lib/data.ts`: `loadFirstStage()` (the first file and hexes, terrain, map, points, badges, yields) and `loadRest(first)` (regions, national, sources), each file checked for `version` 1 as it arrives. `loadSiteData` is gone (nothing called it). `FIRST_STAGE` lists the seven names, shared with the preloads.
  - **The page** (`HexMap.tsx`): `data-mounted` as the effect starts; the controller is made and draws on the first stage (`data-first`); the rest is asked for after rAF → rAF → `setTimeout(0)`, once a page load; when it is in, the controller is told the sheet height and `wake()`s (listeners attach, `data-ready`), and the page's controller reference is set then. The legend card waits for the rest; the pill shows from the first stage. Any failure, at either stage, destroys the controller, cancels a pending Receipts drawer and shows today's failed page.
  - **Preloads:** `MapPage.tsx` calls `preload()` of `react-dom` for the seven files with `{ as: "fetch", crossOrigin: "anonymous" }`.
  - **The compiler holds the first stage (ruling 9):** type `FirstStage` in `data.ts`; `MapController`, `NamesLayer`, `buildScene`, `buildTopology`, `parseAddress`, `pillStrip`, `buildNoteCities` and what they call take it. Its regions' `metrics` allow `population` only. **No field joined the first file:** tsc found no read beyond it. `src/lib/first-stage.test.ts` holds `@ts-expect-error` checks that a second metric, `national` and a dropped field do not compile.
  - **`npm run size`** prints and gates `out/data/` (ruling 1). **`npm run lighthouse`** is `tests/lighthouse.mjs` + `tests/lighthouse-lib.mjs` (ruling 2). **`e2e/serve-out.mjs --gzip`** gzips at level 9 every non-image response for a request that accepts gzip, cached in memory.
  - **`lighthouse` 13.7.0** in `devDependencies` (approved). `npm audit` and `npm audit --omit=dev`: 0 vulnerabilities.
- **Earlier test files edited, as ruled and no others:** the two loader tests in `src/lib/data.test.ts` (ruling 4); in `e2e/first-second.spec.ts` row 2, the one wait and its comment (ruling 5), kept as `Promise.all([firstAsk, data-mounted])` so `firstAsk` stays used.
- **Ruling 2's calls:** every call was taken as written; nothing differed. The package ships `readme.md` only (it points at a `docs/readme.md` not in the tarball); `core/index.js` gives `lighthouse(url, flags, config, page)`.
- **No ruled stop was hit.** Ruling 9: no extra metric, nothing of `national` or `sources`. Ruling 11: `npm run lighthouse` passed both times it ran. Row 12 is not a ruled stop, but a picture rewritten is a design call, so it waits for Fable.
- **Logs:** `side-session-notes/local_8e27c7c5-…/6.1d-logs/` (outside the repository): `red-*.log`, `green-*.log`, `review-*.log`, `lighthouse-1.log`, `finish.sh`, `finish-codes.txt`, `finish-*.log`, `shots-*.log`, and `shots-diff/` (the old and new pictures, crops, and the probe scripts).

## Gate status

| Row | Result | Evidence |
| --- | --- | --- |
| 1 The data gate | pass: `src/lib/size-data.test.ts` (500,000 passes, 500,001 fails, rest ungated, printing), red first (5 failed: `dataReport` missing). `npm run size` prints and passes, below | `red-unit.log`, `finish-size.log` |
| 2 The Lighthouse gate | pass: `src/lib/lighthouse.test.ts` (89 / 94 / 2,501 each fail alone, 90 / 95 / 2,500 pass; origin for a set `OZCIV_E2E_URL`, the server for unset or empty), red first (import failed). `npm run lighthouse` red first: "Missing script"; now exits 0, below | `red-unit.log`, `red-commands.log`, `finish-lighthouse.log` |
| 3 The first file | pass: unit test on the committed `regions.v1.json` (340, in order, each equal) and e2e `/data/first.v1.json` equal. Red first: unit import failed; e2e 404 | `red-unit.log`, `red-load.log` |
| 4 Each file once | pass on `/` and `/r/sydney-inner-city`: ten files once each, the rest's three asked for with `data-first="true"` (read at call time by a wrapped `fetch`). Red first: `first.v1.json` never asked | `red-load.log` |
| 5 The map before the rest | pass on the three windows: held, `data-first`, no `data-ready`, base canvas > 1 colour; at 390 × 844 the pill and its note's text. Red first: no `data-first` | `red-load.log` |
| 6 Nothing answers yet | pass: click, wheel, right arrow, rail's second button: address, `data-layer`, three canvases unchanged, no panel. Red first: no `data-first` | `red-load.log` |
| 7 A region page is as built | pass: panel and chip-row boxes within 0.5 px of their boxes 1 s after `data-ready`. Red first: no `data-first` | `red-load.log` |
| 8 No picture changes | pass on the three windows: canvases held = 1 s after ready; then a click on `/` shows a panel. Red first: no `data-first` | `red-load.log` |
| 9 The note pressed early | pass: pressed held, the drawer is open once released. Red first: no `data-first` | `red-load.log` |
| 10 The preloads | pass: seven `preload` links, `as="fetch"`, `crossOrigin` `"anonymous"`, on the two map pages; no console warning or error until 4 s after load; none on `/regions` and `/about`. Red first on the map pages: no preloads (the `/regions`, `/about` cases are guards and passed on main) | `red-load.log` |
| 11 Failure | pass: `hexes` aborted, and `national` aborted after `data-first`: the sentence, no canvas, no pill, console error with `<file>: could not be fetched`. Red first: the second case (no `data-first`); the first case is a guard and passed on main | `red-load.log` |
| 12 Nothing else changes | **fail:** the finish line's commands all exit 0, and earlier test files are edited only as ruled, but `shots` rewrites four pictures every run and two more some runs (below) | `finish-codes.txt`, `shots-diff/` |

`e2e/load.spec.ts` (desktop project only): 19 tests, 27.7 s locally (the ticket allows a minute in CI). One more test than the rows: the review's sheet-height case below.

**Finish line** on `b01797a`, with nothing else running, tree clean at the start (`finish.sh`, `finish-codes.txt`): all eleven exit 0.
- `npm ci` 31 s, `format:check`, `lint`, `typecheck`, `npm test` (458 passed, 41 files), `build`.
- `test:e2e`: 394 passed, 318 skipped (6.1c: 375 passed; 6.1d adds 19).
- `size` (below), `perf` (12 passed, 2 skipped), `shots` (48 passed), `lighthouse` (169 s).
- **`git status --porcelain reports/` was not empty** after `shots`: six pictures (next section). They were restored with `git checkout -- reports/`.

### Row 12: the pictures

| Picture | Every run? | Pixels off | Most off (of 255) | Where |
| --- | --- | --- | --- | --- |
| `reports/panel/1024x768-sydney.png` | yes, 5 of 5, same bytes | 42 | 1 | the panel's two dotted rules (y 276, 320) |
| `reports/renderer/1024x768-sydney.png` | yes | 42 | 1 | the same |
| `reports/panel/888x378-sydney.png` | yes | 28 | 1 | the panel's dotted rules |
| `reports/panel/390x844-sydney-full-money.png` | yes | 21 | 18 | the logo's top edge |
| `reports/renderer/390x844-insets.png` | 2 of 5 | 70 | 35 | the logo, the search box, the first chips |
| `reports/renderer/390x844-national.png` | 2 of 5 | 70 | 35 | the same |

- Side by side they look the same (`shots-diff/cmp_*.png`).
- **`main`'s code** (`de51404`, built in a separate worktree on this PC) ran `shots` twice with no changed picture.
- **What is identical in the two builds** at the moment of the picture, on `/?r=11703` at 1,024 × 768: the CSS file (same hash), the DOM apart from `data-mounted`, `data-first` and the preload links, every element's box to four decimals, each element's computed colours, transform, opacity and position, the panel's scroll, the running animations (all `rise` finished), and the three canvases' `toDataURL()`.
- The dotted rule's box starts at y = 275.5156. `main` paints its dots 181 with gaps 220, and 6.1d paints them 180 and 221 (the rule's own colour and the panel's own colour). So the same box is rasterised with different anti-aliasing at a half pixel.
- **What did not move it:** a 1,500 ms hold on all files (`main`) or on the rest or the first (6.1d); 3 s instead of 0.7 s before the picture; a scroll or a resize of the window before it; the HTML without the preload links; the pill rendered only once the rest is in; the controller made only after the rest is in; Chromium's GPU-raster flags; a canvas drawn before the page on `main`.
- **Not found:** the cause. `shots.spec.ts` is an earlier file and was not touched.

**`npm run size`** prints (finish line):

```
out/data/
  20.6 KB  first.v1.json
  20.9 KB  hexes.v1.json
   2.6 KB  terrain.v1.json
   1.4 KB  map.v1.json
  18.0 KB  points.v1.json
   3.0 KB  badges.v1.json
   1.0 KB  yields.v1.json
First stage: 67.5 KB gzipped (level 9), limit 500.0 KB.
 175.6 KB  regions.v1.json
   6.6 KB  national.v1.json
   6.3 KB  sources.v1.json
The rest (not gated): 188.5 KB; all 10 files: 256.0 KB.
```
The script lines are as before: first load 177.9 KB of 200 on `/` and on `/r/sydney-inner-city`.

**`npm run lighthouse`**, run twice in all (Chromium 159.0.8154.6, Playwright's own; 5 phone runs a page, middle values, then one run on the ordinary line):

| Page | Run | Performance (five) | Accessibility | Largest paint | Blocking time | Layout shift | Ordinary line |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | 1 | 92 (92, 92, 93, 92, 91) | 100 (all) | 2,783 ms | 209 ms | 0.000 | 895 ms |
| `/` | 2 | 96 (95, 96, 96, 96, 95) | 100 (all) | 2,726 ms | 78 ms | 0.000 | 882 ms |
| `/r/sydney-inner-city` | 1 | 95 (95, 95, 96, 96, 95) | 100 | 2,865 ms | 64 ms | 0.001 | 944 ms |
| `/r/sydney-inner-city` | 2 | 95 (95, 95, 95, 96, 95) | 100 | 2,866 ms | 63 ms | 0.001 | 944 ms |
| `/regions` | 1 | 99 (99, 99, 96, 99, 98) | 100 | 1,351 ms | 123 ms | 0.000 | 482 ms |
| `/regions` | 2 | 99 (98, 94, 99, 99, 99) | 100 | 1,352 ms | 123 ms | 0.000 | 482 ms |
| `/about` | 1 | 100 (all) | 100 | 751 ms | 10 ms | 0.000 | 301 ms |
| `/about` | 2 | 100 (all) | 100 | 751 ms | 39 ms | 0.000 | 301 ms |

Run 1 was before the review's fixes (`lighthouse-1.log`, 2 min 50 s); run 2 is the finish line's on `b01797a` (`finish-lighthouse.log`). Both printed "Every page meets the bar" and exited 0. The middle columns are the middle of five; the ordinary line is one run.

## Review (6.1d)

Three read-only reviewers: quality, security, the spec.

- **Fixed:**
  - A sheet height chosen before the rest was in never reached the controller (it was told only through the page's reference, set at wake). The controller is now told the sheet at wake; a test in `load.spec.ts` presses the pill's strip held on a phone and checks the bands end where a press after the load leaves them.
  - The pill's legend button said `aria-expanded="true"` while the card could not show; `open` is now `legendOpen && data !== null`.
  - `data.test.ts`'s failure test served files that would also fail other checks; it now serves valid files with one 404 (points).
  - `load.spec.ts`: row 10's `/regions` and `/about` now set their window; row 9 waits 1 s before reading that no drawer opened early.
  - `middle()` in `lighthouse-lib.mjs` returns NaN when any run's figure is missing, so a missing score fails the gate (tested).
  - One list of the first stage's names (`FIRST_STAGE`) for the loader and the preloads.
  - `npm run lighthouse` exits 130 on Ctrl-C and rejects if the server cannot start.
- **Security:** no Critical or Warning; `npm audit` clean. Info: the test server listens on all interfaces and stops on a malformed address (pre-existing); the free-port probe has a small race; the first file is only version-checked.
- **Left, low (Opus-ready if wanted):**
  - `loadRest` does not check the rest against the first file (count, codes). A mixed deploy could misalign them; both come from one build today.
  - Ruling 4's letter says the per-hex check runs "on each file as it arrives"; it runs once hexes and terrain are both in (terrain's check needs hexes' count). The version check does run per file. No row sees the difference.
  - The rest's timers are not cancelled on unmount (`liveRef` keeps it correct); in dev, StrictMode fetches the first stage twice.
  - `HexMap.tsx` was over the size limit before and is longer now; `load.spec.ts` is ~420 lines.
  - `npm run lighthouse` does not stop its server on SIGTERM (only Ctrl-C and normal end).
- **Spec drift, kept:** each run's score printed beside the middle; extra assertions in rows 3 and 10; the sheet-height test.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked on 2026-12-05 with `sha256sum` after the finish line; unchanged.

## Next session

- **Fable rules on row 12**, then Fable's check of 6.1d, then Renzo pushes `p6/6.1d-load` and opens the pull request; then **6.2**, the end-to-end audit.
- Resume prompt for planning: "Read HANDOFF.md in the OzCiv repository. You are the planning session. 6.1d is built on `p6/6.1d-load` (not pushed); row 12's pictures need a ruling, then check it."

## Tier-tagged open items

- **Opus-ready:** the "Left, low" review items above, if Fable wants any.
- **Still-needs-Fable:**
  - **Row 12:** commit the six re-taken pictures (as 6.1b's ruling 8 did for three), or hold the ticket until the cause is found. If re-taken, the two that change only some runs need a decision too: they would still flip.
  - Fable's check of 6.1d.
  - Carried from 6.1c: under `OZCIV_E2E_URL`, what the tests that read `out/` should do (`site-files.spec.ts`, `region-pages.spec.ts`). 6.3 runs the suite that way.
  - Carried from 6.1b: ruling 8 (three pictures re-taken), ruling 6 as amended, the reading of ruling 2 for the URL test's bound.
  - **6.2**, the end-to-end audit.
- **Renzo-only:**
  - Push `p6/6.1d-load`, open the pull request, merge.
  - Unchanged: `docs/handoff-archive/2026-12-05-after-6.1a-merge.md`, "Renzo-only", items 2 to 6; and at 6.3's first deploy, confirm the share tags carry the production address.

## Gotchas found this session

- **`next build` type-checks the test files**, so a red build of main's code with the new tests present fails at compile. For the red e2e run, move the new tests aside, build main's code, put them back.
- **`npm run shots` can change pictures by a level or two with nothing visible changed.** Diff with Pillow (`ImageChops.difference`), and compare against `main` built in a `git worktree` before blaming the change.
- **A Python heredoc turned `\b` into a backspace** again (as in 6.1c), this time in `serve-out.mjs`'s gzip test. Check written regular expressions with `grep -P '\x08'`.
