# HANDOFF — 2026-12-02 — after session 5.1c (Opus), built, checked by Fable and on Renzo's phone; waiting for the pull request

## State now

- `main` is at `01e67b4` (Phases 1 to 4, the Phase 5 readiness pass, 5.1a and 5.1b merged). **Session 5.1c is built** on branch `p5/5.1c-sheet`: Fable's ticket amendments `0bae7ec`, the build `23cc44a`, then Fable's check. Not pushed; no pull request. **Ruling 13 (the sideways window) is built too**: nothing of the ticket is left.
- **Fable's check passed** (its section below), and **Renzo's phone check passed** on 2026-12-02 (below). Next: Renzo says when to push and open the pull request.
- What it wrote: the sheet in `src/components/panel/Panel.tsx` (the `Grabber`, the panel keyed by its arrangement with its content keyed by region, `--pad` for 20/16 px padding) and `src/app/globals.css` (the sheet's media query, the three heights as `--sheet-h` on the map's `<main>`, the sheet's frame and phone sizes, unlayered so they win over the utilities); `SHEET_QUERY`, the heights, `nearestSheet` and the phone's bands in `layout.ts`; `setSheet` and the arrangement in `controller.ts`; the sheet's height, ruling 8 and the controls' positions in `HexMap.tsx`; `data-testid="app"` in `page.tsx`. Tests: `e2e/sheet.spec.ts` (new), the tenth perf run, four pictures.
- The hand-off before this one is `docs/handoff-archive/2026-12-02-after-5.1b.md`.

## Session 5.1c: the acceptance rows

In `e2e/sheet.spec.ts`, each a test named `acceptance row N: …`; rows 1 to 10 on the phone project (Pixel 7, touch through CDP, slow drags), row 11 on the desktop project.

| # | Check | Result |
| --- | --- | --- |
| 1 | A tap raises the sheet at half (52% of the app box within 1 px) | Pass |
| 2 | Three heights by tapping the grabber; at full the grabber is on top of the chips; at the peek the name and badge name are inside | Pass |
| 3 | The grabber drags (up 300 → full; down 60 → full; to 30 px above the peek → peek); `data-cx` and `scrollY` read after every move | Pass |
| 4 | The body scrolls and takes the pointer at half and full; not at the peek | Pass |
| 5 | Close is 36 × 36 inside the sheet and closes it, tapped at each of the three heights; a sea tap closes it | Pass |
| 6 | The map pans, pinches and takes a tap above the sheet; the height stays half | Pass |
| 7 | The bands (`96,0,52`; `96,0,236`; half's rounded box + 52 at half and full) and the tile in view | Pass |
| 8 | The pill above the sheet, hidden at full; the legend card puts the sheet at the peek; raising the sheet closes the card | Pass |
| 9 | A cold open: half, and the region view for the helper's bands | Pass |
| 10 | Numbers: the four pictures (the test); the rest is the finish line below | Pass |
| 11 | A sideways window: 888 × 378 panel 344 wide from 48 px to the foot, bands `96,344,52`, controls clear, Close fixed when scrolled; 412 × 915 sheet at half; back to 888 × 378 panel at the right (box re-read); Esc `96,0,52`; 600 × 378 sheet | Pass |

Also: `ruling 4: the grabber's keys` (Arrow keys stop at the ends; Enter and Space; 36 px; `touch-action: none`) and `ruling 5: a drag on the sheet's head moves nothing`. All eleven rows were run red on the unchanged build first (11 failed).

**Finish line** on the final code, in order (`npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`): every step exit 0. 290 unit tests (281 before); e2e 112 passed, 74 skipped (rows meant for the other project).

**First load** (shared ruling 7): before this ticket **166.9 KB**, **206.4 KB** with the `nomodule` polyfills; after it **168.2 KB** and **207.7 KB**. 31.8 KB left under 200 KB for 5.1d to 5.2c.

**Frame time** (`npm run perf`, ten runs; this PC, headless Chromium, no graphics card):

| Run | Gesture frames | p95 | Longest | Forced redraws (longest) | Longest settle redraw | Gap p95 (not gated) |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop, terrain | 272 | 0.2 ms | 5.0 ms | 3 (5.0) | 6.4 ms | 50.0 ms |
| Desktop, gold | 270 | 0.2 ms | 3.7 ms | 3 (3.7) | 5.7 ms | 50.0 ms |
| Desktop, population | 268 | 0.2 ms | 4.0 ms | 3 (4.0) | 6.5 ms | 50.0 ms |
| Desktop, badges | 271 | 0.2 ms | 4.0 ms | 3 (4.0) | 6.8 ms | 50.0 ms |
| Desktop, terrain, `r=40602` (panel open) | 272 | 0.2 ms | 5.7 ms | 3 (5.7) | 6.2 ms | 50.0 ms |
| Phone ÷4, terrain | 257 | 0.3 ms | 20.1 ms | 5 (20.1) | 15.7 ms | 50.0 ms |
| Phone ÷4, gold | 260 | 0.3 ms | 19.9 ms | 3 (19.9) | 15.9 ms | 50.0 ms |
| Phone ÷4, population | 259 | 0.3 ms | 18.4 ms | 5 (18.4) | 16.3 ms | 50.0 ms |
| Phone ÷4, badges | 263 | 0.3 ms | 20.5 ms | 5 (20.5) | 17.6 ms | 50.0 ms |
| **Phone ÷4, terrain, `r=40602`, sheet at the peek** | 243 | 0.5 ms | 20.2 ms | 5 (20.2) | 14.5 ms | 50.0 ms |

4.2b's targets hold on all ten (desktop p95 ≤ 16.7 ms; phone p95 ≤ 22 ms, longest ≤ 50 ms). The nine earlier runs' gestures are unchanged; the tenth taps the grabber twice (half → full → peek) and drags and pinches about the middle of the map area the peek leaves.

**Pictures:** four new in `reports/panel/` (`390x844-sydney-peek`, `-half`, `-full-money`, `888x378-sydney`); `reports/renderer/390x844-sydney.png` re-taken (it shows the sheet now). `npm run shots` left the other fifteen renderer pictures and 5.1b's five panel pictures byte-identical.

## Earlier tests changed (ruling 9)

Within ruling 9: 5.1b's row 13 removed from `e2e/panel.spec.ts` (and its now-unused imports); `e2e/map.spec.ts` row 5: the sea search stays between the top and foot bands, and Sydney's point is read again once the map has settled, before the Esc check and the drag.
**Outside ruling 9 (judgment calls):**
- `map.spec.ts` "ruling 4: a double click…": on the phone the click point moves to the middle of the map area the half sheet leaves. The old point (0.4 × height) is not under the sheet, but it is within `s` of the new map area's edge, so the first click's keep-in-view pan moved the map under the second click.
- `layout.test.ts`: one title changed ("…where the sheet waits for 5.1c" → "…when nothing is said of its panel"); its assertion is unchanged. New tests added beside it.

## Judgment calls (5.1c)

1. **The bands change at the tap that selects** (half, while the sheet is still rising), as 5.1b's do for the panel; later heights reach the controller only when the sheet settles (ruling 6). Shared ruling 3 says the height is half "when a region is selected as the page loads"; I read a tap the same way.
2. **The sheet rises from the foot on a cold open too** (ruling 2 says "by a tap or by the address"), and whenever it appears after a window turns upright.
3. **The sheet's layout is unlayered CSS** in `globals.css` under the one media query, hooked by `sheet-*` class names; it overrides the panel's utilities. The sideways panel's 344 px and 48 px use Tailwind's `max-[899.98px]:`; the sheet's rules override those where the query matches. Unit tests hold the query and the three heights equal between the CSS and `layout.ts`.
4. **Phone sizes (24 / 17 / 23 px, seal 40 × 45, head padding 2/16/10, Close at the head's top, yields 10 px down) apply to the sheet only**; the sideways panel keeps 5.1b's sizes (ruling 13: "5.1b's in every way but these").
5. **A drag is a press that has moved more than 6 px at any point**; once it has, it ends at the nearest height even if released near where it started. A click within 500 ms of a drag's end is skipped once (the browser's click of the drag). A second finger on the grabber is ignored.
6. **The sheet's numbers are written twice**, in CSS (ruling 1: "set in CSS") and in `layout.ts` for the bands and the drag; a unit test holds them equal.
7. **Test hooks:** `data-testid="app"` on the app box (rows 1, 2, 9 read its height); `data-sheet` is also on the map's `<main>` (it sets `--sheet-h`).
8. `frontend-design` was not loaded: DESIGN.md and the mock fix every size; the work was matching.

## Reviews of the diff (5.1c)

- `review`, three reads in parallel. **Security** (`renzo-security`, OWASP): nothing; no new sink, network call, dependency or `window` write. **Quality**: no critical findings; fixed: a drag cut short (the sheet closed or the phone turned mid-drag, a second finger, lost capture) left the inline height and the no-transition mark on `<main>` (now cleared, and a second finger is ignored); added the heights' CSS/TS parity test; a note at the `sheet-*` hooks. **Spec**: fixed: row 3 now reads `data-cx` after every move, row 5 taps Close at all three heights, row 11 re-reads the panel's box after the turn back, `map.spec.ts` re-reads Sydney after settling; matched the mock's 10 px yields gap and Close at the head's top.
- Left as they are: the grabber says nothing of the current height to a screen reader (no sentence was given: shared ruling 9); `.follows-sheet`'s transition applies at every width; the controller learns a change of arrangement only on a resize of the map (an aspect flip always is one).
- A reviewer worried that releasing a drag could flash the old height for a frame: the inline height is removed and React commits the new `data-sheet` inside the same pointer event, before any paint. Not seen in tests; Renzo's phone check covers it.

## Fable's check of 5.1c, `23cc44a` (2026-12-02)

**The build passes and is ready for Renzo's phone.** Nothing was sent back.

- **The finish line re-run**, ten commands in order, each exit 0: 290 unit tests; e2e 112 passed, 74 skipped; first load 168.2 KB (207.7 KB); frame time within the targets on ten runs (desktop p95 0.2 ms, longest 5.1 ms; phone p95 0.3 to 0.5 ms, longest 21.4 ms; the new run p95 0.5 ms, longest 19.9 ms); the pictures re-taken byte-identical.
- **Rows 1 to 9 and 11 on a browser script of my own** (not in the repository; Pixel 7 emulation with the browser's own touch input), 22 checks, all pass. Among them:
  - The heights are 436.3, 771.9 and 184 px of an 839 px app box. During a drag the sheet's top stays within 3 px of the finger, the bands and `data-cx` do not change and the pill stays 8 px over the sheet; a drag past either end stops there.
  - The region view on a cold open matches my own working for ten regions on the phone and at twelve window sizes. In all 340 regions the sheet is the model word for word, with "Why this badge" closed.
  - Ruling 13's edges: 899 × 378 and 640 × 378 give the panel at the right, 900 × 378 the compact panel, 639 × 378 and 700 × 700 the sheet, 700 × 699 the panel at the right. Turning upright and back, by mouse and by touch, gives the sheet at half and then the panel again.
- **What a finger meets** (computed styles on the built page): the body is its own scroller with `pointer-events: auto`, `touch-action: pan-y` and `overscroll-behavior: contain`; no ancestor of it has `pointer-events: none` or a `touch-action` but `auto`; the grabber and the sheet's head have `touch-action: none`; `html` and `body` do not scroll. Judgment call 5's 500 ms rule does not eat a real tap: a tap 60 to 700 ms after a slow drag always counted, since the next press clears the mark.
- **The cascade in the built CSS** (judgment call 3): Tailwind's utilities are inside `@layer utilities` and the sheet's rules are outside any layer, so they win in any order; the computed sizes agree.
- **Judgment calls 1 to 8 and both test changes outside ruling 9 are accepted.** Calls 1 and 5 and the `map.spec.ts` change are written into the ticket (rulings 6, 4 and 9).
- **Found, none blocking; on 5.3's list in the ticket:**
  - In a sideways window the Badges legend card is taller than the window: at 888 × 378 with the panel open its top 39 px and its Close button are cut off. It still closes by the pill, a tap on the map or `Esc`. Without the panel it was 9 px over before 5.1c.
  - At the national view, opening the sheet moves the map (36 px on a Pixel 7) though the tapped tile was in view: the shorter map area puts the view outside the pan limit (shared ruling 3). The tile stays in the map area. Now a note in ruling 6 and row 7.
  - At full a sliver of the chip row shows above the sheet; at 600 × 378 the sheet leaves the map 33 px (ruling 13 keeps the sheet there).
- **What I could not check, and Renzo's phone can:** every touch above ran in Chromium's emulation. There, after a fast flick the next tap gets no click at all, on Close and on the grabber alike; a real phone may not do this. The sideways panel's head keeps 5.1b's `touch-action: auto`.

## Not checked

- **Any real touch device or other browser**: everything ran in Chromium. Renzo's check is below.
- At 390 × 844 the half sheet cuts the foot of the yields' line ("pressure." is clipped; `390x844-sydney-half.png`). DESIGN.md §5.6 says half shows all of §5.2; no row measures it. For the fidelity pass (5.3).
- Whether the sheet "reads right" to a person; taste goes to 5.3. The sheet was not looked at with reduced motion.

## Renzo-only check before the pull request (shared ruling 6)

**Result, 2026-12-02: all good.** Renzo ran the check below on his iPhone against this build (served from the PC at `http://192.168.0.56:4173`) and reported no fault, sideways and upright. That also covers 5.1b's deferred touch check of the panel at the right.

**How to open this build on your phone.** On the PC, in the repository: `npm run build`, then `node e2e/serve-out.mjs 4173` (it listens on every interface; Windows may ask to allow Node through the firewall). On the phone, on the same home network, open the PC's address with `:4173` (it was `http://192.168.0.56:4173` on 2026-12-02; `ipconfig` shows the PC's IPv4 address). Stop the server with Ctrl+C when done. Fable starts and stops the server for this check once Renzo says his phone is on the network.

Then: tap a tile; scroll the sheet's body with a finger at half and at full; drag the grabber up and down and tap it through its three heights; drag a finger across the sheet's head (nothing should move, the page least of all); drag and pinch the map above the sheet; close the sheet with its button and again by tapping the sea; open the legend from the pill with the sheet up. Turn the phone sideways with a region selected: the panel should move to the right, the map beside it. Sideways, scroll the panel; close it with its button while scrolled; drag the map beside it; flick the map fast, then tap Close once. Turn it upright: the sheet should be back at half. Say whether the heights look right with the phone's own bars on screen.

## Tier-tagged open items

- **Opus-ready:** 5.1d once 5.1c is merged; then 5.1e to 5.2d in turn. Carried, pipeline: the list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - For 5.3 (in its ticket's list): the half sheet clips the yields' line at 390 × 844; the grabber has no spoken height; the Badges legend card in a sideways window; the chip row's sliver at full.
  - After a fast finger drag on the map, Chromium's emulation loses the next tap on a button. Renzo's iPhone did not (the flick-then-Close step passed on 2026-12-02), so it looks like the emulation's alone; other phones unchecked.
  - **From 5.1a, latent:** `roundHalfUp` rounds a negative half towards zero, and `whole`/`one`/`two` write a negative with a hyphen, not U+2212. No row with those formats shows a negative today.
  - The gap between frames is still recorded and not gated (50.0 ms p95 on every run).
  - The fidelity pass, 5.3, with its carried list in the ticket.
  - Phase 6's readiness pass: `OZCIV_SITE_URL`, a sitemap, the share previews on X and LinkedIn; memory of the canvases at double density; other browsers; a real trackpad.
  - Not built, by ruling: search knows only region names, the 921 places inside them and the 40 wonders; the panel shows a wonder's one name (DESIGN.md §6.2).
  - Retro entries in the ship-loop template for 3.1f, 3.3e and 4.2a to 4.2e. Whether `fetch` retries a read timeout. The empty Grid table in `DATA_AUDIT.md`.
  - The flaky test environment: headless Chromium sometimes holds a page's first frame about 4.9 s; `openMap` waits 15 s.
- **Renzo-only:**
  1. Say when to push `p5/5.1c-sheet` and open its pull request (the phone check is done); review and merge it. Ruling 13 (a sideways phone gets the panel at the right) is Fable's and yours to overrule.
  2. **A frozen sentence that overstates** (found by 5.1a): Tumut – Tumbarumba's badge sentence reads "100% of it from wind, solar and hydro" (99.5%). Changing it is a new sentence format in `data/frozen/badges.config.json`; Fable advises allowing it before the 6.2 audit.
  3. Before 5.2c: download Roboto Condensed (`RobotoCondensed-Regular.ttf`, `RobotoCondensed-Bold.ttf`) into `src/assets/fonts/`, with its licence as `LICENSE.txt`.
  4. Before 5.2b's pull request: yes to the Acknowledgement of Country in `docs/copy/about.md`, or your own words.
  5. The phone checks for 5.1d to 5.2b, each before its pull request.
  6. On each pull request: the sentences the ticket put on the page. 5.1c adds one name of its own: "Resize panel" (the ticket's).
  7. The retro entries marked `proposed`, this session's among them.
  8. Carried: the judgment calls of 4.2a to 4.2g (archived hand-offs); reading EarthCiv; `DATA_AUDIT.md` for the first build-in-public post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Next session

**The pull request for 5.1c** on Renzo's word (his phone check passed). After the merge: **5.1d, Opus, effort medium**, on a branch from `main`. Kickoff: "Read HANDOFF.md, then session 5.1d in docs/PHASES.md and the PLAN.md sections it cites. Do that session only, to its acceptance checks, then hand off."

## Gotchas found this session

- The sheet rises from the foot on a cold open: a test that taps the grabber waits for it (about 700 ms), or the tap lands on the sheet's body.
- The grabber moves with the sheet's top: find it again before each tap.
- Prettier wraps a long `@media` query across lines; a test that reads the CSS compares with whitespace folded.
