# HANDOFF — 2026-12-04 — 5.2d merged (#47); 5.3 waits for Renzo's list

## State now

- **5.2d is merged** (pull request #47, `c1c576f` on `main`). Fable's check of it found no fault (its section is below); the review's findings are ruled in the ticket's ruling 7.
- **5.3, the fidelity pass, is under way** on `p5/5.3-fidelity` (from `main` at `c1c576f`; Renzo said "merged, go ahead with 5.3" on 2026-12-04). It writes no code. **It waits for task 1, which is Renzo's:** his list of what reads wrong in the pictures. Nothing is ruled and no ticket is cut yet.
- **A sheet for task 1** is at `reports/fidelity/index.html` on Renzo's machine: each of the 48 committed pictures beside the mock photographed at the same window size (23 pictures of the design, in `reports/fidelity/mock/`), a box for a note under each, and "Copy my list". The folder is not in the repository (`.git/info/exclude` keeps it out). It is rebuilt by `fable-5.3/sheet.mjs` among Fable's scripts, and `check-sheet.mjs` there checks it: every picture loads, each pair is the same size, notes survive a reload.
- 5.2c's record (merged as #46) is now `docs/handoff-archive/2026-12-04-after-5.2c.md`.
- What 5.2d added: `e2e/journeys.spec.ts` (rows 1 to 7), `reports/phase-5-gate.md` (the gate's 112 rows), this file and three lines of `docs/retro.md`. No source file, picture, earlier test, package file or anything under `data/` changed.

## Session 5.2d: the acceptance rows

The rows test code that was already built, so there was no red run. To show the new checks can fail, two faults were planted in a throwaway copy of the spec (deleted after): an image from `http://127.0.0.1:9` in journey 1 failed row 6 ("requests to another host"), and dropping the Australian Bureau of Statistics from the publishers failed row 7 on the first row's note. My own first run failed row 7 on the test's mistake (the drawer names cities by `shortName`, "Sydney", not "Greater Sydney"); fixed in the test.

| # | Check | Result |
| --- | --- | --- |
| 1 | Journey 1, "Byron" typed and chosen: 11201 and "Richmond Valley - Coastal" (sheet at half on the phone) | Pass, three sizes |
| 2 | Journey 2: search, Close, `/?v=…`, tap hex 11169, the income row (reached by finger swipes on the phone), "Open in Data & Sources": `a4-census-gcp` in view and focused, "CC BY 4.0"; the title's `href` and `rel` read, not followed | Pass, three sizes |
| 3 | Journey 3: two conditions, "at least 2.5" with "5.76" and "at least 1.5" with "4.10", each ✓ (tapped open on the phone) | Pass, three sizes |
| 4 | Journey 4: Compare, "melbourne city": both named, "$2,222" (A) over "$1,677" (B), two diamonds | Pass, three sizes |
| 5 | Journey 5: `/r/sydney-inner-city` cold gives the region view and the same `data-s/cx/cy` as `/?r=11703`; the card is a PNG of 1,200 × 630 | Pass, three sizes |
| 6 | Every request (and any web socket) in each journey went to `localhost:4173`; `data:` and `blob:` left out | Pass, in all 15 journey runs |
| 7 | Honesty at 1,440 × 900 on 11703 and 90101: 29 rows, each a period and a note naming one of `sources.v1.json`'s publishers; six yields, each a figure or "no data"; the badge's conditions (2 and 1) with threshold and value; the eleven cities on the second tab. 90101: four rows and Housing "no data"; both: one row "not applicable" | Pass |
| 8 | This hand-off and `reports/phase-5-gate.md` | Pass |

**Finish line** (5.1b's), in order, on the final code but for the one test fix below, nothing else running: `npm ci` 29 s, `format:check`, `lint`, `typecheck`, `test`, `build` 20 s, `test:e2e` 118 s, `size`, `perf` 139 s, `shots` 45 s. **Every step exited 0, the first time.**
- **Unit tests: 371** passed (34 files). **E2e: 274 passed, 198 skipped** (257 and 181 before; the new file is 34 tests, 17 run).
- After the finish line, the review's one fix (`e2e/journeys.spec.ts`'s swipe helper now detaches its CDP session) was re-run alone: 17 passed; `eslint`, `tsc` and `prettier` clean on it.

## Final numbers (ruling 4)

- **First load: 176.8 KB** gzipped for `/` and for `/r/sydney-inner-city` (limit 200; 216.3 KB with the `nomodule` polyfills).
- **Build: 20 s** (`npm run build`, warm `.next`, this PC). **`out/`: 111.4 MB in 2,087 files.**
- **Frame time** (`npm run perf`, all twelve runs; two skipped by project as before):

| Run | p95 | Longest frame | Target |
| --- | --- | --- | --- |
| Desktop gestures ×5 (terrain, gold, population, badges, r=40602) | 0.2 ms | 3.5 to 5.3 ms | p95 ≤ 16.7 ms |
| Phone ÷4 gestures ×5 (the same, the last with the sheet at the peek) | 0.3 to 0.6 ms | 17.1 to 20.8 ms | p95 ≤ 22 ms, none over 50 ms |
| Desktop fly to 11703 (38 frames) | 4.7 ms, 0.2 ms without redraws | 7.0 ms | p95 ≤ 16.7 ms |
| Phone ÷4 fly to 11703 (14 frames) | 1.7 ms without redraws | 34.5 ms (the bands' redraw) | none over 50 ms |

## Pictures (ruling 5)

`npm run shots` left every picture under `reports/renderer/` and `reports/panel/` byte-identical (`git status` clean there), so all are committed as they are. **Changed since its own ticket** (by `git log`; each re-take is described in that ticket's archived hand-off):
- `reports/renderer/` (all from 4.2e): all sixteen changed in 5.1d (the field in the bar), 5.2a (the rail's button) and 5.2b (the bar's links); the 390 × 844 four in 4.2f too; `1024x768-sydney`, `1440x900-sydney`, `390x844-sydney` also in 5.1b or 5.1c, 5.1e and 5.2c; the 1,280 and 1,440 national, gold and insets in 5.2c (the bar's Share).
- `reports/panel/`: every picture from 5.1b to 5.1e changed in 5.2a, 5.2b and 5.2c (but `1024x768-search-syd` and `390x844-search-syd`, not in 5.2c, and `390x844-sydney-full-money`, not in 5.2a); 5.1b's and 5.1c's in 5.1d and 5.1e too, and `1440x900-search-syd` in 5.1e. `1440x900-bends` and `-sources` changed in 5.2b; `390x844-menu` in 5.2c.
- **Unchanged since their ticket:** `1440x900-about`, `-regions`, `390x844-about`, `-regions`, `-bends`, `-sources`, and the six cards.

## Phase 5 → 6 gate

`reports/phase-5-gate.md` lists every acceptance row of 5.1a to 5.2d with its test or evidence: **111 pass, 0 fail, 1 not run.** Not a pass: **5.1b row 13** ("Under 900 px nothing changes"), removed by 5.1c under its ruling 9 when the sheet replaced it; 5.1c's rows test what replaced it.

## The review of Phase 5 (ruling 6)

Three parallel read-only reads of `git diff ed88fd3 HEAD` (quality, security with `renzo-security`'s OWASP list, spec against PLAN, DESIGN.md and the tickets); verification discipline applied inline, and each finding below checked against the code by me. **No high findings.** Fixed: one (the test's own leak). Everything else is listed, not fixed: the ticket keeps fixes to a line or two, and a product change would void the finish line.

**Medium**
1. **Figures with no period, some with no source** (spec): PLAN §13.5 says no number lacks a source and a period, but the tickets give none for the yields (a source note, no period; Food, Production and Science are not rows, so their period is nowhere), the badge sentence and "Why this badge" values (neither), "On this map" areas and wonder distances (no source), the compare yields table, `/regions`' yield columns and the cards. The code follows the tickets; the spec disagrees with itself. **Still-needs-Fable.**
2. **Arrow keys after a click on panel text** (quality, `controller.ts:1232`): a click on plain text in the panel leaves the focus on `body`, so `ArrowDown` moves the selection to a neighbour instead of scrolling the panel. This is 5.1d ruling 6 as written ("on the map element or on nothing"). **Still-needs-Fable.**

**Low**
3. **The address during a search's fly** (`controller.ts:376` → `select(…, false)` → `writeUrl`, line 674): for the ~600 ms fly the address holds the new region with the old `v`; Copy link, Share or a reload in that time opens the region at the old view. One line (skip `writeUrl` when `keep` is false; settle writes it).
4. **A failed Receipts chunk fails for the visit** (`HexMap.tsx:56`, `Guard.tsx`): `React.lazy` caches the rejected `import()`, so after an offline failure the drawer closes at once on every try until a reload.
5. **`Esc` before the Receipts chunk arrives** (`HexMap.tsx:703`): pressed while the drawer is loading, `Esc` reaches the map and clears the selection.
6. **No length limit on the search field** (`search.ts`): no ReDoS (the patterns are linear); a long paste only costs a scan per keystroke. `maxLength` would do.

**Info**
7. The address's `#hash` is kept by `replaceState` and copied by Share and Copy link (never read; React escapes the field).
8. `window.__ozcivPerf` with `?perf=1` (from 4.2b, before Phase 5; shared ruling 5 says nothing is added to `window`).
9. Maintainability: `DISPLAY`, `CAPS`, `H3` and `MISSING` repeated across the panel, compare and drawer files; the close icon's SVG four times; `Panel.tsx:244–260` repeats a wrapper; `onThisMapSentences` scans every hex per region (build time only).
10. In the new spec: journey 3 on the desktop sizes opens nothing ("Why this badge" starts open, by design); `page.request` for the card is not a page request, so row 6 does not see it (same host either way).

**Security, nothing else:** `r`, `vs` (five digits, known codes), `sources` (`1` or `bends`), `layer`, `v` (clamped) and the slug (`^/r/[a-z0-9-]{1,80}$`, known slugs, `dynamicParams = false`) are all checked; no `dangerouslySetInnerHTML`, `innerHTML` or `eval`; every link out has `rel="noopener noreferrer"`; no request to another host (fonts from `src/assets/fonts`); clipboard and share write only the page's own address, from a press, with every rejection handled. Spec: 85 quoted sentences grepped, no mismatch; shared ruling 8's `Esc` order holds; the test hooks are as ruling 5 gives.

**Known, named once and not counted:** 5.2b ruling 7, 5.2c ruling 12 and session 5.3's carried list (fidelity pass); the "Left" lists of the archived hand-offs (`HexMap.tsx` at 713 lines, the built panel before the site files load, a zoom step during a resize, Shift with an arrow, the page behind the drawer not `inert`, and the rest); `OZCIV_SITE_URL` at deploy (6.3); `out/` at 112 MB (6.1).

## Fable's check of 5.2d, `21db03e` (2026-12-04)

Done in the planning session with its own script, written from the ticket before the build handed off; not the build's tests.

- **The finish line re-ran green**, every step exit 0: 371 unit tests; e2e 274 passed, 198 skipped; first load 176.8 KB for both pages; twelve perf runs, the phone fly's longest frame 35.1 ms; `shots` left every picture byte-identical, and none differs from `main`.
- **The five journeys at three sizes**, walked by Fable's script as ruling 1 gives them, and every value rows 1 to 5 expect read from the page: all hold.
- **Nothing leaves the site:** 1,078 requests over the journeys, About, All regions, a compare address, the 404 page, a layer and the drawer's two tabs, all to the test server. Read from `out/`: none of 5,443 script, style, picture or frame tags in 344 pages names another host.
- **Honesty** on 11703 and 90101 as the ticket has it, and on 24 more regions: the eight with the most missing figures (Illawarra Catchment Reserve has 18) and sixteen spread over the list. Every one of their 29 rows shows a period and opens a note naming a publisher; every yield has a figure or "no data"; every badge shows its conditions, or the fallback's sentence.
- **The gate's table:** 112 rows in the ten tickets' counts; every e2e test it names ran and passed in Fable's own finish line, with the run counts it gives; every unit test it names is in its file.
- **The files:** `e2e/journeys.spec.ts` is new, no earlier test is edited, and no file under `src/`, `data/`, `public/` or `scripts/` changed. Journeys 1 to 4 open `/` and nothing else.
- **Do the checks bite?** Three of 14 failed on the first run, all three the script's own (a yes-or-no condition has no number; a fallback badge has no conditions; the table quotes names in curly quotes). Three faults planted in the built site (a picture from another host, a publisher's name changed, Sydney's card taken away) were each caught, and the files put back.
- **The review's findings, seen in the browser and ruled** (ticket ruling 7): 1 and 2 are real and are fixed by tickets cut in 5.3; 3 to 6 are one small ticket there; 7 to 10 are left, with reasons. 5.1b's row 13 is superseded, not a miss.

## Not checked

Any browser but Chromium; a real phone (5.2d has no phone check); a screen reader.

## Tier-tagged open items

- **Still-needs-Fable:** all of 5.3 after Renzo's list: rule each item of his list and of the ticket's carried list, amend `docs/DESIGN.md` where the design changes, cut tickets 5.3a onward.
- **Opus-ready:** nothing until 5.3 cuts its tickets.
- **Renzo-only:** 5.3's task 1: open `reports/fidelity/index.html`, say what reads wrong, and paste the list into the planning session. Carried items: see the archived hand-offs.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched.

## Next session

**5.3, the fidelity pass** (Fable, effort high, with Renzo; the ticket is in `docs/PHASES.md`, with its kickoff). Start from Renzo's list, pasted into the session. Rule each item of it and of the ticket's carried list as fixed by a named ticket, left with a reason, or Renzo-only; nothing goes to Phase 6 without Renzo's name. The carried list already holds three fixes to cut: a period and a source wherever a figure is shown (review finding 1), the arrow keys after a click on the panel's text (finding 2), and one small ticket for findings 3 to 6. Each ticket passes the ship-loop checklist. End with the tier-tagged list.

- **For the planning (Fable) session:** how a build is checked, the decisions not to reopen and the open threads are in `docs/handoff-archive/2026-12-03-after-5.1f.md` ("For the planning (Fable) session"); Fable's scripts' location is in `2026-12-03-after-5.2b.md` (`fable-5.2d` is the last check's, `fable-5.3` builds the sheet). The rulings and the tickets are long: do them in a fresh session, not at the end of this one.
- **Resume prompt:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part, then session 5.3 in docs/PHASES.md. You are the planning session. Here is my list from the pictures: <paste>. Follow 'Next session'."

## Gotchas found this session

- The drawer's second tab names cities by `map.v1.json`'s `shortName`; `name` is the long form.
- Playwright's list reporter marks a pass `ok` in a non-TTY log, not ✓; a script that reads the log must match both.
- `page.request.get` does not fire the context's `request` event, so a host check built on that event does not see it.
