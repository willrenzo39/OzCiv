# HANDOFF — 2026-12-01 — after session 4.2e (Opus) — the end of Phase 4's build

## State now

- **Phase 4's five renderer tickets are built.** 4.2a to 4.2d are merged (`main` at `a88d50e`). **4.2e is built** on branch `p4/4.2e-layouts`, from `origin/main` at `a88d50e`, one commit, **not pushed**, no pull request.
- **The Phase 4 → 5 gate** (PHASES §6): 4.2e merged, and Renzo's two checks below. Frame times, first-load size and the sixteen pictures are recorded here.
- What 4.2e added, in `src/components/map/`: `layout.ts` (the three layouts by window width, 900 and 1,280 px, and the bands each reserves: desktop 0/0, compact 48/52, phone 96/52), `TopBar.tsx` (wordmark only), `LayerChips.tsx`, `Pill.tsx`, `ZoomButtons.tsx`. Changed: `HexMap.tsx` (a CSS grid that switches at `min-[900px]` and `min-[1280px]`; the map's column is now `<main>`), `controller.ts` (the viewport's bands come from `bandsFor(window.innerWidth)`; `zoomButton(factor)`), `LayerRail.tsx` (its radio keys moved into `useLayerRadio`, shared with the chips; a `className` prop), `Legend.tsx` (`id` and `className` props only; it says the same), `legendModel.ts` (`pillStrip`), `src/app/page.tsx` (`<main>` became a `<div>`).
- New scripts: `npm run size` (`tests/size.mjs`) and `npm run shots` (`tests/shots/`). New tests: `e2e/layouts.spec.ts`, `src/components/map/layout.test.ts`, `pillStrip` cases in `legendModel.test.ts`.
- **No new dependency.** `src/lib/`, `draw.ts`, `public/data/`, `scripts/` and `data/frozen/` are untouched.
- `docs/PHASES.md`: 4.2e's ruling 8 and acceptance row 4 amended (Fable, 2026-12-01: all four perf runs, eight in all); 4.2e's readiness row. The previous handoff is `docs/handoff-archive/2026-12-01-after-4.2d.md`.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Finish line (last run, on this commit's code, in order)

| Command | Result |
| --- | --- |
| `npm ci` | exit 0 |
| `npm run format:check` | exit 0 |
| `npm run lint` | exit 0 |
| `npm run typecheck` | exit 0 |
| `npm test` | exit 0: 18 files, 221 tests |
| `npm run build` | exit 0 |
| `npm run test:e2e` | exit 0: 65 passed, 27 skipped (4.2d's 14 rail tests on the phone; tests that set the window's size, desktop only; touch-only tests on the desktop) |
| `uv run --project scripts pytest scripts/tests` | exit 0: 602 passed |
| `npm run perf` | exit 0: 8 passed |
| `npm run size` | exit 0: 196.7 KB (limit 200 KB) |
| `npm run shots` | exit 0: 16 pictures in `reports/renderer/` |

## Gate status — the four acceptance rows

| # | Row | Result | Evidence |
| --- | --- | --- | --- |
| 1 | The smoke test | Pass | `layouts.spec.ts`, desktop and phone: national view of the layout's map area on load; an 80 px drag moves `cx` by 80 ÷ `s`; wheel (desktop) or pinch (phone) more than doubles `s`; the land hex at the map area's middle is under the map element (`elementFromPoint`) and a click selects its region; Gold chosen in the rail (desktop) or chips (phone) sets `data-layer`, the selection kept |
| 2 | The layouts | Pass | At 1,280 × 800 and × 500: rail, legend, zoom, no chips or pill; at 1,279 and 900 (× 800 and × 1,400): chips, pill, zoom, no rail or legend; at 899 (× 800, × 1,400): chips and pill, no zoom; map element at y 52 (0 on a phone), x 172 on the desktop; `data-s/cx/cy` equal `nationalView` with ruling 4's bands written out in the test |
| 3 | The pill and the chips | Pass | 1,024 × 768: the Gold chip sets `data-layer` and `aria-checked`; the strip has 10 steps; tapping it opens the legend with "$1,682", its foot above the pill's top; `Esc` closes it and leaves a selection alone (the next `Esc` clears it); a second tap closes it |
| 4 | Numbers | Pass | The eight perf runs and the size below; the sixteen pictures committed |

Also tested: the strip is 6 colours on Terrain and 19 on Badges; the zoom buttons change `s` by 1.5 keeping the hex at the map area's middle; the canvas is one `img` with ruling 5's name; on a phone the chips scroll sideways under a finger and the row's gaps are the map's; the card closes when the window crosses into the desktop layout.

## Frame time (`npm run perf`, headless Chromium on Renzo's desktop, no graphics card, names on)

| Run | Gesture frames | p95 | Longest | Forced mid-gesture redraws | Redraw after settling | Frame gap p95 (not gated) | Margin |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1,440 × 900, mouse and wheel, terrain | 277 | 0.2 ms | 5.3 ms | 3 (longest 5.3 ms) | 6.4, 4.1, 4.1 ms | 50.0 ms | 634 × 424 px |
| 1,440 × 900, mouse and wheel, `layer=gold` | 270 | 0.2 ms | 3.8 ms | 3 (longest 3.8 ms) | 6.0, 2.9, 2.6 ms | 50.0 ms | 634 × 424 px |
| 1,440 × 900, mouse and wheel, `layer=population` | 275 | 0.2 ms | 3.7 ms | 3 (longest 3.7 ms) | 6.7, 2.9, 2.7 ms | 50.0 ms | 634 × 424 px |
| 1,440 × 900, mouse and wheel, `layer=badges` | 273 | 0.2 ms | 4.3 ms | 3 (longest 4.3 ms) | 7.1, 3.6, 3.2 ms | 50.0 ms | 634 × 424 px |
| Pixel 7, processor ÷ 4, touch, terrain | 256 | 0.3 ms | 20.3 ms | 4 (longest 20.3 ms) | 16.6, 8.1, 6.7, 7.3 ms | 50.0 ms | 206 × 420 px |
| Pixel 7, processor ÷ 4, touch, `layer=gold` | 253 | 0.3 ms | 19.4 ms | 3 (longest 19.4 ms) | 17.7, 9.1, 8.9, 7.7 ms | 50.0 ms | 206 × 420 px |
| Pixel 7, processor ÷ 4, touch, `layer=population` | 256 | 0.3 ms | 21.8 ms | 5 (longest 21.8 ms) | 16.9, 5.9, 6.7 ms | 50.0 ms | 206 × 420 px |
| Pixel 7, processor ÷ 4, touch, `layer=badges` | 257 | 0.3 ms | 21.3 ms | 4 (longest 21.3 ms) | 16.4, 6.6, 6.6, 6.5 ms | 50.0 ms | 206 × 420 px |

4.2b's targets hold on all eight: desktop p95 ≤ 16.7 ms; slowed phone p95 ≤ 22 ms and no frame over 50 ms. These are the first phone runs on the full-width map (412 × 839; 4.2d's was 240 wide): the longest frame rose from 16 to 19 ms to 19 to 22 ms, still under 50. Three runs of the whole perf suite this session agree within about 2 ms.

## First load (`npm run size`)

Seven script files in `out/index.html`, gzip level 9: **196.7 KB**, limit 200 KB. That counts the `nomodule` polyfills (39.5 KB), which a modern browser does not load; without them 157.2 KB. Inline scripts (1.8 KB) are shown, not counted.

## Fable's check (2026-12-01), on the built site, separate from the build session

- **Finish line** re-run on `3256815`: all eleven commands exit 0 (221 unit tests; 65 browser tests passed, 27 skipped; 602 pipeline tests; 8 perf runs; 196.7 KB; 16 pictures). Re-running `npm run shots` reproduced the committed pictures byte for byte.
- **Layouts**, at ten window sizes: rail and legend from 1,280 px; chips, pill and zoom buttons from 900 to 1,279; chips and pill below 900. Every one opens with the map point (4.00, 106.09) at the middle of its map area. The page never scrolls.
- **Colours:** at 1,440 × 900 (all thirteen pictures), 1,024 × 768 and 390 × 844 (five each), the centre pixel of about 12,000 hexes not under a control matches Fable's own colours, worst difference 0.5 of a channel; the same when the layer is chosen in the rail or the chips.
- **Controls:** zoom buttons 34 × 34 px, `s` × 1.5, the map point at the map area's middle held; the pill's strip has 10, 6 or 19 colours and opens the card above it, Esc closes it; on a touch phone a tap selects a region and a chip changes layer and keeps the selection.
- **Gaps between animation frames** (input faster than frames): on the full-width slowed phone without a graphics card, 83 to 167 ms at a base redraw, as in 4.2c; with the desktop's graphics card none over 17 ms on any of the four layers. The redraw callbacks are at most 21 ms. Renzo's own phone is still the check.
- **Seen:** at 360 × 640 the pill is 60 px tall and the open card's foot is 10 px under the pill's top (the build's third still-needs-Fable item). Not seen: the 4.9 s first-frame hold.

## Judgment calls Renzo may want to overrule

1. **The phone pill** sits 8 px from the foot, 10 px from each side; its open card 58 px from the foot, 10 px from each side (the mock's offsets with no sheet). Compact: card 62 px from the foot, 14 px from the left, 318 px wide, as in the mock.
2. **The strip** is 60 px wide whatever the count (10, 6 or 19 equal columns), so the note keeps its room. The strip is the button ("Legend", `aria-expanded`); the note's line is plain text.
3. **Esc** with the card open closes only the card (caught before the map's own Esc, which clears the selection). On the desktop Esc is left to the map.
4. **The wordmark** is the hexagon and "OzCiv" (shown in capitals), as an `h1`; the mock's tagline is left out ("the wordmark alone"). On a phone the word is kept for screen readers only.
5. **Landmarks**: the top bar is the banner, the rail a navigation, the map's column `<main>` (`page.tsx`'s `<main>` became a `<div>` so the banner is top-level).
6. **The chips** take the rail's radio keys (arrows, Home, End, roving `tabindex`) and `aria-keyshortcuts`; this is the radio-group pattern, not the map's arrow keys (5.1). The chip row ignores the pointer and only the chips take it, so its gaps are the map's.
7. **Only the base canvas** has `role="img"` and the name; the overlay and names canvases are `aria-hidden`.
8. **The size gate counts the `nomodule` script** (every `<script>` tag, as ruling 8 reads), and gates at 200,000 bytes.
9. **Pictures** are at one device pixel per CSS pixel, desktop Chromium, after `data-ready` and 500 ms.
10. **Rows 2 and 3 run on the desktop project only**: they set the window's size, and the phone project would add only touch.
11. **The card closes** when the window crosses into the desktop layout, so it does not reopen by itself on the way back.

## Earlier tests changed for the layouts

- `e2e/home.spec.ts`: rewritten for both projects (desktop: map at x 172, y 52 under a 52 px bar; phone: map fills the screen under a 48 px bar, chips and pill shown); its `data-ready` wait is 15 s.
- `e2e/map-helpers.ts`: `viewport()` fills `bands` from `bandsFor(window width)`; `openMap` waits 15 s for `data-ready` (below).
- `e2e/map.spec.ts` and `tests/perf/frame-time.spec.ts`: comments only (the 240 px phone map is gone; the perf drag is now centred on the phone too, with no change to its code).
- `e2e/layers.spec.ts` unchanged: its phone skip still holds, since the rail is desktop only.

## Next session

- Renzo's two checks, then merge. Then Phase 5's readiness pass (Fable): 5.1 and 5.2 have not been checked yet, and the size has about 3 KB of room if the `nomodule` script counts.

## Tier-tagged open items

- **Opus-ready:** none from 4.2e. Carried, pipeline: the Opus-ready list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - **Ruled by Fable, 2026-12-01 (Renzo may overrule):** the 200 KB first-load gate (PLAN §13.4, "JavaScript for first load") counts what a current browser downloads, so not the `nomodule` polyfills: 157.2 KB today, 196.7 KB with them. `tests/size.mjs` still gates the larger figure; 5.1's readiness pass changes it to gate the smaller and print both.
  - **Ruled by Fable, 2026-12-01:** the `+` and `−` keys follow the buttons and zoom about the middle of the map area. Goes into 5.1's ticket, which adds the other keys.
  - **New:** on a narrow phone the pill's note can wrap to three lines and grow past the 52 px band, and the open card (58 px from the foot) would then overlap it. At 390 and 412 px it is two lines. The strip's tap target is the pill's height (about 40 px) by 60 px.
  - **New, flaky test environment:** with eight Playwright workers, headless Chromium sometimes holds a page's first animation frame for about 4.9 s, on a bare page too (`setContent("<p>")`). It failed `data-ready`'s 5 s wait about once in four full runs; `openMap` now waits 15 s.
  - **For the fidelity pass** (carried): Black Summer's, Cyclones' and Declared disasters' headings repeat their period; the "none" swatch is the desert colour; a number key pressed in the rail leaves focus on a row that is no longer checked; Newcastle, Wollongong and Sunshine Coast dropped at the national view; Norfolk Island's label runs into Lord Howe's ring; a name in a hex with a terrain glyph is hard to read; in the compact Gold picture the inset hexes have no names.
  - **For Fable's check** (carried from 4.2d): these are the first phone perf runs on the full-width map; the gaps between frames are still not gated (50 ms p95 here as before).
  - 6.1's readiness pass (carried): memory of two 2W × 2H canvases at double density, other browsers, a real touch screen and trackpad.
  - Carried: retro entries for 3.1f, 3.3e, 4.2a to 4.2e; whether `fetch` retries a read timeout; the empty Grid table in `DATA_AUDIT.md`; readiness of 5.1 and 5.2; phases 5 and 6; DESIGN.md compare mode and search results; DESIGN.md §2.2's "0.35 at 50 people"; DESIGN.md §3.5's en dash against 4.2c's ruling 4. PHASES' readiness rows for 4.2b to 4.2d still say "not pushed" though they are merged.
- **Renzo-only:**
  1. **Lay the sixteen pictures in `reports/renderer/` beside `design/mock.html`** at `#view=national`, `#view=sydney` and `#view=insets`. If the map reads wrong, book a short Fable fidelity session before Phase 5.
  2. **Pan and pinch the branch build on your own phone for a minute** (PLAN §13.4; open since 4.2b). Does it catch when the map redraws?
  3. Review and merge `p4/4.2e-layouts` (push and PR when you say).
  4. The judgment calls above, and 4.2a's to 4.2d's (archived handoffs).
  5. Carried: reading EarthCiv; Fable's calls in the 4.2 tickets; `DATA_AUDIT.md` for the first build-in-public post; 3.1f and 3.3e judgment calls; `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes; `ruff`.

## Review before hand-off (task 3)

`review` ran as three sub-agents (quality, security, spec) on the diff, plus my own read against each ruling. Security: no findings (no new dependency, no `innerHTML`, no new URL parameter, `size.mjs` refuses paths outside `out/` and other hosts). Fixed from the review: Esc's "only the card" is now tested; the card closes on crossing to the desktop; the `elementFromPoint` checks could pass vacuously; `size.mjs`'s `src=` could match `data-src=`; the banner sat inside `<main>`. Left, as listed above: the pill's height on narrow phones and its tap target; the keys' zoom point. The spec auditor noted the HANDOFF was not yet written at review time (it is now).

## Not checked

- Looked at by eye: four of the sixteen pictures (1,440 national, 1,024 Gold, 390 national and Sydney); not side by side with the mock.
- The 4.2e e2e spec was written before the components but its first run was after them (the unit test for `layout.ts` did run red first).
- Screen readers: roles and names through Playwright's accessibility queries only. Reduced motion for the zoom buttons not exercised.
- Next.js read from `node_modules/next/dist/docs/` (Server and Client Components); the change stays in the existing client component.

## Gotchas found this session

- A `<header>` inside `<main>` is not a banner landmark, and an explicit `role="banner"` there is still nested; move the header out of `<main>`.
- `getByRole` skips `display: none` elements, so a hidden radio group and a shown one with the same name do not clash; tests use test ids where both exist.
- Playwright TypeScript specs here are loaded as CommonJS: `import.meta.url` fails; use `__dirname`.
