# HANDOFF — 2026-12-02 — after session 5.1b (Opus), merged; 5.1c ruled and ready

## State now

- `main` is at `01e67b4`: Phases 1 to 4, the Phase 5 readiness pass (PR #36), session 5.1a (PR #37) and **session 5.1b (PR #38)** are merged, each checked by Fable.
- **Session 5.1c is next**, on branch `p5/5.1c-sheet`, cut from `main` with one commit already on it: Fable's amendments to the ticket (rulings 13 and 14, row 11: a phone held sideways gets the panel at the right, not a sheet). Everything below this line about 5.1b is as it was at the merge; its touch check on a real device is still deferred, and 5.1c's phone check covers it.
- Session 5.1b was built on branch `p5/5.1b-panel`: the build `f888fcb`, Fable's check `acbe301`, the two fixes Fable sent back `9046c69`, and Fable's look at those fixes (below). Renzo's phone could not do the touch check (below), so it is deferred.
- What it wrote: the panel, `src/components/panel/` (`Panel.tsx`, `MetricRow.tsx`, `Yields.tsx`, `SourceNote.tsx`), drawn from 5.1a's `panelModel` and nothing else; `Bands` gains `right` (`src/lib/view.ts`: the map area, its middle, the limits on that middle); `bandsFor(width, selected)` and `panelShows` (`layout.ts`); in `controller.ts` the listener's `select`, `selectRegion`, `data-bands`, the anchor hex, the keep-in-view pan, `+`/`−` about the map area's middle; the on-map note's city uses the map area (`legendModel.ts`); `rise` in `globals.css`; `MOTION.sheet` (240) in `tokens.ts`. 5.1a's model and words, 4.2a's rules, the site files and `data/frozen/` are untouched (hashes below).
- The hand-off before this one is `docs/handoff-archive/2026-12-02-after-5.1a.md`.

## Session 5.1b: the acceptance rows

All in `e2e/panel.spec.ts`, each a test named `acceptance row N: …`, desktop project at 1,440 × 900 unless noted.

| # | Check | Result |
| --- | --- | --- |
| 1 | A click opens the panel on that region | Pass |
| 2 | It closes three ways (also: focus on the map after Esc from inside the panel; at 1,024 × 768 with the body scrolled to its foot the Close button has not moved and still closes it). Its focus-ring clause is the test `acceptance row 2: the map's focus ring is painted` (`accent` 1 px inside the corner after `Tab`; not after a mouse click) | Pass |
| 3 | The bands (`0,404,0` / `0,0,0`; `48,404,52` / `48,0,52`; button and `+` about the map area's middle; the limit) | Pass |
| 4 | The tile stays in view | Pass |
| 5 | A cold open: 62.00, 66.26, 136.83; at 1,024 × 768 62.00, 66.26, 136.86 | Pass |
| 6 | The figures on the page (fill 84.7% of the track within 1 px; `mines` at the tick) | Pass |
| 7 | A source note (row and yield) | Pass |
| 8 | "Why this badge" | Pass |
| 9 | No data (`/?r=90101`) | Pass |
| 10 | Nothing to scroll for the first answers | Pass |
| 11 | The panel scrolls and the map does not | Pass |
| 12 | The controls keep clear (1,024 × 768) | Pass |
| 13 | Under 900 px nothing changes (phone project) | Pass |
| 14 | Numbers | The test checks the five pictures in `reports/panel/`; the rest is the finish line below |

Also in the file: `ruling 1: a double click whose second click lands on the panel it opened is one click`. All fourteen rows were run red on `main`'s build before any code (14 failed).

**Finish line** on the final code, in order (`npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`): every step exit 0, last run after Fable's two fixes. 281 unit tests (273 before); e2e 100 passed, 62 skipped (skips are rows meant for the other project). Both new row-2 checks were run red before the fixes.

**First load** (shared ruling 7): before this ticket **158.5 KB**, **198.1 KB** with the `nomodule` polyfills; after it **166.9 KB** and **206.4 KB**. The gate is 200 KB on the first figure. The panel's modules are in the first load; no `import()` was needed.

**Frame time** (`npm run perf`, nine runs; this PC, headless Chromium, no graphics card):

| Run | Gesture frames | p95 | Longest | Forced redraws (longest) | Longest settle redraw | Gap p95 (not gated) |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop, terrain | 265 | 0.2 ms | 5.0 ms | 3 (5.0) | 8.4 ms | 50.0 ms |
| Desktop, gold | 274 | 0.2 ms | 3.8 ms | 3 (3.8) | 5.8 ms | 50.0 ms |
| Desktop, population | 266 | 0.2 ms | 3.6 ms | 3 (3.6) | 6.6 ms | 50.0 ms |
| Desktop, badges | 270 | 0.2 ms | 3.8 ms | 3 (3.8) | 7.1 ms | 50.0 ms |
| **Desktop, terrain, `r=40602` (panel open)** | 267 | 0.2 ms | 5.5 ms | 3 (5.5) | 6.2 ms | 50.0 ms |
| Phone ÷4, terrain | 253 | 0.3 ms | 18.9 ms | 3 (18.9) | 17.1 ms | 50.0 ms |
| Phone ÷4, gold | 248 | 0.3 ms | 19.4 ms | 5 (19.4) | 18.0 ms | 50.0 ms |
| Phone ÷4, population | 261 | 0.3 ms | 22.2 ms | 5 (22.2) | 18.0 ms | 50.0 ms |
| Phone ÷4, badges | 255 | 0.3 ms | 22.1 ms | 3 (22.1) | 16.6 ms | 50.0 ms |

4.2b's targets hold on all nine (desktop p95 ≤ 16.7 ms; phone p95 ≤ 22 ms, longest ≤ 50 ms).

**Pictures:** five in `reports/panel/` (`1440x900-sydney`, `1440x900-sydney-money`, `1024x768-sydney`, `1024x768-sydney-money`, `1440x900-christmas-housing`); `reports/renderer/1440x900-sydney.png` and `1024x768-sydney.png` re-taken (they now show the panel). `npm run shots` left the other fourteen renderer pictures byte-identical. After the fixes it changed exactly the three scrolled panel pictures (`-money` at both sizes and `christmas-housing`), as Fable expected.

## Earlier tests changed (shared ruling 12)

Within ruling 10: `e2e/map-helpers.ts` reads `data-bands` (new `bandsOf`); `map.spec.ts` row 5's sea point moved into the map area; `map.spec.ts` row 3's pan limit and ruling 4's `+`/`−`, and `names.spec.ts`'s `+` on the phone, follow the map area's middle; every `Bands` literal gains `right` (`layouts.spec.ts`, `camera.test.ts`, `legendModel.test.ts`, `names.test.ts`, `view.test.ts`, `layout.test.ts`, whose `bandsFor` calls gain the new second argument). `map.spec.ts` row 3 now compares the edge within 0.011 rather than as a two-decimal string, because it is worked out from the rounded attributes plus the band shift (it failed once on 173.20 against 173.21).
**Outside ruling 10 (judgment call):** `src/lib/tokens.test.ts` gains one assertion, that `--sheet` equals the new `MOTION.sheet`. Nothing was loosened.

## Judgment calls (5.1b)

1. **Anchor within a region.** A click on another hex of the selected region updates the anchor and moves nothing (the selection has not changed).
2. **What stops the keep-in-view pan** (the ticket is silent): a new selection, a band change (Esc, Close, a resize across 900/1,280) or the visitor dragging, pinching or turning the wheel stops it where it is; a zoom step that cuts it short (a double click) checks again once the map settles.
3. **The second click of a double click only zooms**; it no longer selects the region under it (a pan the first click started can move a different region there). Before 5.1b both clicks selected the same region, so nothing visible changes in the usual case.
4. **A click on the panel within 300 ms of the map press that opened it does nothing** (ruling 1's double click: otherwise the second click could press a row, a yield or Close).
5. **The panel shows from `window.innerWidth` ≥ 900**, read the same way as the controller's bands, not from a media query.
6. ~~The panel's head scrolls with its body~~ — **ruled otherwise** by Fable (ruling 3 as amended): the head (where-line, name, places, Close) is now a sibling above the scrolling `panel-body`, and stays put. The map's focus ring is a separate element above the canvases (`data-testid="map-focus-ring"`, `pointer-events: none`, shown by `peer-focus-visible`); while the panel is open its right edge lies under the panel.
7. **Yield captions wrap** ("price to income", "declared disasters" ran into the next cell at `nowrap`); the figure itself stays on one line. The mock had shorter captions.
8. **"not applicable" is `muted`** like "no data"; DESIGN.md §5.4 names `muted` only for `not_published`.
9. **The map element has `role="region"`** so its name "Map" is announced; a tick or cross in "Why this badge" is the symbol only (no hidden words: none were given).
10. **Test hooks** beyond shared ruling 5: `data-testid` `panel-body`, `track`, `track-fill`, `track-tick`, `check` (with `data-pass`), `yield-note`, `yields-line`. Nothing was added to `window`.
11. `frontend-design` was not loaded: DESIGN.md and the mock fix every size and colour; the work was matching, not designing.

## Reviews of the diff (5.1b)

- `review`, three reads in parallel. **Security** (`renzo-security`, OWASP): nothing; no new dependency, no HTML sink, no network call. **Quality**: four warnings, all fixed: the pan was not stopped by a new selection, Esc or a band change; a double click mid-pan could select another region; a waiting re-check survived the visitor's own gesture; the breakpoint was read two ways. Also fixed: `aria-controls` only while the note is open; a `bands` redraw no longer overwrites a pending `resize`/`first` reason; `selectRegion` takes any negative as none. **Spec**: rows 1 to 13 each test what they say; fixed: focus after Close no longer relies on the browser focusing the clicked button (Safari does not), and tests added for Esc's focus and the double click.
- Left as they are: the 404 px is written as literal classes in `HexMap.tsx` and `Panel.tsx` beside `PANEL_WIDTH` (Tailwind needs literal class names); `model.badge.icon as IconName` (5.1a throws on an unknown badge); a row button's accessible name is the whole row.

## Fable's check of 5.1b, `f888fcb` (2026-12-02)

- **The finish line re-ran green**, in the ticket's order, all ten steps exit 0: 281 unit tests; e2e 99 passed, 61 skipped; first load 166.9 KB (206.4 KB with the polyfills); `perf` nine runs, desktop p95 0.2 ms and longest 5.7 ms with `r=40602`, phone p95 0.4 ms and longest 22.0 ms; `shots` left every picture byte-identical.
- **Rows 1 to 13 hold on Fable's own measurements**: a separate Playwright script (not in the repository) against `out/`, with its expectations worked out from the ticket, the site files and 5.1a's model. Among them: twelve region views at two window sizes match Fable's own working of the region view; the zoom button and `+` give `45.00,60.76,136.83`; at the pan limit the map area's middle is at x 76.00 and the element's at 79.26; a hex clicked 179 px under the panel ends 0.03 px from the map area's middle.
- **The page's panel is the model, word for word, in all 340 regions**, and nothing else is on it but the three fixed headings and the ticks; every track's fill is its position within 1 px. 175 presses in five regions: every row's and yield's note is the model's. The yields' line is above the fold at 1,440 × 900 in all 340.
- **By touch, in Chromium at 1,024 × 768:** a finger scrolls the panel and leaves the map; a finger beside the panel pans the map and leaves the panel; a tap on a tile the panel then covers leaves the panel open and presses nothing on it. Also read: `Esc` closes the legend card before the selection; the pan is a cut under reduced motion; a window crossing 900 px drops and restores the panel and the bands; no console error on any page.
- **Two faults went back to the builder and are fixed in `9046c69`** (the ticket was amended: rulings 3 and 7, row 2):
  1. **The Close button scrolls away** with the head (judgment call 6). Ruled: the head does not scroll. With the body scrolled 600 px the button was 590 px above the panel.
  2. **The map's focus ring is never painted.** `outline-none` sets Tailwind's outline style to `none`, which `focus-visible:outline-2` then reads (computed `outline-style: none` with the map focused by `Tab`); and with the style forced to `solid` the canvases still paint over it.
- **Ruled, as the build has them** (the ticket says so now): judgment calls 1 to 5 and 7 to 10; "not applicable" in `muted` (DESIGN.md §5.4); the extra assertion in `tokens.test.ts`; the changes to earlier tests, all within ruling 10. A double click selects with its first click and zooms with its second: two quick clicks 12 px apart on two regions now select the first, where 4.2 selected the second.
- **Commit `02dfa46`** under the build changes two lines of `HANDOFF.md` that the build's own hand-off then replaced. It stays: removing it would rewrite the branch, and a squash merge leaves nothing of it.
- **Out of scope, confirmed:** no site file, package file, pipeline file or frozen artifact changed (hashes re-read).
- **Not 5.1b's, and not known on a real phone:** in Chromium's touch emulation, after a fast finger drag on the map the next tap on any button (Close, a chip, a zoom button) makes no click; a second tap does, and a slow drag does not cause it. 4.2's controls do the same, so it is older than this ticket. Renzo's phone check now asks for it.
- **Fable's look at the fixes, `9046c69`:** the finish line re-ran green on it (281 unit tests; e2e 100 passed, 62 skipped; first load 166.9 KB; `perf` holds on nine runs; `shots` byte-identical). Fable's script again: rows 1 to 13 hold; all 340 regions still match the model word for word. With the body at its foot the Close button's box has not moved and it closes the panel, by mouse and by a finger's tap. With the map focused by `Tab` the ring is `accent` at 0 and 1 px inside the left, top and foot edges and gone at 2 px, at 1,440 × 900 and at 1,024 × 768 with the panel open; it is not painted after a mouse click, and it takes no pointer. A finger's drag on the head moves nothing.
- **For the fidelity pass:** at 932 × 430 (a large phone held sideways) the panel is 404 × 378 px, its head 103 px, and the map area beside it 528 × 278 px. Nothing marks where the head ends once the body is scrolled under it. First load has 33.1 KB left for 5.1c to 5.2c.

## Not checked

- **Any real touch device or other browser**: everything ran in Chromium. The sideways-phone check is Renzo's (below).
- Whether the panel "reads right" to a person; taste goes to the fidelity pass (5.3).
- The focus ring's look (`:focus-visible` on the map) was not looked at in a picture.
- The live region was checked only by reading the code (no screen reader run).

## Renzo-only check before the pull request (shared ruling 6)

**Result, 2026-12-02:** Renzo's iPhone held sideways gives the page a window of **888 × 378 px** in Chrome (the screen is 956 × 440; the browser keeps the page clear of the notch and the home bar). That is under 900, so it gets the phone layout: a tap selects and no panel shows, as row 13 says. Nothing in 5.1b is at fault. **The touch check of the panel is deferred** to a tablet, or to 6.1's device pass; until then Chromium's emulation is all that has touched it. The steps, for whoever has a tablet:

On the PC: `npm run build`, then `node e2e/serve-out.mjs 4173` (it listens on every interface; Windows may ask to allow Node through the firewall), then open the PC's address on the home network with `:4173` on the phone. Hold the phone sideways (compact layout). Tap a tile; scroll the panel with a finger; close it with its button while it is scrolled; drag the map beside it; flick the map fast, then tap Close once (Fable's check: Chromium's emulation loses that tap). If the phone's long side is under 900 px it stays on the phone layout: say so, and this check waits for a tablet or for 6.1. On the PC, open a few regions and say whether the panel reads right.

## Tier-tagged open items

- **Opus-ready:** 5.1c once 5.1b is merged (5.1b's two fixes are done); then 5.1d to 5.2d, each when the one before is merged. Carried, pipeline: the list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - **Ruled 2026-12-02: the sheet on a short window.** A phone held sideways is 888 × 378 px and gets the phone layout, where a sheet would leave the map about 46 px. 5.1c's ruling 13 gives a sideways window the panel at the right; Renzo may overrule it at the phone check.
  - Fable's checks of 5.1c onward.
  - After a fast finger drag on the map, Chromium's emulation loses the next tap on a button (Fable's check above): real phones, then a fix if it is real.
  - **From 5.1a, latent:** `roundHalfUp` (4.2a) rounds a negative half towards zero, and `whole`/`one`/`two` write a negative with a hyphen, not U+2212. No row with those formats shows a negative today.
  - The gap between frames is still recorded and not gated (50.0 ms p95 on every run).
  - The fidelity pass, 5.3, with its carried list in the ticket.
  - Phase 6's readiness pass: `OZCIV_SITE_URL`, a sitemap, the share previews on X and LinkedIn; memory of the canvases at double density; other browsers; a real trackpad.
  - Not built, by ruling: search knows only region names, the 921 places listed inside them and the 40 wonders; the panel shows a wonder's one name, not its fuller gazetted name (DESIGN.md §6.2; not in the data).
  - Retro entries in the ship-loop template for 3.1f, 3.3e and 4.2a to 4.2e. Whether `fetch` retries a read timeout. The empty Grid table in `DATA_AUDIT.md`.
  - The flaky test environment: headless Chromium sometimes holds a page's first frame about 4.9 s; `openMap` waits 15 s.
- **Renzo-only:**
  1. Say when to push `p5/5.1b-panel` and open its pull request. Then review and merge it. Fable's rulings above (the head that does not scroll; which click of a double click selects) are yours to overrule.
  - **A frozen sentence that overstates** (found by 5.1a): Tumut – Tumbarumba's badge sentence reads "100% of it from wind, solar and hydro" (its share is 99.5%; it is visible in the panel now). Changing it means a new sentence format in `data/frozen/badges.config.json`, which is yours to allow; Fable's advice is to allow it before the 6.2 audit.
  2. Before 5.2c: download Roboto Condensed (`RobotoCondensed-Regular.ttf` and `RobotoCondensed-Bold.ttf`) into `src/assets/fonts/`, with its licence text as `LICENSE.txt`.
  3. Before 5.2b's pull request: yes to the Acknowledgement of Country in `docs/copy/about.md`, or your own words.
  4. The phone checks for 5.1c to 5.2b, each before its pull request.
  5. On each pull request: the sentences the ticket put on the page (Fable's wording). 5.1b adds none of its own beyond "Close panel", "Region", "Map", "Why this badge", "On this map" and "Nearest wonders".
  6. The retro entries marked `proposed`, this session's among them.
  7. Carried: the judgment calls of 4.2a to 4.2g (archived hand-offs); reading EarthCiv; `DATA_AUDIT.md` for the first build-in-public post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Next session

**5.1c, Opus, effort medium**, on `p5/5.1c-sheet`. Kickoff: "Read HANDOFF.md, then session 5.1c in docs/PHASES.md and the PLAN.md sections it cites. Do that session only, to its acceptance checks, then hand off."

## Gotchas found this session

- A geometry check worked out from the two-decimal `data-*` attributes is good to about 0.01 map units; compare within that, not as strings.
- Playwright's `boundingBox()` can give 35.99999 for a 36 px box: compare sizes rounded.
- A click guard keyed on the panel's mount time also swallows a quick first click on a panel opened cold from the address; key it on the map press that opened the panel.
