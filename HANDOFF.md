# HANDOFF — 2026-12-01 — after session 4.2c (Opus) — names and markers

## State now

- **Session 4.2c is built** on branch `p4/4.2c-names-markers`, from `origin/main` at `4b2c44d` (4.2b merged, PR #30), in one commit, **not pushed**, no pull request.
- New: `src/lib/names.ts` (who can be named, placing, names inside hexes, island names, inset labels, the colour of a name in a hex), `src/lib/markers.ts`, `src/lib/icons.ts` (the 32 paths of `design/icons.svg`), each with Vitest tests; `src/components/map/names.ts` (the names canvas); `e2e/names.spec.ts`.
- Changed: `controller.ts` and `HexMap.tsx` (a third canvas above the overlay, sized, moved and redrawn with the base; `names=0`), `e2e/map.spec.ts` (row 2's three pixel checks add `names=0`). **No new dependency.** `public/data/`, `scripts/`, `data/frozen/` and 4.2b's `draw.ts`, `scene.ts`, `camera.ts` are untouched.
- **All eight acceptance rows hold.** Finish line, in order, all exit 0: `npm ci`, `format:check`, `lint`, `typecheck`, `npm test` (16 files, 196 tests), `build`, `test:e2e` (35 passed, 1 skipped: the phone-only pinch test on desktop), `pytest` (602 passed), `npm run perf` (2 passed). `grep -rl zod out/` finds nothing.
- The previous handoff is `docs/handoff-archive/2026-12-01-after-4.2b.md`.

## Frozen artifacts

| File                             | Hash (sha256)                                                      |
| -------------------------------- | ------------------------------------------------------------------ |
| `data/frozen/grid.v1.json`       | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## How names are built (what 4.2d builds on)

- **`src/lib/names.ts`** is pure. `buildNameIndex(data)` once after loading; `placeNames(index, view, size, measure)` does DESIGN.md §3.5's placing in CSS px of the map element; `layoutNames(...)` adds names inside hexes, island names and inset labels over the whole names canvas (map element plus margin). Widths come from a `Measure` (6 px a character in tests).
- **`src/components/map/names.ts`** (`NamesLayer`) draws it. The canvas is the base's size, gets the base's transform in the same frame (`setBaseTransform` in the controller), and is redrawn only where the base is. Widths are measured once per string at 100 px and scaled.
- **`names=0`**: `NamesLayer` is not built and the canvas is `display: none`. It is read only in the controller's constructor and never written back (the URL is built from the parsed state). 4.2d's pixel rows 1 and 5 must add it.
- **4.2d's badge icon in a seat hex** replaces the name inside the hex there (4.2d, ruling 3): `layoutNames`'s `hexNames` loop is the place; `layoutNames` takes no layer today.

## Gate status — the eight acceptance rows

| #   | Row                | Result | Evidence                                                                                                                                                                                                                       |
| --- | ------------------ | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Who can be named   | Pass   | `names.test.ts`: 12 cities, 210 regions in them, 126 others, 4 inset; Geelong, Townsville, Toowoomba first; no city region gets a national banner; 234 named in the hex and 102 by banner at the city tier                    |
| 2   | The caps           | Pass   | 1,440 × 900: national view 9 city labels and 21 banners (105 dropped, cap not hit); `s` = 30 ≤ 90; every banner its tier's distance (16 / 4 px) from earlier boxes at three views; no two city labels overlap              |
| 3   | Sydney's label     | Pass   | "SYDNEY" with "×2.6", centred on x = 61.25, foot 0.7 × `s` + 4 px above the top row (y = 132.504, "132.50"), at a national and a state view; Darwin has no chip; none at `s` = 44                                          |
| 4   | Names inside hexes | Pass   | "Sydney" / "Inner" / "City" at 62; 11702 is null at 44 (five lines) and "Marrickville" / "- Sydenham -" / "Petersham" at 90                                                                                                   |
| 5   | Islands and insets | Pass   | 13 island names without Mainland or Tasmania; 12059 is "LORD HOWE I" alone at 5, plus "not in its true place" and "truly 560 km east of Port Macquarie" at 14                                                                 |
| 6   | Markers            | Pass   | `markers.test.ts`: 10700's 14 points draw `power-261`, `power-260`, `mine-1017` then "+11"; built wonder → `wonder_built`, reversed; nothing at `s` = 43.99                                                                     |
| 7   | The icons          | Pass   | `icons.test.ts` reads `design/icons.svg`: 32 symbols, one path each, equal to `ICONS`, no extras; `wonder`, `power`, `fifo` filled                                                                                             |
| 8   | On the page        | Pass   | `names.spec.ts`, both projects: at `/?v=63.00,136.83,62.0` the map's screenshot differs from `names=0`'s, `data-tier` city; names canvas is the last of three; mid-drag it has the base's transform and the same inked pixels |

## Frame time with names on (`npm run perf`, headless Chromium on Renzo's desktop, no graphics card)

Beside 4.2b's numbers (archived handoff: desktop p95 0.2 / longest 8.4 ms; phone p95 0.3 / longest 23.6 ms).

Last run of the finish line:

| Run                               | Gesture frames | p95    | Longest | Forced mid-gesture redraws | Redraw after settling   | Frame gap p95 (not gated) | Margin (each side) |
| --------------------------------- | -------------- | ------ | ------- | -------------------------- | ----------------------- | ------------------------- | ------------------ |
| 1,440 × 900, mouse and wheel      | 272            | 0.2 ms | 8.7 ms  | 3 (8.7, 1.6, 5.3 ms)       | 12.3, 8.1, 7.9 ms       | 50.1 ms                   | 720 × 450 px       |
| Pixel 7, processor ÷ 4, CDP touch | 250            | 0.3 ms | 25.6 ms | 3 (25.6, 9.6, 6.7 ms)      | 21.4, 8.4, 5.1, 5.9 ms  | 50.0 ms                   | 206 × 420 px       |

Targets hold: desktop p95 ≤ 16.7 ms; slowed phone p95 ≤ 22 ms and no frame over 50 ms. Across this run and the three before it (same build) the slowed phone's longest frame was 24.4, 25.2, 23.4 and 25.6 ms. The redraw after settling stays under 50 ms on the slowed run, so nothing goes to 6.1 from this ticket.

**A base redraw's callback, names on against `names=0`** (three runs each; names on with this commit's code; `names=0` by a local, uncommitted edit of the perf script's start URL, on the build before load-time measuring was added, whose `names=0` path is the same code):

| Redraw                                    | Names on (ms)      | `names=0` (ms)     |
| ----------------------------------------- | ------------------ | ------------------ |
| Slowed phone, first forced (s ≈ 14)       | 24.4, 25.2, 23.4   | 20.2, 23.1, 20.8   |
| Slowed phone, first settle                | 22.9, 22.5, 22.4   | 19.8, 20.5, 21.1   |
| Desktop, first settle (idle)              | 11.7, 11.8, 11.9   | 13.8, 11.3, 11.2   |
| Desktop, first forced                     | 8.7, 7.7, 7.4      | 8.4, 7.0, 7.6      |

- Names cost about 2 to 4 ms of callback per base redraw on the slowed phone and nothing measurable on the desktop.
- **Before the fix** the first perf runs with names on gave the slowed phone a longest frame of 40.0, 40.3 and 51.4 ms (the last over the 50 ms limit). Timing inside the redraw showed the first drawing of the inset labels and island names cost 9 to 12 ms more than later drawings. `NamesLayer` now measures every fixed-size string once at load (`fixedTexts` in `names.ts`), and the cost went away. Names inside hexes scale with `s` and are not pre-measured; they appear only at the city tier.
- **Fable's frame-gap finding still stands:** the names canvas is a third large canvas the browser repaints after each base redraw, outside the callback.

### Fable's check with names on (2026-12-01): gaps between animation frames, input faster than frames

Same method and gestures as for 4.2b (archived handoff). Every long gap lines up with a base redraw the map recorded; between redraws every run holds 16.7 ms.

- **Without a graphics card** (how `npm run perf` runs):
  - Desktop, 1,440 × 900: one skipped frame (33 ms) at each base redraw, as in 4.2b.
  - Desktop at double density: 67 to 100 ms after each gesture settles (4.2b: 67 to 83).
  - Pixel 7, processor ÷ 4: 50 to 167 ms at each redraw forced mid-gesture (4.2b: 50 to 150); 100 to 167 ms after settling (4.2b: 83 to 167).
- **With the desktop's graphics card** (NVIDIA RTX 5060 Ti): no gap over 17 ms on the two desktop runs; one skipped frame (33 ms) on the slowed Pixel 7 run, at the first forced redraw.
- So names add about one frame to each stall where the browser paints in software, and almost nothing with a graphics card. Renzo's own phone is still the check.
- Also checked by Fable: the finish line re-run exits 0; with `names=0` the centre pixel of 11,499 hexes still matches Fable's colours (worst difference 0.5 of a channel); the map by eye at seven views. Name placing was not computed a second way.

## Judgment calls Renzo may want to overrule

1. **Ticket over DESIGN.md on breaking names**: ruling 4 breaks only at spaces; DESIGN.md §3.5 also breaks after an en dash. No region name has an en dash, so nothing differs today.
2. **A name's box** is the plate plus 3 px each side, its foot extended to the pointer's tip (6 px under the plate), not the mock's 8.
3. **Which city labels are tried**: one whose box reaches the map element, or whose top row's middle is inside it. A label moved inside is moved on both axes (DESIGN.md says "moved inside"; the mock moves it across only).
4. **Banners off the map element** are not tried and not counted as dropped. Names inside hexes, markers, island names and inset labels are laid out over the whole names canvas (margin included), so they are there when a pan shows the margin; banners and city labels only inside the map element, so a pan shows none in the margin until the redraw.
5. **Island names** are centred on the middle of the box round the landmass's hex centres.
6. **The colour of a name over a settlement core** (core opacity above 0.37) is the text colour on the core drawn over the fill (`lights` mixed in at the core's opacity), not on `lights` alone. Both readings give `ink` for the cases tested.
7. **Fonts on canvas**: the font stack alone narrows the face (Bahnschrift on Windows); no `fontStretch` is set, as in the mock. Letter-spacing is the canvas's `letterSpacing` in em.
8. **Pre-measuring at load** (above): about 600 `measureText` calls in `NamesLayer`'s constructor, before the first draw. Not timed on its own.
9. **Plates are snapped to whole pixels** when drawn (text and chip move with them); placing uses the unrounded boxes.
10. **Inset-label oblique lines** are 11 px (DESIGN.md gives 10.5 to 11; the mock uses 11); island names 10.5 px.
11. **Marker icons** are stroked at 1.8 on the 24-unit grid scaled to 0.7 × `d` (about 0.8 px at `d` = 15).

## Next session

- **4.2d** (Opus, effort medium, branch `p4/4.2d-layers-legend` from `main`) once this branch is merged. Its ticket is in `docs/PHASES.md` §6; its pixel rows 1 and 5 add `names=0`.

## Tier-tagged open items

- **Opus-ready:** 4.2d once this is merged; then 4.2e. Carried, pipeline: the Opus-ready list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - Carried from 4.2b's check: if Renzo's phone stutters at a base redraw, a ticket to cut that cost and a ruling 8 that gates the gap between frames. The names canvas adds paint cost there; measure it with the same frame-gap method.
  - For the fidelity pass after 4.2e, seen by Fable on the built site at 1,440 × 900; each is DESIGN.md's rule at work, not a build fault:
    - Newcastle, Wollongong and Sunshine Coast have no city label at the national view, each dropped for overlapping a bigger city's; Newcastle is still dropped at `s` = 30, under Sydney's label.
    - Norfolk Island's inset label runs into Lord Howe Island's ring at the national view and at `s` = 30.
    - A name inside a hex that also carries a terrain glyph is hard to read (Uriarra - Namadgi at `s` = 62).
  - 6.1's readiness pass: the memory of two 2W × 2H canvases (base and names) on a double-density screen, other browsers, a real touch screen and trackpad.
  - Carried from 4.2b's handoff: retro entries for 3.1f, 3.3e, 4.2a, 4.2b and now 4.2c; whether `fetch` retries a read timeout; the empty Grid table in `DATA_AUDIT.md`; readiness of 5.1 and 5.2; the fidelity pass after 4.2e; phases 5 and 6; DESIGN.md compare mode and search results; DESIGN.md §2.2's "0.35 at 50 people"; DESIGN.md §3.5's en dash against ruling 4 (call 1).
- **Renzo-only:**
  1. Review and merge `p4/4.2c-names-markers`.
  2. **Still open from 4.2b:** open the built site on your own phone and drag and pinch it. Does it catch when the map redraws? With names on there is now a third canvas to repaint.
  3. The judgment calls above, and 4.2a's and 4.2b's (archived handoffs).
  4. Carried: reading EarthCiv; Fable's calls in the 4.2 tickets; `DATA_AUDIT.md` for the first build-in-public post; after 4.2e the sixteen screenshots and a minute on your phone; 3.1f and 3.3e judgment calls; `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes; `ruff`.

## Not checked

- The paint cost of the names canvas on a real phone (Fable's frame-gap runs above are headless Chromium on the desktop).
- Names by eye only at six views on desktop (national, a state view of NSW and Victoria, Sydney at 62 with 11703 selected, Bass Strait at 16), not against `design/mock.html` side by side; phone screenshots taken but not inspected.
- Real-font widths: Vitest uses 6 px a character; the site's widths come from Bahnschrift in headless Chromium on Windows. On a Mac or phone the fallback faces change widths, and so which banners are placed.
- Safari's and Firefox's canvas `letterSpacing` (Safari added it late); without it text would set without letter-spacing.
- The cost of `NamesLayer`'s load-time measuring on a slow device.
- The `review` and `renzo-security` sub-agents were not run; the review was my own read of the diff (no `innerHTML`; text comes from site files and is drawn with `fillText`; `names` is the only new URL parameter and is compared to "0"; no dependency; no secrets).
- Next.js was read from `node_modules/next/dist/docs/` (Server and Client Components); the change stays inside the existing client component.

## Gotchas found this session

- The first drawing of a string on a canvas costs far more than later ones on a slowed CPU (font resolution and text shaping). Measuring the string at its size beforehand warms the same cache that `fillText` uses.
- A site-file number written to two decimals in a ticket ("y = 132.50") is rounded: test against the computed value (132.504) and check its two-decimal form separately.
