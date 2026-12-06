# HANDOFF — 2026-12-06 — after session 6.3a-3 (the Other Territories' disasters; built and checked by Fable, waits for Renzo's word to push)

## State now

- **6.3a-3 is built** on `p6/6.3a-3-territories`, cut from `main` at `c5a6989` (6.3a-4 merged, pull request 64), one commit. Not pushed; no pull request. Fable checked it (below); the push waits for Renzo. The previous hand-off is `docs/handoff-archive/2026-12-06-after-6.3a-4.md`.
- **What changed:**
  - **Ruling 1.** `scripts/ozciv/places.py`: `_declarations` gives a region whose code begins with the Other Territories' digit (`OTHER_TERRITORIES`, read from `metrics.STATES`) no count and no parts; `place_metrics` flags each missing `declared_*` value `not_published` (`DECLARED_IDS`). Every other region keeps 0 for no rows. The columns are now float, as the table's other columns with a missing value are; the CSV and JSON write them as before.
  - **Ruling 6.** `scripts/ozciv/export.py`, `sources_doc`: `b6-cyclone-tracks`'s period is `places.cyclone_period(tables)`. The manifest keeps the module's words.
  - **Ruling 4.** `data/curated/receipts.csv`: the fourth note of `b7-disaster-declarations`, letter for letter.
  - **Ruling 7.** `docs/DATA_AUDIT.md`: the field note, newest, letter for letter, under `### 2026-12-06 — Session 6.3a-3, the Other Territories' disasters`.
  - **Ruling 5.** `reports/scoring_calibration.csv`: the four rows' `yield_hazard` from `1` to empty, by hand, to what `score.golden_rows` gives (its test listed exactly those four cells). `reports/scoring_calibration.py` was not run. `audit.py` unchanged: no check failed.
  - **Rebuilt by the pipeline:** `public/data/regions.v1.json`, `national.v1.json`, `sources.v1.json`; `reports/region_metrics.csv`, `reports/distribution_report.md`; the generated tables of `docs/DATA_AUDIT.md` (the audit's own output).
  - **New tests:** rows 1, 2 and 7 (below). No dependency added. Nothing under `data/frozen/` changed.

## Fable's check, 2026-12-06

Made with Fable's own two scripts (`p6-check-scripts/fable-6.3a-3/`, written from the ticket before the build handed off), on `edbe1ce`, with no build session working.

- **On the files, 124 checks, all pass** (46 of 116 failed on `main`). Against copies of `main`'s data, reports and built site: only 90101 to 90104 differ in `regions.v1.json`, `first.v1.json` and the two CSVs, each in the six values, their flags and the Hazard yield; the national file differs in the six metrics only; the sources file in `b7`'s fourth note and `b6`'s period only. As text, `/`, `/about` and the 404 page read as they did; each of the other 336 region pages changed in one line, its standing on declared disasters; `/regions` in eight cells, a count to "no data". Only the four share images differ.
- **In Chromium 159, Firefox 159 and WebKit 27.2, 114 checks, all pass** (28 of 38 failed on `main`'s site, in Chromium). The four panels read "no data" and "not published for this region", list no parts, and draw the Hazard cell as their Housing cell is drawn. Ruling 3's four sentences and both drawer lines read as given; the drawer differs from `main`'s in three entries only. `/regions` puts the four last both ways. The console is quiet.
- **Seen by Fable in pictures:** on the Hazards layer's declared view each of the four hexes is the no-data colour (a pale red on `main`); the compare view of Christmas Island beside Sydney Inner City; the three changed shots, each compared pixel by pixel with `main`'s (every changed pixel is inside the Hazard cell, or inside the mesh blocks' line).
- **The finish line, run again by Fable:** `pytest` 604 passed; `ozciv audit` and `ozciv build` exit 0, and on the committed tree they changed no file of `public/data`, `reports` or `docs/DATA_AUDIT.md`. The ten site commands exit 0 (`test` 487, `test:e2e` 416, `perf` 12, `shots` 48 and no picture changed again). Two stuck `tsserver.js` each held one core of 16 during the run, and `perf` passed all the same. The frozen hashes are unchanged.
- **The three questions, ruled** (and written under the ticket in `docs/PHASES.md`):
  1. `declared_storm`'s third break stands at 1. Recounted from the regions file, it is what the 336 values give. Ruling 2 pins the breaks of `declared_disasters` and the six medians, which hold; the site's code reads no metric's breaks.
  2. Row 8 takes the two Data & Sources pictures: they show ruling 3's own line.
  3. Ruling 6's test stands as built. The period of `cyclones_100km` in the national file is ruling 6's own first sentence, and row 2 tests `places.cyclone_period`.
- **The review's three left warnings stand as left.**

## Rows: red, then green

| Row | Test or check | Red | Green |
| --- | --- | --- | --- |
| 1 | `test_places.py::test_6_3a_3_row_1_…` | before the code: Christmas Island gave `0` | pass |
| 2 | `test_export_sources.py::test_6_3a_3_row_2_…` | before the code: "1980 to the newest fix in the files" | pass |
| 3 | `regions.v1.json` against `main`, by script | — | only 90101 to 90104 differ, each in the six `declared_*` values (null), their flags (`not_published`) and `yields.hazard` (null, was 1); written as the file writes a missing value |
| 4 | `national.v1.json` against `main` | — | the six `published` 336; `declared_disasters` deciles 0, 1, 3, 4, 6, 7, 9, 10, 12; medians 6, 3, 1, 0, 0, 0 as on `main`; no other metric differs. **See the decile note below** |
| 5 | `sources.v1.json` against `main` | — | ruling 4's note is the fourth of `b7`; `b6`'s period "January 1980 to November 2026"; no other source differs |
| 6 | The record | — | tables written by `ozciv audit`; field note there; frozen hashes unchanged; second build changed nothing |
| 7 | `src/lib/territories.test.ts` (4) and `e2e/territories.spec.ts` (2 × 2 projects) | on `main`'s site files and `main`'s build (a worktree): 4 of 4 and 4 of 4 failed | pass |
| 7 | The share images, `out/share/` against `main`'s build | — | `diff -rq`: only `christmas-island`, `cocos-keeling-islands`, `jervis-bay`, `norfolk-island` `card.png` differ, of 340 |
| 8 | This hand-off | — | below |

- **Order, said plainly:** rows 1 and 2 were run red before the pipeline code. Row 7's two files were written after the pipeline change and the rebuild, then run red against `main`'s committed site files and against a build of `main` in a scratch worktree, then green here.

## Earlier tests changed (each named by the ticket)

| Test | Old | New |
| --- | --- | --- |
| `test_site_files.py::test_3_3c_8_missing_values` | 435 nulls; `not_published` 121 | 459; 145 |
| `test_site_files.py::test_3_3d_3_licences` | every dataset's period equals the manifest's | `b6-cyclone-tracks`'s equals `cyclones_100km`'s period in `national.v1.json`, and the literal "January 1980 to November 2026"; the rest as before |
| `src/lib/standing.test.ts` (Sydney Inner City) | "equal lowest with 43 other regions" | "equal lowest with 39 other regions" |
| `src/lib/compare.test.ts` (Melbourne City's place) | 12.94 | 11.905 (40 of 336) |
| `src/lib/panel.test.ts` (rows "not published for this region") | 121 | 125 |
| `e2e/journeys.spec.ts` (Christmas Island's rows with no data) | 4 | 5 |

The four site tests were seen to fail on the rebuilt files before their edits. The two site-file tests were edited before the rebuild and were seen to fail on `main`'s files with the new values. No other earlier test failed.

## Finish line, each exit code

- `pytest scripts/tests` 0 (604 passed: 602 and rows 1 and 2) · `ozciv audit` 0 · `ozciv build` 0 · `git add public/data reports docs/DATA_AUDIT.md`, `ozciv build` again 0, `git diff --exit-code -- public/data reports` 0 · frozen hashes equal (below).
- `npm ci` 0 · `format:check` 0 · `lint` 0 · `typecheck` 0 · `test` 0 (487 passed: 483 and row 7's four) · `build` 0 · `test:e2e` 0 (416 passed, 328 skipped; was 412, plus row 7's four) · `size` 0 · `perf` 0 (12 passed, 2 skipped) · `shots` 0 (48 passed).
- The first `test:e2e` (11:22) failed one test, `journeys.spec.ts`' honesty row (5 rows with no data, not 4); that earlier test was then brought to 5 as named, and the counted run is 11:25 to 11:28. `size`, `perf` (11:28) and `shots` (to 11:31:57) followed. No other browser ran in this session meanwhile; the planning session said it would run none.
- After the review, `compare.test.ts`'s pin went from 11.9 to 11.905; that file alone was re-run (11 passed) and `format:check` on it passed. The full suites were not re-run for that one-number change.
- **Processor sample before `perf`: not taken.** Two `Get-Process` samplings were refused by the session's permission classifier; I did not work around it. Whether a `tsserver.js` held a core is unknown. `perf` passed.

## Row 8: pictures changed by `npm run shots`

Three, each opened, each compared pixel by pixel with `main`'s:

- `reports/panel/1200x630-card-christmas-island.png` — Christmas Island's card: the Hazard cell now "–" and "no data" (1,093 pixels, all inside that cell). Allowed by row 8.
- `reports/panel/1440x900-sources.png` and `reports/panel/390x844-sources.png` — the Data & Sources drawer: the mesh blocks' line now "Behind 6 of the map's figures. The least complete has a value for 336 of 340 regions." (ruling 3). Every changed pixel is inside that line's box. **Not in row 8's list** (see still-needs-Fable).

No picture of the Hazards layer changed (no shot shows the four on the declared view). No other picture changed.

## Review (the `review` skill, three sub-agents, on the diff)

- **Security:** no Critical, no Warning.
- **Quality:** no Critical.
  - **Left (Warning):** `ozciv audit` has no check that the four are not published on the real data. Ruling 5 says not to add one; the guards are row 1 on made-up data and rows 3 and 7 on the committed files.
  - **Left (Warning):** the literal "January 1980 to November 2026" in `test_3_3d_3_licences` moves with a fresh fetch of the tracks; the file's rule is literals from the ticket, and the ticket gives it.
  - **Left (Warning):** the rule reads the code's first digit, as the ticket's note for the builder says, not the `state` column.
  - **Info:** `DECLARED_IDS` repeats a list `METRIC_IDS` and `export.py` also spell out; left, to touch nothing beyond the ticket.
- **Spec:** letter-for-letter checks on rulings 3, 4 and 7 pass.
  - **Fixed:** `compare.test.ts`'s pin 11.9 was inside the tolerance by 0.0002; now 11.905.
  - **Mismatch, left for Fable:** ruling 6 says `test_3_3d_3_licences` compares with `places.cyclone_period`. That needs the raw tracks, and `test_site_files.py` promises no raw data (it runs in CI). The test compares with `cyclones_100km`'s period in `national.v1.json`, which the build's `check_periods` holds equal to `places.cyclone_period`, plus the ticket's literal. Row 2 tests `places.cyclone_period` directly.
  - **Drift, left for Fable:** the decile note and the two sources pictures, below.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked with `sha256sum` after the second build. They equal the previous hand-off's.

## Next session

- On Renzo's word, the push and pull request of `p6/6.3a-3-territories`; Renzo merges it.
- Then 6.3 part b (Renzo: the host), part c (the deployed site checked) and part d (Renzo's previews and the hands-on checks).

## Tier-tagged open items

- **Still-needs-Fable:** none. The build's three questions (`declared_storm`'s breaks `[0, 0, 0, 1, 1, 2, 3, 4, 5]` to `[0, 0, 1, 1, 1, 2, 3, 4, 5]`; the two Data & Sources pictures that row 8 did not list; ruling 6's test) are ruled in Fable's check above.
- **Opus-ready:** none new. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** the word to push and open the pull request, and its merge; the iPad check in 6.3 part d; everything carried in the archived hand-off's Renzo-only list, unchanged.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-1, 6.3a-2, 6.3a-4 merged | Pass | `main` at `c5a6989` (pull requests 62, 63, 64) |
| 6.3a-3 | **Built and checked by Fable; rows 1 to 8 green** | This branch; the finish line and Fable's check above |
| 6.3 parts b, c, d; 6.4 | Not run | |

## What was not verified

- Which processes held the processor during the build's own `perf` (sample refused); Fable's run is above.
- A real iPad; the real host.

## Gotchas found this session

- **A test file that needs no raw data cannot call a function of the raw data.** Ruling 6's comparison had to go through the committed national file.
- **`ozciv audit` took 10 m 40 s and `ozciv build` 8 m 52 s** here; run both in the background.
