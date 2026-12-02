# HANDOFF — 2026-12-03 — 5.1e merged; ticket 5.2a re-checked and ready to build

## State now

- **2026-12-03: 5.1e is merged** (PR #41, `main` at `4668aba`, CI green), so 5.1a to 5.1e are all in. Fable re-checked ticket 5.2a against the merged code on branch `p5/5.2a-receipts` and added its ruling 9 and rows 12 and 13 (the rail's button is new; where the link words are and how big; the map's keys and wheel under the drawer; the sideways window; `sources` in the address). **Next: build 5.2a.** Everything below this bullet is 5.1e's record, kept for the builder.
- Before the merge: `main` was at `eb28e8c` (5.1a to 5.1d merged). **5.1e was built and checked** on `p5/5.1e-compare`: Fable's ticket commit (`2bfe47d`), the build (`7384e51`) and Fable's check on top. **Renzo's phone check is done** (below), and on his word the branch was pushed and its pull request opened.
- I did not re-check the ticket against 5.1c and 5.1d (Fable's ruling 9 and row 11 did that), and found no conflict with the merged code while building.
- What it wrote:
  - `src/lib/compare.ts`: `compareModel(data, a, b)`, pure, from the two `panelModel`s (ruling 4).
  - `src/components/panel/CompareView.tsx`: the compare view's head and body (ruling 3).
  - `Panel.tsx`: the head's Compare button left of Close (one element, renamed "Close compare" in the compare view), the picking notice with Cancel, the footer from 900 px wide, `data-picking` and `data-compare`. The head's two buttons stay the same elements across views, so the focus stays on them.
  - `controller.ts`: B, picking and B's anchor live next to the selection. It handles the `c` key, the Esc ladder, clicks while picking or comparing, `vs` in and out of the address (written once at load), `data-compare`, shared ruling 4 with B's anchor, and `pairing`, `toggleCompare()` and `chooseCompare()` for the page.
  - `draw.ts`: B's outline (`BORDERS.compare` in `tokens.ts`: `pip` over `selectCase`).
  - `HexMap.tsx`: the sheet's peek and half for picking, a search result becoming B, the focus, the live region.
- Tests: `src/lib/compare.test.ts`, `e2e/compare.spec.ts`, five pictures in `tests/shots/shots.spec.ts`.
- The previous hand-off is `docs/handoff-archive/2026-12-02-after-5.1d.md`.

## Session 5.1e: the acceptance rows

Rows 1 and 2 are in Vitest. Rows 3 to 11 are in `e2e/compare.spec.ts`, each test named `acceptance row N: …`, run at three sizes unless the row names one. Before any code: rows 3 to 11 failed on the unchanged build (18 tests), and rows 1 and 2 failed on the missing module.

| # | Check | Result |
| --- | --- | --- |
| 1 | The model: income $2,222 at 84.71 and $1,677 at 49.71, median $1,682; mines 50 and 50; disasters 0 at 0, 1 at 12.94; age 34 at 9.41, 30 at 0.29; the yields | Pass |
| 2 | No `indigenous_share`; 27 metric rows plus top industries; Christmas Island's `price_to_income` reads "no data" with no position | Pass |
| 3 | Journey 4 at three sizes: `c` or the head's button; search "melbourne city"; `vs=20604`; `data-s` unchanged; focus on B's name; letters A and B; diamonds within 1 px | Pass |
| 4 | Picking by a click at 1,440 × 900: A's hex 11169 does nothing; a neighbour (found with `arrows.ts`) becomes B | Pass |
| 5 | Esc, `c`, Cancel and a sea click each end picking, at three sizes; on the phone the sheet is back at half | Pass |
| 6 | Close compare is 36 × 36 and goes back to A's panel; Esc, then Esc again; the panel's Close button clears both, at three sizes | Pass |
| 7 | Cold opens: `r&vs` shows the compare view; `vs` alone and `vs=r` are dropped from the address | Pass |
| 8 | The overlay with `vs` differs from the overlay without it | Pass |
| 9 | Phone: the peek holds the notice and Cancel; a tap on a tile sets B and the half sheet; the three buttons are at least 36 px | Pass |
| 10 | Numbers: no earlier test edited; twelve perf runs; `size`; the five pictures (a test checks the files exist) | Pass |
| 11 | 888 × 378: no footer; one "Compare…" button, 36 × 36, clear of Close; the notice inside the panel; bands `96,344,52`; B by search; the panel 344 px wide with `data-sheet` empty; the cold open | Pass |

**Finish line** on the final code, in order (`npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`): every step exits 0. 315 unit tests (305 before). E2e: 151 passed, 113 skipped (rows meant for the other project).

**First load:** before this ticket 170.9 KB (210.4 KB with the `nomodule` polyfills); after it **172.9 KB** (212.5 KB). That leaves 27.1 KB under 200 KB, with no `import()` needed.

**Frame time** (`npm run perf`, twelve runs, final code; this PC, headless Chromium, no graphics card). No new run (ruling 9).

| Run | p95 | Longest frame | Target |
| --- | --- | --- | --- |
| Desktop gestures ×5 (terrain, gold, population, badges, terrain with r=40602) | 0.2 ms | 4.0 to 6.2 ms | p95 ≤ 16.7 ms |
| Phone ÷4 gestures ×5 (the four layers, and r=40602 with the sheet at the peek) | 0.4 to 0.7 ms | 21.3 to 25.9 ms | p95 ≤ 22 ms, none over 50 ms |
| Desktop fly to 11703 (38 frames) | 5.2 ms, 0.2 ms without redraws | 6.6 ms | p95 ≤ 16.7 ms |
| Phone ÷4 fly to 11703 (9 frames) | 1.7 ms without redraws | 35.9 ms (the bands' redraw; 33.0 ms in the first full run) | none over 50 ms; 45 ms stop line |

**Pictures:** five new ones in `reports/panel/`: `1440x900-compare`, `1024x768-compare`, `390x844-compare`, `888x378-compare`, `1440x900-picking`. `npm run shots` also re-took every picture that shows the panel's head or footer, because both are new: ten in `reports/panel/` and three in `reports/renderer/` (`1440x900-sydney`, `1024x768-sydney`, `390x844-sydney`). The ticket does not name these (shared ruling 10); see judgment call 12.

## Judgment calls (5.1e)

1. **The compare view's head.** Names are 20 px display capitals; the letter is 13 px bold; the where-line is 10.5 px `muted` capitals; the badge's name is 12 px text. The head does not scroll, like the panel's (5.1b, ruling 3). Text keeps 80 px clear at the right for the two buttons.
2. **The yields table.** The header row shows each letter with its diamond above an empty corner cell. Each yield's name has its icon. The number is 20 px, with the value and the caption on two lines under it. The table's cells do **not** open source notes; the ticket is silent here, and the group rows open the same sources.
3. **A compare row.** Each value at the right has its letter in front, in 11 px `muted`. The track has no `pip` fill, only the two diamonds over the tick, and is left out when neither region has a position. "national median" sits at the right under the track. A missing value's reason ("not published for this region") is not shown. Top industries' two lines also start with their letters.
4. **"not applicable"** stays as 5.1a's model has it, for `renewable_share` where there is no power station, although ruling 3 says a region with no value "reads 'no data'". The ticket also forbids changing the model. Asked below.
5. **The median line** comes from whichever side has a value (the review's fix): `panelModel` gives a row no median when that region has no value.
6. **B's outline is drawn under A's** where the two territories meet. B gets no hover outline.
7. **The address is written once at load** (ruling 6). That also drops at once anything the address does not model: `names=0`, an unknown `r` or `vs`, a default `v`. `names=0` was already never written back.
8. **The picking notice** sits between the head and the body and does not scroll. At the peek it shows in place of the badge. Cancel is the mock's outlined `.btn`.
9. **The footer's key hint** is hidden from screen readers, and the button carries `aria-keyshortcuts="c"`, so its name is "Compare". While picking, the footer and the head's button keep their names, and a press ends picking.
10. **The Compare button keeps its icon** in the compare view; only its name changes (ruling 9: the same button).
11. **The focus** (from the review): when the focused element disappears with its view (B's name, a compare row, Cancel), the focus goes to the map element, as 5.1b ruling 1 does for the panel. Shift+C works like `c`; holding `c` down does not repeat it.
12. **Earlier pictures re-taken** (listed under Pictures), and `rise` on the compare view: the head at 0 ms, the body at 40 ms.

## Reviews of the diff (5.1e)

I ran `review` as three parallel reads.

- **Security** (`renzo-security`, OWASP): nothing. `vs` goes through the same check as `r` (five digits, a known region); text reaches the page only through React; the address is built from the site files, not from the incoming string; no new dependency; nothing new on `window`.
- **Spec**, fixed:
  - the median was missing when A had no value (new unit test, run red first);
  - row 3's letter check matched any capital in the entry, and now reads the letter's own element.
  - Left: judgment calls 3, 4 and 7.
- **Quality**, fixed (each with a `review: …` test in `e2e/compare.spec.ts`, run red first except the footer one, which only adds coverage):
  - on a phone the bands are now the half sheet's as soon as B is chosen or picking ends, so B is kept in view for the map that will be left (it was kept against the peek's bands, then panned late);
  - starting to pick no longer stops the pan that keeps A in view;
  - closing the compare view or Cancel with the focus inside now puts the focus on the map;
  - holding `c` no longer toggles over and over;
  - the 300 ms swallow restarts only when B is chosen;
  - the notice's sentence is written once.
- **Left as is:** turning the phone upright while picking puts the sheet at half, not the peek (5.1c, ruling 2 runs first); after a search, Esc takes two presses (the field's own rung first, then picking), as ruling 2 says; `CompareBody` and `Panel` are over 50 lines.

## Fable's check of 5.1e, `7384e51` (2026-12-02)

Done in the planning session (the Phase 5 Fable session was at its hand-off line), with its own script written from the ticket before the build handed off; not the build's tests.

- **The finish line re-ran green** on the commit, in the ticket's order, every step exit 0: 315 unit tests; e2e 151 passed, 113 skipped; first load 172.9 KB (212.5 KB with the `nomodule` polyfills); twelve perf runs, the phone fly's longest frame 34.4 ms; `shots` left every picture byte-identical.
- **The compare view against Fable's own working** from 5.1a's model: 212 pairs opened cold (the ticket's, the regions with the most missing values both ways round, 36 random, and every fourth region beside Sydney Inner City both ways). Head, yields table, all 28 rows with both values, chips, the median, the track, the tick and each diamond within 1 px: **none differs**.
- **Rows 3 to 9 and 11, and what the rulings say that no row asks**, all pass: journey 4 at three sizes with B's seat hex brought to the middle of the map area at the same `s`; every way of ending picking and of closing the compare view; a new B by a click and by search, A never B; `vs` alone, `vs` equal to `r`, a `vs` that is no region; B's outline in `pip` over the dark case with A's cream outline unchanged; the phone's peek, half and grabber; the sideways window by mouse and by touch; the footer fixed at the panel's foot; the keyboard's focus after each way out.
- **What a finger needs** (Phase 4's kind of fault): no element or ancestor of the compare view's body, of Cancel or of Close compare has `pointer-events: none`; the body is `touch-action: pan-y` and scrolled under an emulated finger without moving the map. Chromium only: Renzo's phone is the check.
- **Out of scope, confirmed:** no earlier test edited; nothing under `public/`, `data/`, `scripts/` or the package files changed; the three frozen artifacts hash as below. Pictures against `main`, pixel by pixel: see the ticket's ruling 10.
- **Ruled, all as built** (ticket ruling 10): "not applicable" stays; turning a phone upright while picking leaves the sheet at half with picking going on (checked: the map above the sheet takes the next tap); the build's judgment calls 4 to 12. Calls 1 to 3 are taste, for 5.3, with three items Fable added there.
- **Faults found:** none in the build. Three of Fable's own checks failed first and were Fable's (a view written `s,cx,cy` where the address is `cx,cy,s`; a heading's box that includes the room it keeps clear; a too-tight test of "near B").

## Not checked

- **Any real touch device or other browser**: everything ran in Chromium. Ruling 7's checks are Renzo's (below).
- On a real phone, only what Renzo's check covered, on one iPhone; an Android phone has not been tried.
- The 300 ms rule for the press that chose B, and a held `c`, beyond the build's own tests. A screen reader, beyond names, roles and the live region's words.

## Renzo-only check before the pull request (shared ruling 6)

**Done on 2026-12-02**, on the build served from this PC: Renzo was given these steps and reported "Works". He gave no detail beyond that, so nothing here says which step was tried how often. The steps:

1. Open a region, tap Compare (beside Close), tap a second tile, scroll the comparison, close it.
2. Start again and cancel.
3. Hold the phone sideways with a region selected. Tap the Compare button beside Close, tap a second tile beside the panel, scroll the comparison, close it.

Say whether each button lands under your thumb, and whether the sheet drops to the peek for picking with the map taking the next tap.

## Tier-tagged open items

- **Still-needs-Fable:**
  - Fable's check of each build after 5.1e, 5.2a next; before 5.2a is built, a re-check of its ticket against 5.1b to 5.1e as merged.
  - For 5.3: judgment calls 1 to 3, and the three items in the ticket's ruling 10 (the name's two lines and the compare head's height in a sideways window; where the letter sits).
  - Carried from 5.1d: whether the names shaped at load wait until after the first paint (Phase 6); for 5.3, the half sheet clipping the yields' line at 390 × 844, the grabber's spoken height, the Badges legend card in a sideways window, the chip row's sliver at full; Chromium's lost tap after a fast drag; `roundHalfUp` on a negative half; the frame gap not gated; Phase 6's readiness list; ship-loop retro entries for 3.1f, 3.3e and 4.2a to 4.2e; `fetch` retries; the empty Grid table in `DATA_AUDIT.md`; the flaky first frame.
- **Opus-ready:** 5.2a.
- **Renzo-only:**
  1. Done: 5.1e's pull request is merged. The sentences it put on the page were: "Compare with another region", "Compare", "Close compare", "Pick a second tile on the map, or search for one.", "Cancel", "Comparing Sydney Inner City with Melbourne City." (the names are filled in).
  2. Carried: the frozen sentence that overstates (Tumut – Tumbarumba's "100%"); the Roboto Condensed files before 5.2c; the Acknowledgement of Country before 5.2b's pull request; the phone checks for 5.2a and 5.2b; the retro entries marked `proposed`; the judgment calls of 4.2a to 4.2g; EarthCiv; `DATA_AUDIT.md` for the first post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (`git status` shows nothing under `data/`).

## Next session

**5.2a, Opus, effort medium**, on `p5/5.2a-receipts` (already cut from `main`, with Fable's ticket commit on it). Kickoff: "Read HANDOFF.md, then session 5.2a in docs/PHASES.md and the PLAN.md sections it cites. Do that session only, to its acceptance checks, then hand off."

## Gotchas found this session

- `next build` type-checks the test files too, so a unit test written before its module stops the build. For the red run, move the test aside, build, then move it back.
- A phone test that reads a button's box right after picking starts or ends reads it while the sheet is still moving (240 ms); wait for it to settle first.

## How Renzo opens this build on his phone

On the PC, in the repository, run `npm run build`, then `node e2e/serve-out.mjs 4173`. The server listens on every interface; Windows may ask to allow Node through the firewall. On the phone, on the same home network, open the PC's address with `:4173` (it was `http://192.168.0.56:4173` on 2026-12-02; `ipconfig` shows the PC's IPv4 address). Stop the server with Ctrl+C when done. Fable starts and stops the server once Renzo says his phone is on the network.
