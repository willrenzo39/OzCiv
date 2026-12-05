# HANDOFF — 2026-12-05 — 6.1a built, fixed after Fable's check; pull request next

## State now

- **6.1a, the layout in other systems' fonts, is built** on `p6/6.1a-other-fonts`, committed, not pushed. `main` is at `08768e8` (pull request 55, merged while 6.1a was built; merged into this branch, no conflict). No pull request yet. Fable checked the build (shared ruling 7) and found one change to make, in the ticket's ruling 4; it is made (below).
- **What changed:**
  - `e2e/fonts.spec.ts` (new, desktop project, 51 tests): ruling 1's rule on the eight pages at the five windows, as drawn (row 1) and in the wide run (row 2), with the sheet at full height at 390 and 320 px where a region is selected; every layer's legend card (row 3); the yields' strip (row 4); the card's cap in the wide run (row 5).
  - `Yields.tsx`: six columns of `minmax(min-content, 1fr)` (ruling 3).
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
- **Not measured:** CI's Site-job time (ruling 8 allows the spec 2 minutes). It needs a push. Locally the spec takes 1.3 minutes with Playwright's default workers, and the whole `test:e2e` took 137 s.
- **Lighthouse** (unchanged from pull request 55):
  - `/` scores 86 and a region page 85. Both miss PLAN §13.4.
  - `/regions` reads 97 but is unsteady; `/about` reads 100.
  - Accessibility is 100 on all four pages.
  - The two-stage prototype reads 96 and 96, and 6.1d is written around it. The tables are in `docs/PHASES.md` §8.
- **Not verified in any ticket so far:** Safari, Firefox, an Android phone, a screen reader. 6.2 takes the first two.

## Next session

- **Fable re-checked the fixed build (`ec8a2f3`) on 2026-12-05 and it passes:** the finish line again, all ten commands exit 0; ruling 1's rule in five fonts, 240 looks, nothing found; all 165 legend cards; the strip; the cap. Against the site as built before the ticket, 126 pictures in this PC's font differ only in the strip at 320 px with the sheet full, which ruling 6 allows.
- **Next:** on Renzo's word, push the branch and open the pull request.
- Then 6.1b, 6.1c, 6.1d, one at a time, each from `main` after the one before is merged.
- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. 6.1a is built and checked on p6/6.1a-other-fonts; on Renzo's word push it and open its pull request, then write CI's Site-job time into the hand-off."

## Tier-tagged open items

- **Opus-ready**, in this order: **6.1b** Steady tests and two loose ends; **6.1c** Response headers, the sitemap and the site's address; **6.1d** The load on a slow phone (effort high; kickoff at the ticket's end).
- **Still-needs-Fable:**
  - Fable's check of each later 6.1 build, before its pull request.
  - **6.2, the end-to-end audit:** a fresh Fable session, after 6.1.
  - The builder's two readings (rule (d)'s 1 px; the ellipsis exemption for (a) only) were confirmed at Fable's check.
- **Renzo-only:**
  1. **Pushing `p6/6.1a-other-fonts` and opening its pull request**, after Fable's check. CI's Site-job time is then written into the hand-off (ruling 8). If CI's font finds a text the two runs here did not, the pull request names it (row 7).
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
| 6.1a rows 1 to 6 | pass; rows 1 to 4 red before the code; row 3's Hazards clause red before its fix | `e2e/fonts.spec.ts`; the logs named above |
| 6.1a row 7 (finish line, pictures, earlier tests, review) | pass on this PC; **CI not run** | this file, "State now" |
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

- **"Within 1 px" catches the narrow font too.** The name column in `MetricRow` and `CompareView` overflowed in Bahnschrift in compare at 320 px. No earlier check measured a text against its own box.
- **Python's text-mode write on Windows writes CRLF** (as in 5.3b). `prettier --write` puts the files back.
- **A page's query also holds `layer=`:** a test asking "is a region selected" must read the `r` parameter, not look for `r=`.
- **The `Lighthouse` gotchas** (how the score is reckoned, `/regions` swinging, `MSYS_NO_PATHCONV=1`) are in `docs/handoff-archive/2026-12-05-after-6.0-lighthouse.md`.
- Fable's measures are outside the repository, in `p6-check-scripts/readiness/`, `p6-check-scripts/lighthouse/` and `p6-check-scripts/fable-6.1a/`.
