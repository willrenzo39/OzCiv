# HANDOFF — 2026-12-05 — 6.1a merged; 6.1b next, on Renzo's word

## State now

- **6.1a, the layout in other systems' fonts, is merged** (pull request 56; `main` is at `49f2ed7`). Fable checked the build (shared ruling 7) and had ruling 4 changed before the push. CI then failed once, in its own font; the fix is below, and CI passed on it.
- **CI's failure and the fix (2026-12-05, by Fable under Auto-fix, not by the build session).**
  - **What CI found (row 7).** Row 4 at 320 × 568, as drawn: the six cells added up to 299.2 px in a strip of 284 px. No one text is at fault: in CI's font the six least widths together are more than the strip, and ruling 3's grid had no answer for that. The same happens on this PC in Verdana (303.8 px). The wide run passed in CI, so CI's own font is wider than its wide run.
  - **CI's font, from the green run's log.** As drawn, CI sets the names in Liberation Sans (Arial's widths, no condensed face) and the figures in DejaVu Sans. The six least widths at 320 × 568 are 40.8, 40, 70.2, 46.9, 49.1 and 52.3 px, 299.3 px for a strip of 284 px, so the strip takes its second row there and the test passes. "PRODUCTION" alone is 70.2 px; on this PC the wide run draws it condensed, at 63.5 px.
  - **Ruling 3 amended.** Where the six cannot fit, the last cells take a second row. The strip is a wrapping flex row; each cell is `flex: 1 1 1px; min-width: min-content`. Where the six fit, the cells are where the grid put them, to a tenth of a pixel.
  - **Row 4 rewritten** so that it holds in any font: each row of cells adds up to the strip; no text leaves its cell; one row where the six fit, more where they do not; equal sixths where every cell fits a sixth. A third run spreads the strip's letters by 3 px so the second row is tested on every machine.
  - **Ruling 6 amended: five pictures changed, by 33 pixels each.** At the desktop's widths the third cell is 1/64 px from where the grid put it, and the word "jobs" in its caption is smoothed differently. `npm run shots` rewrote `reports/panel/1024x768-sydney.png`, `1440x900-picking.png`, `1440x900-sydney.png` and `reports/renderer/1024x768-sydney.png`, `1440x900-sydney.png`; they are committed. Enlarged 14 times no shape differs. No flex base from 0.5 to 39 px gives the grid's exact edges (tried at eight windows).
  - **Red, then green.** On the layout as it was, the rewritten row 4 fails at all five windows ("the cells of row 1 add up to 399.6 px, the strip's inner width is 284 px"). On the fix all 51 tests of the spec pass.
  - **Reviewed** by one independent read of the diff. Three findings, all fixed: the crowded run could pass without crowding on a machine with a narrow fallback font; the wrap was tested in one direction only; rulings 5 and 6 and row 7 still forbade what the amendment allows. Nothing found in the CSS or the measure.
  - **Left as it is:** a second row has no rule above it, and its first cell's left rule lies against the strip's border.
- **What changed:**
  - `e2e/fonts.spec.ts` (new, desktop project, 51 tests): ruling 1's rule on the eight pages at the five windows, as drawn (row 1) and in the wide run (row 2), with the sheet at full height at 390 and 320 px where a region is selected; every layer's legend card (row 3); the yields' strip (row 4); the card's cap in the wide run (row 5).
  - `Yields.tsx`: a wrapping flex row whose cells are never narrower than what is in them (ruling 3 as amended; a grid of `minmax(min-content, 1fr)` until CI's failure).
  - `Legend.tsx`: Terrain names (both lists) wrap. The Hazards buttons are as they were before the ticket (`h-7`, `whitespace-nowrap`), and their row wraps (`flex-wrap`), as ruling 4 is amended.
  - `MetricRow.tsx` and `CompareView.tsx`: the name column is `minmax(min-content, 1fr)` (ruling 5), for a text beyond the ticket's list (below).
- **Red, then green** (logs in the shared notes folder, `side-session-notes/local_8e27c7c5-…/6.1a-logs/`). Before the code, 25 tests failed:
  - Row 1, as drawn: "Production" past its cell at 888 × 378 (1.2 px) and at 320 × 568 (4.9 px); at 320 also "declared disasters" in the strip (1.4 px).
  - Row 2, wide run: "Production" wherever a region is selected, at every window (3.8 to 16.2 px); "declared disasters" at 888 and 320.
  - Row 3: "Declared disasters" past the card on Hazards at 1,440, 1,024 and 320 (up to 23.6 px), and the box that scrolls with a sideways scroll at 1,024 and 320; "Hills and mountains" on Terrain at 320 (9 px).
  - Row 4: "Production" leaving its cell at every window in the wide run.
  - **Beyond Fable's list (ruling 5):** "Gross value of agricultural production", the panel's name for a figure, ends past its column: as drawn in compare at 320 × 568 (8.9 px), and in the wide run at 888 and 320 (up to 46.5 px in compare). The value column took the room and the name's longest word did not fit.
  - Row 5 passed before the code. The ticket does not ask it to fail first.
  - After the code all 51 pass.
- **Fable's check, and ruling 4 amended (2026-12-05).**
  - **The finding.** Fable compared a picture of every legend card on the site before the ticket with the same on the build. In this PC's font the Hazards card had changed: with the labels wrapping, the three buttons became equal thirds, and "Declared disasters" took two lines, making the card 10 px taller at 1,440, 1,024, 360 and 320 px. Ruling 6 allows no such picture, and `npm run shots` takes no Hazards card.
  - **The amended ruling.** Fable rewrote ruling 4, row 3 and a builder's note in `docs/PHASES.md`, committed with this fix. A label stays on one line and its button keeps its height; the row of three wraps instead.
  - **Row 3's new clause.** On Hazards, as drawn and in the wide run, each label has one rectangle; and where the three buttons at `max-content` plus the two gaps fit the row's width, the three share one row.
  - **Red on the build as it stood** (`6.1a-logs/red3-hazards-row.log`): as drawn, "Declared disasters" was on 2 lines at 1,440, 1,024 and 320 px, and "Black Summer" at 320. In the wide run both labels were on 2 lines at 1,440, 1,024 and 320 px, and "Declared disasters" at 390.
  - **Green after the change:** all of `fonts.spec.ts`, and `legend-close.spec.ts` row 5 unedited.
- **Finish line** (shared ruling 1), no other browser script running: every command exited 0. That is `npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e` (368 passed, 292 skipped), `size`, `perf` and `shots`. `shots` wrote no changed picture. Earlier tests are unedited. After the review's three edits to the new spec, `format:check`, `lint`, `typecheck` and `test:e2e` were run again; all exited 0. After the Hazards fix the whole finish line was run again: all ten exit 0, `test:e2e` 368 passed, and `shots` wrote no changed picture.
- **CI's Site-job time (ruling 8 allows the spec 2 minutes): 14 seconds more.** On `main` at `08768e8` the job took 7 min 21 s and its e2e step 5 min 45 s. On the green run of `7b30dde` the job took 7 min 35 s and the e2e step 6 min 01 s (368 passed), with row 4's third run in it.
- **Lighthouse** (unchanged from pull request 55):
  - `/` scores 86 and a region page 85. Both miss PLAN §13.4.
  - `/regions` reads 97 but is unsteady; `/about` reads 100.
  - Accessibility is 100 on all four pages.
  - The two-stage prototype reads 96 and 96, and 6.1d is written around it. The tables are in `docs/PHASES.md` §8.
- **Not verified in any ticket so far:** Safari, Firefox, an Android phone, a screen reader. 6.2 takes the first two.

## Next session

- **Fable's checks:** the build at `ec8a2f3` passed on 2026-12-05 (finish line; ruling 1's rule in five fonts, 240 looks; 165 legend cards; the strip; the cap). After the fix for CI the finish line, the rule in five fonts and the picture comparison were run again: all ten commands exit 0 (`test:e2e` 368 passed); the rule finds nothing in 240 looks; `npm run shots` run twice writes the same five pictures and no other.
- **Next: 6.1b**, then 6.1c, then 6.1d, one at a time, each from `main` after the one before is merged. Each build session starts only on Renzo's word (about US$4 each). Before starting one, copy `out/` to the scratchpad as the baseline and write Fable's check from the ticket.
- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. 6.1a is merged. On Renzo's word start the build session for 6.1b, and check its build with your own script before its pull request."

## Tier-tagged open items

- **Opus-ready**, in this order: **6.1b** Steady tests and two loose ends; **6.1c** Response headers, the sitemap and the site's address; **6.1d** The load on a slow phone (effort high; kickoff at the ticket's end).
- **Still-needs-Fable:**
  - Fable's check of each later 6.1 build, before its pull request.
  - **6.2, the end-to-end audit:** a fresh Fable session, after 6.1.
  - The builder's two readings (rule (d)'s 1 px; the ellipsis exemption for (a) only) were confirmed at Fable's check.
- **Renzo-only:**
  1. **Pull request 56 is merged (2026-12-05)** with Fable's two amendments in it: the strip's second row (ruling 3) and the five pictures changed by 33 pixels each (ruling 6). Nothing is left for him on 6.1a.
  2. **Two things Fable ruled in 6.1d that he can overrule:**
     - "Median of five" in PLAN §13.4's Lighthouse row.
     - A background tab asks for the big files only when it is shown.
  3. **At 6.3:** the domain (PLAN §14); creating the Vercel project, after which every merge to `main` is a production deploy; the share previews on X and LinkedIn; the site on his own phone.
  4. **Before 6.4:** the name (PLAN §14), and the empty Grid table in `DATA_AUDIT.md`.
  5. **Inside 6.2:** a download of Playwright's Firefox and WebKit; his minute as a stranger; a real trackpad; a screen reader if he wants it.
  6. **Unchanged from earlier hand-offs:** see `docs/handoff-archive/2026-12-05-after-6.0-lighthouse.md`, item 6, and the retro entries marked `proposed`.
- **Left, each with its reason in `docs/PHASES.md` §8:** `out/` at 114 MB; the flaky first frame; the frame gap not gated; Chromium's lost tap after a fast drag; `fetch` not retrying a read timeout; the map's names shaped at load.

## Gate status

| Check | Result | Evidence |
| --- | --- | --- |
| Phase 5 → 6 gate | pass (2026-12-05) | `docs/PHASES.md`, under "HANDOFF gate, Phase 5 → 6" |
| 6.1a rows 1 to 6 | pass; rows 1 to 4 red before the code; row 3's Hazards clause and row 4 as rewritten red before their fixes | `e2e/fonts.spec.ts`; the logs named above |
| 6.1a row 7 (finish line, pictures, earlier tests, review) | pass, with five pictures changed (ruling 6 as amended); CI failed once, was fixed, and is green; its time and font are written above | this file, "State now" |
| 6.1a review (`review`, `renzo-security`) | no critical findings; three test edits made | "Review" below |
| PLAN §13.4, Lighthouse Performance ≥ 90 | **miss** on the two map pages (86, 85) | §8, "Lighthouse's own reading" |
| PLAN §13.4, largest paint ≤ 2.5 s on the ordinary line | holds as built (1.2 s), by Fable's script; no command until 6.1d | the same |
| PLAN §13.4, Accessibility ≥ 95 | pass (100 on four pages) | the same |

## Review (6.1a)

Three read-only reviewers looked at the diff: quality, security and the spec.

- **Security:** nothing found. The site changes are classes only, and the spec injects a fixed style.
- **Fixed:**
  - Rule (b) no longer exempts trimmed text, as ruling 1 has it.
  - Rule (d) takes the 1 px of ruling 1's opening.
  - Row 1's findings are reported before the wide run starts, so a later step that throws does not hide them.
  - Row 4 fails if the strip has other than six cells.
- **Left, low:**
  - Nothing checks that the wide font was applied. Ruling 2 says a machine without DejaVu Sans gives a weaker run, not a wrong one, so the run must not fail there.
  - Rule (a) does not look at text whose element is `display: inline`. That is ruling 1's own wording; (b), (c) and (e) still apply to such text.
  - Three copies of the text-against-box walk in one spec.
  - The `1280` breakpoint is written in the spec as a number.
- **Rejected:** "row 3's column check can never fire". It does: the Badges list's buttons have `aria-pressed` and share columns.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked on 2026-12-05 with `sha256sum`; unchanged.

## Gotchas found this session

- **A prototype must measure what the row asserts.** The ticket's prototype read the strip's own box, which keeps its width while the cells inside run past it; "holds in four fonts" was wrong for Verdana at 320 px.
- **A stand-in font can be narrower than the font it stands for.** On this PC "Arial" at `font-stretch: 82%` draws Arial Narrow, so an Arial stand-in gave "PRODUCTION" 58.1 px where CI's Liberation Sans gives 70.2 px. Read the face the browser drew, and take Verdana, which has no narrow face.
- **The wide run on this PC is narrower than on a machine without DejaVu Sans Condensed.** The names are set at `font-stretch: 82%`, so this PC draws them in the condensed face (read from the browser: "DejaVu Sans Condensed").
- **Flex and grid round a sixth of 358 px differently** (1/64 px on one cell), which is enough to change how one word is smoothed.
- **"Within 1 px" catches the narrow font too.** The name column in `MetricRow` and `CompareView` overflowed in Bahnschrift in compare at 320 px. No earlier check measured a text against its own box.
- **Python's text-mode write on Windows writes CRLF** (as in 5.3b). `prettier --write` puts the files back.
- **A page's query also holds `layer=`:** a test asking "is a region selected" must read the `r` parameter, not look for `r=`.
- **The `Lighthouse` gotchas** (how the score is reckoned, `/regions` swinging, `MSYS_NO_PATHCONV=1`) are in `docs/handoff-archive/2026-12-05-after-6.0-lighthouse.md`.
- Fable's measures are outside the repository, in `p6-check-scripts/readiness/`, `p6-check-scripts/lighthouse/` and `p6-check-scripts/fable-6.1a/`.
