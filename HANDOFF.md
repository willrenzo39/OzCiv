# HANDOFF — 2026-12-02 — after session 5.1a (Opus)

## State now

- `main` is at `bb3430b`: Phases 1 to 4 and the Phase 5 readiness pass (PR #36) are merged.
- Session 5.1a is built on branch `p5/5.1a-panel-model`, one commit. **Not pushed**, no pull request: Renzo decides after Fable has checked the build.
- What it wrote: `tests/size-lib.mjs` (+ `.d.mts`) and a reworked `tests/size.mjs`; `src/lib/standing.ts`, `src/lib/sentence.ts`, `src/lib/panel.ts`; ten formats added to `src/lib/format.ts` as `formatAs` (the five of 4.2a are unchanged); `sentence`, the variant's `sentence` and `traits` typed in `src/lib/data.ts`. Tests: `size.test.ts`, `standing.test.ts`, `panel-formats.test.ts`, `panel.test.ts`. No component, page, site file, schema or frozen artifact changed.
- The hand-off before this one, with the readiness pass's rulings and the builder reads, is `docs/handoff-archive/2026-12-02-after-5.0-readiness.md`.

## Session 5.1a: the acceptance rows

| # | Check | Test (Vitest, `describe` name › file) | Result |
| --- | --- | --- | --- |
| 1 | The size gate | `acceptance row 1` › `src/lib/size.test.ts`; `npm run size` on the build | Pass |
| 2 | Standing | `acceptance row 2` › `src/lib/standing.test.ts` | Pass |
| 3 | Formats | `acceptance row 3` › `src/lib/panel-formats.test.ts` | Pass |
| 4 | The groups | `acceptance row 4` › `src/lib/panel.test.ts` | Pass |
| 5 | Sydney Inner City's rows | `acceptance row 5` › `panel.test.ts` | Pass |
| 6 | Parts | `acceptance row 6` › `panel.test.ts` | Pass |
| 7 | Missing values | `acceptance row 7` › `panel.test.ts` | Pass (121 / 10 / 219 / 264) |
| 8 | Source notes | `acceptance row 8` › `panel.test.ts` | Pass |
| 9 | The head | `acceptance row 9` › `panel.test.ts` | Pass |
| 10 | The badge | `acceptance row 10` › `panel.test.ts` | Pass |
| 11 | "Why this badge" | `acceptance row 11` › `panel.test.ts` | Pass (541 checks, all ticks) |
| 12 | The yields | `acceptance row 12` › `panel.test.ts` | Pass |
| 13 | "On this map" | `acceptance row 13` › `panel.test.ts` | Pass (185 / 105 / 46 / 4; 187 outside) |
| 14 | Nearest wonders | `acceptance row 14` › `panel.test.ts` | Pass |
| 15 | Plain data | `acceptance row 15` › `panel.test.ts` | Pass (see judgment call 1) |

Each row is a `describe("acceptance row N")` holding several `it` cases. Every expected value of the ticket matched the code; no ticket value was changed.

**Finish line** on the final code, in order (`npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`): all exit 0. 273 unit tests (221 before); 84 e2e passed, 46 skipped.

**First load** (ruling 1): before this ticket's code **158.5 KB**, **198.1 KB** with the `nomodule` polyfills; after it, the same, **158.5 KB** and **198.1 KB**. Nothing in the client imports the new modules yet. The gate now fails above 200,000 bytes on the first figure.

## Judgment calls (5.1a)

1. **Row 15's "null" is matched as a whole word.** The site files' own strings contain it: the region "Cronulla - Miranda - Caringbah" and the wonder id `bunda-cliffs-nullarbor`. The test fails on `\b(NaN|undefined|null)\b` in any string and on a round trip that is not strictly equal.
2. **Model shape** (the ticket left it to the builder): `PanelModel` = `code`, `head`, `badge`, `why {checks, closing, note}`, `traits`, `yields {strip, note}`, `groups`, `onThisMap {sentences, link}`, `wonders {list, note}`. A row carries `id` and `kind` (`metric`, `plain` for the Indigenous share, `text` for top industries); the top-industries row's `id` is `top_industries`, for 5.1b's `data-metric`. A source note is `{sources[], table, counted, link, sourceId}`.
3. **Standings are cached** per set of site files (a `WeakMap` of sorted values); `lower` and `same` come from two binary searches.
4. **A unit is picked by the rounded figure** in `money` and `density`: 999,960,000 is "$1.0 billion" (not "$1,000.0 million") and 99.96 is "100" (not "100.0"). No committed value is near either edge.
5. **The size gate also counts single-quoted and bare `src`**, so a script file is never taken for an inline one. It returns the per-file list too, and prints one line per file and one with both figures.
6. **Loud failures:** an unknown badge, variant, trait, metric, source, division, wonder or inset, a missing value with no flag, or a failing check on a non-fallback badge throws, with the region's code. A check with no value would read "no data" (none does).
7. `PanelWonder` carries the point's `group` as well as its icon.

## Fable's check of 5.1a, `2699013` (2026-12-02)

- **The finish line re-ran green**, in the ticket's order, on the commit: `npm ci`, `format:check`, `lint`, `typecheck`, `test` (22 files, 273 tests), `build`, `test:e2e` (84 passed, 46 skipped), `size` (158.5 KB; 198.1 KB with the `nomodule` polyfills). Every step exit 0.
- **The model against Fable's own figures.** A separate script worked out, from the site files and the ticket's rulings, everything `panelModel` returns, for all 340 regions, and compared: **186,923 values, of which four differ**, and those four are the build's reading of a rule the ticket left open (next item). Head, badge, "Why this badge", traits, yields, all 29 rows with their standing, median, position, parts and source notes, "On this map" and the wonders all match. It was not the build's tests; it ran from a temporary file that is not in the repository.
- **Ruled, both as the build has them** (the ticket is amended):
  - A density under 1 keeps both of its two significant figures: "0.10", "0.020" (four regions).
  - A drawn-size factor is rounded once: to one decimal, and where that is 10.0 or more, the factor itself to a whole number (20.467 is "20").
- **Out of scope, confirmed:** nothing under `src/app/`, `src/components/`, `public/`, `data/`, `scripts/`, `e2e/` or the package files changed; the three frozen artifacts hash as before.
- **Not checked:** nothing in this ticket is painted, so there was nothing to look at; the size gate's failing case was read in `tests/size-lib.mjs` and its unit test, not forced on a real build.

## Tier-tagged open items

- **Opus-ready:** 5.1b once 5.1a is merged; then 5.1c to 5.2d, each when the one before is merged. Carried, pipeline: the list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - **From 5.1a, latent:** `roundHalfUp` (4.2a) rounds a negative half towards zero, and `whole`/`one`/`two` write a negative with a hyphen, not U+2212. No row with those formats shows a negative today; fix it when one can.
  - Fable's independent check of each Phase 5 build, 5.1b next. The gap between frames is still recorded and not gated.
  - The fidelity pass, 5.3, with its carried list in the ticket.
  - Phase 6's readiness pass: `OZCIV_SITE_URL`, a sitemap, the share previews on X and LinkedIn; memory of the canvases at double density; other browsers; a real trackpad.
  - Not built, by ruling: search knows only region names, the 921 places listed inside them and the 40 wonders (a fuller list is a pipeline change); the panel shows a wonder's one name, not its fuller gazetted name (DESIGN.md §6.2; not in the data).
  - Retro entries in the ship-loop template for 3.1f, 3.3e and 4.2a to 4.2e. Whether `fetch` retries a read timeout. The empty Grid table in `DATA_AUDIT.md`.
  - The flaky test environment: headless Chromium sometimes holds a page's first frame about 4.9 s; `openMap` waits 15 s.
- **Renzo-only:**
  1. Say when to push `p5/5.1a-panel-model` and open its pull request: Fable's check is done (above). Then review and merge it.
  - **A frozen sentence that overstates** (found by the 5.1a build): Tumut – Tumbarumba's badge sentence reads "100% of it from wind, solar and hydro", because the frozen format writes a share as a whole percentage and its share is 99.5%; "Why this badge" under it says 99.5%, and its parts list 20 MW of biomass. Changing it means a new sentence format in `data/frozen/badges.config.json`, which is yours to allow. Fable's advice: allow it before the 6.2 audit, which may leave nothing misleading open; three regions are Renewable Powerhouses.
  2. Before 5.2c: download Roboto Condensed (the static `RobotoCondensed-Regular.ttf` and `RobotoCondensed-Bold.ttf`) into `src/assets/fonts/`, with its licence text as `LICENSE.txt`.
  3. Before 5.2b's pull request: yes to the Acknowledgement of Country in `docs/copy/about.md`, or your own words.
  4. The phone checks for 5.1b to 5.2b, each before its pull request (5.1a has none: no touch, no page).
  5. On each pull request: the sentences the ticket put on the page. They are Fable's wording; 5.1a's are in `src/lib/panel.ts` and `src/lib/sentence.ts`.
  6. The retro entries marked `proposed`, this session's among them.
  7. Carried: the judgment calls of 4.2a to 4.2g (archived hand-offs); reading EarthCiv; `DATA_AUDIT.md` for the first build-in-public post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Reviews of the diff (5.1a)

- `review`: quality, security and spec reads in parallel. Security: nothing material (no new dependency; the size script's path guard is kept). Fixed from the reads: the unit rollover (call 4), the gate's quoting (call 5), an unchecked variant id, the closing line on a failing check, the city factor's rounding, the wonder's `group`.
- Left as they are, by choice: parts found by id prefix (`mines_`, `generation_mw_`, `declared_`; exactly 8, 8 and 5 today); no guard for an area or hex count of zero (minimums 10.66 km² and 1); a standing percentage at the 1% and 99% edges picks its decimals before rounding (no value falls there).

## Not checked

- Anything on screen: 5.1a draws nothing. The model's fit to the panel is 5.1b's.
- The three factor-rounding regions above against Fable's intent.
- Turbopack and the share image; the share card's layout; how a build reaches Renzo's phone; Roboto Condensed's licence text (all carried, for 5.2c and the phone checks).

## Next session

**Fable checks 5.1a**; then **5.1b, Opus, effort medium**, from `main` once 5.1a is merged. Kickoff: "Read HANDOFF.md, then session 5.1b in docs/PHASES.md and the PLAN.md sections it cites. Do that session only, to its acceptance checks, then hand off."

## Gotchas found this session

- A heredoc appending to a file (`cat >> file <<'EOF'`) tripped the shell's removal safety check; use the Edit tool.
- Real place names contain "null" (Cronulla, Nullarbor): a stray-token test must match whole words.
