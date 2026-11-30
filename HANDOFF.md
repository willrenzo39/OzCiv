# HANDOFF — 2026-12-01 — after session 4.2b (Opus) — the map canvas

## State now

- **Session 4.2b is built** on branch `p4/4.2b-map-canvas`, from `origin/main` at `0b3f4d2` (4.2a merged, PR #29), in one commit, **not pushed**, no pull request.
- New: `src/components/map/` (`HexMap.tsx`, `controller.ts`, `draw.ts`, `scene.ts`, `camera.ts`, with Vitest tests for `scene` and `camera`); `e2e/map.spec.ts`, `e2e/map-helpers.ts`, `e2e/png.ts` (a 60-line PNG reader on `node:zlib`, so no dependency); `tests/perf/` and `npm run perf`; `src/lib/tokens.test.ts`.
- Changed: `src/app/page.tsx` (the map, nothing else), `src/app/globals.css` (shared ruling 7's variables; placeholder palette and dark block gone), `e2e/home.spec.ts`, `package.json` (the `perf` script only). **No new dependency.** `src/lib/`, `public/data/`, `scripts/` and `data/frozen/` are untouched.
- **All seven acceptance rows hold.** The finish line exits 0, in order: `npm ci`, `format:check`, `lint`, `typecheck`, `npm test` (13 files, 166 tests), `build`, `test:e2e` (27 passed, 1 skipped: the pinch test is phone-only), `pytest` (602 passed), `npm run perf` (2 passed).
- `grep -rl zod out/` finds nothing: `zod` stays out of the client bundle now that the site imports `src/lib/`.
- The previous handoff is `docs/handoff-archive/2026-12-01-after-4.2a.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      |
| -------------------------------- | ------------------------------------------------------------------ |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched.

## How the renderer is built (what 4.2c builds on)

- **`HexMap.tsx`** (client component): fetches the nine files with `loadSiteData()`, then hands the root and the two canvases to `MapController`. On failure its place shows "The map's data could not be loaded."
- **`controller.ts`**: owns view, selection, hover, gestures, the rAF loop, the root's `data-*` and the URL, imperatively (no React render per frame). The base canvas is `(W + 2mx) × (H + 2my)` CSS px; during a gesture it is moved and scaled by a **CSS transform** on the element (`baseTransform` in `camera.ts`); at rest it sits at `translate(−mx, −my)`. 4.2c's names canvas should get the same size and the same transform in the same frame.
- **`scene.ts`**: built once per data and layer. Land fills are **grouped by their written colour** (`rgbCss(hexFill(…))`), so a redraw makes a few hundred fill calls, not 12,000; no pixel changes, since a fill is rounded when written either way. Cores are grouped by opacity to three decimals. Glyph lists already apply "no glyph above core 0.37" and "forest only without hills or mountains".
- **`draw.ts`**: `drawBase` and `drawOverlay`, both in map units through one canvas transform (line widths are px ÷ `s`). Order is DESIGN.md §3.2 up to the inset rings; the overlay holds selection then hover.

## Gate status — the seven acceptance rows

| #   | Row                      | Result | Evidence                                                                                                                                                                                          |
| --- | ------------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The map loads            | Pass   | `map.spec.ts`, both projects: `data-ready`, `data-layer` terrain, `data-s/cx/cy` equal `nationalView()` of the measured element to two decimals                                                    |
| 2   | Colours in place         | Pass   | Screenshot pixel at the middle (device pixels): 2469 rgb(205, 89, 51); sea at `30.50,155.88`; core over 11169 rgb(245, 237, 201); each within 3, both projects (phone at dpr 2.625)                 |
| 3   | Panning and its limit    | Pass   | 200 px left moves `data-cx` by 6.67 (mouse; touch through CDP on phone); 24 more drags leave the middle at (76.00, 173.21), the box's corner                                                      |
| 4   | Zooming and its limits   | Pass   | Wheel over an off-centre hex keeps it under the pointer; on phone a two-finger pinch keeps the hex under the midpoint; `s` stops at 90.00 and at the national `s`; tiers at 13.99/14/43.99/44/90 |
| 5   | Selecting                | Pass   | Click at 11169's centre → `data-selected` 11703, `r=11703`, `history.length` unchanged; sea click and `Esc` clear both; a drag selects nothing; `/?r=11703` cold = `regionView()` with 11703 selected |
| 6   | The view in the URL      | Pass   | After a drag settles `v` = `cx,cy,s` of the attributes; a drag rewrites the URL once (counted by wrapping `replaceState` in the test); reload gives the same three attributes                      |
| 7   | Frame time               | Pass   | `npm run perf`, table below: desktop p95 0.2 ms (target 16.7); slowed phone p95 0.3 ms, longest 23.6 ms (targets 22 and 50)                                                                       |

Also tested, outside the rows: a double click zooms 1.5× about its point; `+` then `-` `-` zoom about the middle (two quick presses compose to 1.5²); the CSS variables equal `tokens.ts` (Vitest).

## Frame time (`npm run perf`, last run of the finish line, headless Chromium on Renzo's Windows desktop)

| Run                                 | Gesture frames | p95    | Longest | Forced mid-gesture redraws | Redraw after settling        | Frame gap p95 (not gated) | Margin (each side) |
| ----------------------------------- | -------------- | ------ | ------- | -------------------------- | ---------------------------- | ------------------------- | ------------------ |
| 1,440 × 900, mouse and wheel      | 268            | 0.2 ms | 8.4 ms  | 3 (1.1, 5.5, 8.4 ms)       | 11.2, 6.5, 5.8 ms      | 50.0 ms                   | 720 × 450 px       |
| Pixel 7, processor ÷ 4, CDP touch | 283            | 0.3 ms | 23.6 ms | 5 (2.2, 5.4, 6.8, 8.7, 23.6 ms) | 19.9, 7.1, 5.3 ms | 49.9 ms                   | 206 × 420 px       |

- The redraw after settling is under 50 ms on the slowed run, so nothing goes to 6.1 from this ticket. In this run each has three settle redraws for four gestures because the last gesture (60 and back to 30) ended on a forced redraw, leaving nothing to redraw at settle; the run prints every base redraw in order.
- Across four runs the slowed phone's longest frame was 20.5, 20.8, 22.6 and 23.6 ms. In the two runs that printed the order, it was the forced redraw when the first drag at `s` = 14 passed the 206 px margin.

### Fable's check of the frame time (2026-12-01): row 7 passes by the ticket's measure, and that measure misses a stall

Ruling 8 times the map's frame callback. Fable measured the gap between animation frames instead, with input sent faster than frames, on the built site (same gestures, headless Chromium on Renzo's desktop). Every long gap lines up with a base redraw the map itself recorded; between redraws every run holds 16.7 ms.

- **Without a graphics card** (how `npm run perf` runs):
  - Desktop, 1,440 × 900: one skipped frame (33 ms) at each base redraw.
  - Desktop at double density: 67 to 83 ms after each gesture settles.
  - Pixel 7, processor ÷ 4: 50 to 150 ms at each redraw forced mid-gesture (callbacks of 2 to 22 ms), and 83 to 167 ms after settling.
- **With the desktop's graphics card** (headless Chromium with GPU flags, NVIDIA RTX 5060 Ti): no gap over 17 ms during any gesture on any of the three runs.
- **What it means.** The cost is the browser painting the base canvas after the callback returns. A graphics chip absorbs it; software painting does not. A real phone paints on its chip, so it should be nearer the second case, but that is unproven. Renzo's own phone on the built site is the check, and it is worth doing before 4.2c, not after 4.2e.
- Also checked by Fable: the finish line re-run exits 0; the centre pixel of 11,499 hexes at nine views matches Fable's own colours (worst difference 0.5 of a channel; the 565 hexes with a settlement core were skipped); the map by eye at five views.
- Hover width (judgment call 3): Fable wrote that line of DESIGN.md, and the builder's reading stands.

## Judgment calls Renzo may want to overrule

1. **Margin**: half the map element on each side, so the base is 2W × 2H and stops covering a pan at the same zoom-out (½ s) that ruling 2 forces a redraw anyway. On a real 2× screen at 1,440 × 900 that is a 5,760 × 3,600 backing store (about 83 MB); not measured on hardware.
2. **Seam overlap**: every fill's corners sit 0.5 CSS px further out than the true corner (`SEAM_PX` in `draw.ts`). Cores and glyphs have none.
3. **Hover width — still-needs-Fable if wrong.** DESIGN.md §3.4 says hover is `select` "at half the selection width". I read the selection's width as its outer (case) width: 0.08 × `s`, 2 to 4 px. The other reading (half the cream line, 1 to 2.1 px) is one constant in `drawOverlay`.
4. **`layer`, `hz` and `badge` in the URL are honoured** (fills through `hexFill`; core and glyphs on terrain only; `data-layer` follows), so URL state round-trips. No control changes them until 4.2d.
5. **`v` is left out** when it equals, to two decimals, the view the URL would give without it (the region view of `r`, else the national view). It is written on settle and on select or clear, so selecting without panning still writes `v` and a reload does not move the map.
6. **`perf=1` survives URL rewrites**, so reloading a perf page stays in perf mode.
7. **Double click** is detected from two clicks within 300 ms and 20 px (the same for touch); its first click also selects or clears.
8. **`+` and `-` animate over `zoom-step`**, as double click does; keys with Ctrl, Meta or Alt are ignored, so browser zoom keeps working.
9. **The wheel** zooms by e^(−0.002 × deltaY px); a trackpad pinch (Ctrl + wheel) by e^(−0.01 × deltaY).
10. **Settle stays 120 ms under reduced motion**: it decides when the base redraws and is not motion. Every animated duration is 0 there.
11. **A drag starts after 6 px and then catches up from the press point**, so a 200 px drag moves the map exactly 200 px.
12. **State borders are solid** (DESIGN.md §2.1); the mock dashes them. Borders use round caps and joins; salt-lake dashes are butt-ended.
13. **An inset hex's coastline** is drawn with the inset (after state borders), not in the coastline pass, because its fill would cover it.
14. **CSS variables**: §2.3's colours, `sea`, the two font stacks, radius, the two shadows and §2.7's durations, with Tailwind colour names (`bg-sea`, `text-panel`…). `html, body` do not scroll.

## Next session

- **4.2c** (Opus, effort medium, branch `p4/4.2c-names-markers` from `main`) once this branch is merged. Its ticket is in `docs/PHASES.md` §6; it adds `names=0` to 4.2b's row 2 pixel checks (`e2e/map.spec.ts`).

## Tier-tagged open items

- **Opus-ready:** 4.2c once this is merged; then 4.2d and 4.2e. Carried, pipeline: the Opus-ready list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - If Renzo's phone shows the stall at a base redraw: a ticket before 4.2c to cut that cost, and a new ruling 8 that gates the gap between frames, not the callback.
  - 6.1's readiness pass takes the gaps in "Not checked" below: the memory of the 2W × 2H base on a double-density screen, other browsers, a real touch screen and trackpad.
  - Carried from 4.2a's handoff: the ship-loop retro entries for 3.1f, 3.3e, 4.2a and now 4.2b; whether `fetch` retries a read timeout; a ticket for the empty Grid table in `DATA_AUDIT.md` ("not now"); the readiness passes of 5.1 and 5.2; the fidelity pass after 4.2e if asked; phases 5 and 6; DESIGN.md compare mode and search results; DESIGN.md §2.2's "0.35 at 50 people" prose (formula gives 0.355).
- **Renzo-only:**
  1. Review and merge `p4/4.2b-map-canvas`. Before 4.2c starts, open the built site on your own phone and drag and pinch it: does it catch when the map redraws?
  2. The judgment calls above, and 4.2a's (in its archived handoff).
  3. Carried: reading EarthCiv; Fable's calls in the 4.2 tickets; whether `DATA_AUDIT.md` is ready for the first build-in-public post; after 4.2e, the sixteen screenshots and a minute on your own phone; the 3.1f and 3.3e judgment calls; `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes; `ruff`.

## Not checked

- **What the frame time includes.** Ruling 8 times the frame callback. In Chromium that covers the JavaScript and the recording of canvas commands; rasterising them happens after the callback, off the measured span. A slow GPU or raster thread on a real phone would not show here. Renzo's minute on a real phone (4.2e) is the check for that.
- The runs are headless Chromium on this desktop; the slowdown is CDP's emulation, not a phone. No real touch screen, no trackpad pinch, no Safari or Firefox.
- The frame gap p95 (33 to 50 ms) looks like how fast the harness's input reaches headless Chromium rather than the map; the cause was not investigated (it is not gated).
- Resizing (ruling 7) and reduced motion have no automated check; hover was checked by eye on a screenshot only.
- The `review` and `renzo-security` skills' sub-agents were not run; the review was my own read of the diff against the ticket and for security (URL input goes only through 4.2a's `parseUrlState`; `replaceState` keeps the path; no `innerHTML`; no new dependency; no secrets).
- Next.js was read from `node_modules/next/dist/docs/`, not Context7.

## Gotchas found this session

- Assigning a canvas's `width` clears it even when the value is unchanged: `sizeCanvas` in `controller.ts` only assigns on change, or the first `ResizeObserver` callback would blank the base just drawn.
- Playwright's `webServer` runs in the config file's folder: `tests/perf/playwright.config.ts` sets `cwd: "../.."`.
- Prettier rewrites CSS values (`rgba(245,238,221,.28)` → `rgba(245, 238, 221, 0.28)`) and wraps long font stacks; `tokens.test.ts` compares with spacing and leading zeros taken out.
- A second zoom step started mid-animation must aim at the running step's target, or two quick `-` presses from `s` = 45 land near 29.6 instead of 20 (seen in the test before the fix).
