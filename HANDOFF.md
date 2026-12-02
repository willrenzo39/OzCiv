# HANDOFF — 2026-12-03 — 5.1f built and checked by Fable; waiting for Renzo's phone check

## State now

- **5.1f is built** on `p5/5.1f-map-makes-room` (Fable's ticket commit `7455fca`, then the build commit). Not pushed, no pull request: that waits for Fable's check and then Renzo's phone check (shared ruling 6). `main` is still `9bc685c` (5.2a merged).
- What changed:
  - `src/components/map/controller.ts`:
    - **The slide (rulings 1 to 3).** `applyBands(slide)` adds half of a change in the right band to `slideBy` (px), instead of cutting the view to the new limits. `keepInView()` now makes one move: the view slid by `slideBy`, inside the limits; or, if the anchor hex would still be hidden, shared ruling 4's centring (`centredIfHidden`). The animation is the `to` pan over `sheet`, which now also eases `s` when the limits raise it.
    - `stopPan()` keeps the part of a slide not yet made (`slidePx × (1 − k)`), so closing the panel or choosing another tile mid-slide still ends where it should. `visitorTookMap()` and the wheel drop it.
    - `select(…, keep)` slides only when `keep`, so `flyTo` does not slide (it also zeroes `slideBy`).
    - **The double click (ruling 5).** The first click records the map point under it (`lastTapAt`). The second click ends the slide and zooms by 1.5 with `zoomBringing`, which brings that point under the pointer.
    - **A resize (ruling 4).** `onResize` uses `viewAfterResize` from the last bands and window width (`this.bands` and `this.windowWidth`). A slide under way stops, and what is left of it is made after the resize. A fly and a plain ruling 4 pan are left as before.
    - When the last pointer lifts, a check that was waiting on the press runs (from the review).
  - `src/lib/view.ts`: `viewAfterResize(view, before, after, regionBox)`, pure.
  - `src/components/map/camera.ts`: `zoomBringing(vp, view, at, px, py, factor, k)`, pure, next to `zoomAbout`.
- Tests:
  - `e2e/map-room.spec.ts`: rows 1 to 10, plus two `review: …` tests.
  - `src/lib/view-resize.test.ts`: 6 tests. `src/components/map/camera-bring.test.ts`: 3 tests.
- The previous hand-off is `docs/handoff-archive/2026-12-03-after-5.2a.md`.

## Session 5.1f: the acceptance rows

These are in `e2e/map-room.spec.ts`, each named `acceptance row N: …`; row 7 runs on the phone project, the rest on the desktop project. **Red run, before any code:** rows 1, 2, 9 and 10 failed on the unchanged build. Rows 3 to 8 passed there, because each guards behaviour that must not change: nothing moves, one move, the second click's hex, the visitor's wheel, the sheet, and the zoomed-out turn. The unit files failed on the missing functions.

| # | Check | Result |
| --- | --- | --- |
| 1 | `/?v=16.00,76.21,30.00`, left-half tile: `s` unchanged; middle of the map area within 0.02; tile 202 / 202 / 172 px left at 1,440, 1,024 and 888 × 378 | Pass |
| 2 | Esc, the Close button and a click on open sea each give back the exact `data-cx` and `data-cy` from before the click | Pass |
| 3 | A second tile near the middle while the panel is open: the view text is unchanged | Pass |
| 4 | Tile in the rightmost 150 px: it ends at the middle of the map area within 1 px, `s` unchanged, and `cx` only ever moves one way (a MutationObserver records it) | Pass |
| 5 | Double click at 40% / 40%, with 0 ms and with 150 ms between the clicks: `s` × 1.5 and the same hex under the pointer | Pass |
| 6 | The wheel 60 ms after the click: 800 ms later the map point under the pointer is unchanged within 0.02 | Pass |
| 7 | Phone, a tap at the middle of the half sheet's map area: `data-cx` and `data-cy` unchanged | Pass |
| 8 | 440 × 763 ↔ 888 × 378 on `/` and on `?r=11703`: never a `v`; at the national `s`, one more `−` after the turn changes nothing | Pass |
| 9 | The turn both ways keeps the middle of the map area within 0.02 and `s`; and the same from 1,440 to 1,100 × 900 with the panel open | Pass |
| 10 | Reduced motion: `data-cx` final 50 ms after the click, and different from before the click. The rest is the finish line below | Pass |

**Finish line** on the final code, in the order given: `npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`. Every step exited 0.
- **Unit tests: 344** (335 before).
- **E2e: 215 passed, 159 skipped** (rows meant for the other project).
- **First load: 174.6 KB** (174.0 before; 214.1 KB with the `nomodule` polyfills).

**Frame time** (`npm run perf`, twelve runs, this PC, headless Chromium, no graphics card). The slide uses the existing pan animation, so no new run was added (ruling 8).

| Run | p95 | Longest frame | Target |
| --- | --- | --- | --- |
| Desktop gestures ×5 | 0.2 ms | 3.5 to 5.5 ms | p95 ≤ 16.7 ms |
| Phone ÷4 gestures ×5 | 0.3 to 0.5 ms | 18.4 to 20.4 ms | p95 ≤ 22 ms, none over 50 ms |
| Desktop fly to 11703 (38 frames) | 4.8 ms, 0.2 ms without redraws | 6.5 ms | p95 ≤ 16.7 ms |
| Phone ÷4 fly to 11703 (18 frames) | 1.4 ms without redraws | 30.9 ms (the bands' redraw) | none over 50 ms |

**Pictures:** none changed. `npm run shots` passed 37 tests, and `git status` shows nothing under `reports/`.

## Earlier tests changed (ruling 11)

1. `e2e/panel.spec.ts`, "acceptance row 4: the tile stays in view". I took the second option: the expectation becomes the slide's. The tile is the same; it now ends 202 px left of where it was clicked (within 1 px), left of the panel's edge, at the same `s`. I tried the first option first (a tile in the rightmost 150 px). It put the test's own second pick, "a click well inside the map area", on the legend card, so I dropped it.
2. `e2e/legend-close.spec.ts`, "ruling 1: a click before the card opened does not pair with the click after it closes". I dropped one expectation: that the fourth click selects the first click's region. The first click opens the panel, so the map is sliding, and the fourth click, at the same screen point inside 300 ms, lands on whatever the slide has brought there (a neighbour in one full run). The test's purpose, that the clicks do not pair, is still asserted by `s` unchanged. I removed the two bindings that became unused (`map` and `code`).

## Judgment calls, for Fable

1. **A slide stopped part-way is carried on**, not dropped: choosing another tile, picking, a zoom step or a resize mid-slide makes the rest of the slide with the next move. Without this, choosing another tile 100 ms after the first leaves the map half slid, and closing the panel later slides back the full 202 px from there. Only the visitor taking the map (drag, pinch, wheel) and a double click drop it (rulings 3 and 5). The spec reviewer counted this as drift from "shared ruling 4 alone" in ruling 3's first bullet.
2. `+` and `−` during a slide: the zoom runs, then the rest of the slide follows once the map settles. That is two moves in sequence (the keys are not "taking the map" in ruling 3).
3. `zoomBringing` sits in `camera.ts` beside `zoomAbout`, not in `view.ts`. The ticket says "for instance".
4. While a slide waits for a gesture to end, the view is not cut to the new limits. The slide's target is clamped when it is made.

## Reviews of the diff

I ran `review` as three parallel reads: quality, security (`renzo-security`, OWASP) and spec.
- **Security:** nothing found. No new input, nothing on `window`, no dependency, no DOM writes but `dataset` numbers.
- **Fixed, each with a `review: …` test in `e2e/map-room.spec.ts` that ran red first:**
  - A resize during a search result's fly stopped the fly part-way (`s` 49.71 where 62.00 was due). My first `onResize` stopped every animation. Now only a slide stops.
  - Esc pressed while the mouse was held on the map left the slide back waiting until some later gesture. Now it runs when the press ends.
- **Also changed:** `keepInView` split (`centredIfHidden`), because it was over the 50-line limit.
- **Left:**
  - A zoom step running during a resize overwrites the resize's view on its next frame (as before 5.1f).
  - Rows 7 and 9 work out the half sheet's band from the sheet's tokens (`0.52 × h + 52`).
  - Row 6 reads "the point under the pointer when the wheel turned" two frames after the wheel. The wheel stops the slide in the same event, so nothing moves in between.

## Fable's check of 5.1f, `510cc67` (2026-12-03)

Done in the planning session, with its own script written from the ticket before the build handed off; not the build's tests.

- **The finish line re-ran green** on the commit, in the ticket's order, every step exit 0: 344 unit tests; e2e 215 passed, 159 skipped; first load 174.6 KB (214.1 KB with the `nomodule` polyfills); twelve perf runs, the phone fly's longest frame 31.4 ms; `shots` left every picture byte-identical.
- **The slide** at 1,440 × 900, 1,024 × 768 and 888 × 378: the tile ends 202, 202 and 172 px left, `s` unchanged, the place at the middle of the map area unchanged within 0.02; `cx` moves one way only, over 217 to 234 ms; Esc, the Close button and a click on open sea each slide back to the start; another tile with the panel open moves nothing.
- **With shared ruling 4, against Fable's own working:** 31 tiles across the map's width and height at 1,440 × 900 and 888 × 378, each ending where the slide puts it (16) or centred because it would still be hidden (15), within 1 px, never going back on itself.
- **A double click** at four gaps from 0 to 220 ms, at two places and two sizes, and a double tap by emulated touch: `s` × 1.5 with the tile double-clicked under the pointer. With the panel already open it zooms about the point, as before.
- **The wheel or a drag during the slide** ends it; nothing more moves once the visitor lets go.
- **Unchanged, as the ticket says:** the upright phone's sheet moves nothing; a cold open at four sizes and a search result leave no `v` in the address; an arrow key with the panel open moves nothing when the new region is in view.
- **A resize:** 440 × 763 to 888 × 378 and back, twice: the national view stays the national view (its `s` by Fable's own working of the fit), a region's own view stays its view, zoomed all the way out with a tile selected stays all the way out, and anywhere else the place at the middle of the map area and `s` are kept. The same for a desktop window dragged across 1,280 and 900 px, with and without the panel. A window resized 80 ms into the slide ends with the place where it should be.
- **Reduced motion:** the slide and the slide back are cuts.
- **Out of scope, confirmed:** nothing under `data/`, `public/data/`, `scripts/`, `reports/` or the package files changed; the frozen hashes are as below.
- **Ruled** (ticket ruling 12): the build's question on ruling 3 and its judgment calls 1 to 4, all as built; the two earlier tests it changed are allowed.
- **Faults found:** none in the build. Four of Fable's own checks failed first and were Fable's (the national fit grows the box by a cell each side; a tile under where the panel opens, whose second click lands on the panel; a largest `s` of 90, not 96; a selected region far off screen, which shared ruling 4 rightly centred).

## Not checked

- Any real touch device or other browser. Everything ran in Chromium. Ruling 10's two checks are Renzo's (below).
- A slide interrupted by a phone turn, beyond reading the code: there is no row for it.

## Tier-tagged open items

- **Still-needs-Fable:**
  - Nothing for 5.1f: Fable checked the build (above) and ruled its question and calls as built (ticket ruling 12). After the merge, a re-check of ticket 5.2b against 5.1f as merged.
  - Three things in the ticket that Renzo did not ask for and may overrule: the double click zooming about its first tile (ruling 5); the upright phone's sheet left as it is; and a turn keeping the zoom, except for the national view and a region's own view (ruling 4).
  - Carried from 5.2a: the drawer's type and spacing, and no focus ring on a focused entry, for 5.3; the drawer's code failing to load, for Phase 6. Carried from 5.1e and 5.1d: see the archived hand-off's list (calls for 5.3, Phase 6's readiness list, Chromium's lost tap, `roundHalfUp`, the frame gap not gated, the flaky first frame, ship-loop retro entries).
- **Opus-ready:** 5.2b, after 5.1f is merged and Fable has re-checked ticket 5.2b against it.
- **Renzo-only:**
  1. 5.1f's phone check before its pull request (below). This build adds no new sentences.
  2. Carried: the frozen sentence that overstates (Tumut – Tumbarumba's "100%"); the Roboto Condensed files, before 5.2c; the Acknowledgement of Country, before 5.2b's pull request; the retro entries marked `proposed`; the judgment calls of 4.2a to 4.2g; EarthCiv; `DATA_AUDIT.md` for the first post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Renzo-only check before the pull request (5.1f)

1. On your phone held sideways, tap a tile and watch the map move left as the panel opens. Close the panel with its cross and watch the map move back. Double-tap a tile to zoom.
2. Upright, look at the whole country, then turn the phone.
3. Select a region, zoom in somewhere, and turn the phone both ways.

Say whether the place you were looking at stays in the middle, and whether the slide looks smooth.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched. Nothing under `data/`, `public/data/`, `scripts/` or the package files changed.

## Next session

Renzo's phone check of 5.1f (Fable's check is done), then the pull request on his word. After the merge, a re-check of ticket 5.2b, then **5.2b** (Opus).

## Gotchas found this session

- `window.innerWidth` has already changed by the time the ResizeObserver fires. A resize rule that needs the old window width (the national view's margin, the region view's cap under 900 px) must keep it from the last measure.
- A test that clicks a point, then clicks the same point again soon after, now hits whatever the slide brought there whenever the first click opened the panel.

## How Renzo opens this build on his phone

1. On the PC, in the repository, run `npm run build`, then `node e2e/serve-out.mjs 4173`. The server listens on every interface; Windows may ask to allow Node through the firewall.
2. On the phone, on the same home network, open the PC's address with `:4173`. It was `http://192.168.0.56:4173` on 2026-12-02; `ipconfig` shows the PC's IPv4 address.
3. Stop the server with Ctrl+C when done.
