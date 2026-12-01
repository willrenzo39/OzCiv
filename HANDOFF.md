# HANDOFF — 2026-12-01 — after session 4.2f (Opus) — closing the legend card by touch, and the chip row

## State now

- **Phase 4's renderer tickets 4.2a to 4.2e are merged** (`main` at `eea2234`; 4.2e is PR #33). **4.2f is built** on branch `p4/4.2f-legend-close`, from `main` at `eea2234`: Fable's ticket `ecb179c`, the first build `5740e9f`, Fable's amendment after checking it `4be3ee3`, the second build `6e33934`, Fable's check `0d82bbb`, the chip row added to the ticket `daeddb8`, then the third build commit. **Not pushed**, no pull request.
- **The Phase 4 → 5 gate** (PHASES §6): 4.2f merged, and Renzo's two checks below. Frame times, first-load size and the sixteen pictures are recorded here.
- What 4.2f changed, in `src/components/map/`: `controller.ts` (`MapListener.tap(): boolean`, asked first in `onClick`; on `true` it clears `lastTap` and returns), `HexMap.tsx` (answers `tap` from a ref of the card's state and closes the card; every close with the focus inside the card hands it to the strip, ruling 5; the open card is a flex column below 1,280 px), `Legend.tsx` (`onClose`; the 36 × 36 px "Close legend" button with an inline 12 px cross, hidden from 1,280 px; below 1,280 px the heading comes first on every layer, 24 px short of the button, with an 11 px bottom margin so the rest starts below it), `Pill.tsx` (`stripRef`), `LayerChips.tsx` (rulings 7 to 9: the row's mask and the two arrow buttons beside it, the active chip kept in view, the chips' gaps taking the pointer; the row's side padding moved in from `HexMap.tsx`). `HexMap.tsx` also closes the card on any crossing of 1,280 px (judgment call 8). New: `e2e/legend-close.spec.ts`, `e2e/chips.spec.ts`. The four 390 × 844 pictures in `reports/renderer/` are re-taken: the chip row's right end changed (judgment call 9).
- **No new dependency.** `docs/DESIGN.md`, `src/lib/`, `draw.ts`, `public/data/`, `scripts/`, `data/frozen/` and every earlier test are untouched.
- The previous handoff (4.2e's gate rows, its eleven judgment calls, its earlier-test changes) is `docs/handoff-archive/2026-12-01-after-4.2e.md`.

## Fable's check of `5740e9f` (2026-12-01)

The finish line re-ran green and the closing behaviour passed 62 checks on a touch phone at 440 × 763, the compact layout and the desktop. One fault, from the ticket's own ruling: with `min-w-0` the Hazards buttons became equal thirds and "Declared disasters" ran out of its button and under the cross (84 px against 105 at 1,024). The ticket was amended (rulings 2, 5, 6; rows 5 and 7) and rebuilt.

## Fable's check of `6e33934` (2026-12-01)

- The finish line re-ran green: 221 unit tests, 77 e2e passed and 39 skipped, 602 pytest, 8 perf runs (desktop p95 0.2 ms, longest 5.3 ms; slowed phone p95 0.3 ms, longest 21.1 ms), 197.0 KB, sixteen pictures unchanged.
- Fable's own script, 93 checks, 92 pass: the closing behaviour on a touch phone at 440 × 763 in two fonts, the compact layout and the desktop (62); the focus rule and the Hazards order (12 of 13); nothing under the close button at six sizes from 320 to 1,024 px, in three fonts, on thirteen legend states (18). Looked at the open card on Hazards at 1,024 px and on Terrain at 390 px.
- **The one that fails, ruled as a known gap:** on a touch screen, a tap on the map with the focus inside the card closes the card and selects nothing, but the focus ends on the page, not the strip. The browser's own `mousedown` follows the tap and moves it. Ruling 5 holds for a keyboard and a mouse (row 7). Nothing shows to a touch user; it goes to the fidelity pass.

## Fable's check of `c6141dc`, the chip row (2026-12-01)

- The finish line re-ran green: 221 unit tests, 81 e2e passed and 43 skipped, 602 pytest, 8 perf runs (desktop p95 0.2 ms, longest 5.2 ms; slowed phone p95 0.3 to 0.4 ms, longest 21.6 ms), 198.0 KB, and `npm run shots` reproduced the committed pictures.
- Fable's own script on the chip row, at 440, 412, 390, 360 and 320 px wide in two fonts: the arrows' size and place, no chip painting from 4 px before a disc to the edge (two screenshots compared), a tap on each arrow, every layer opened by address and by number key with its chip whole and in view, a drag from a gap, a drag from an arrow. All hold; one chip sits 0.3 px into the fade at 320 px in the wide font. The legend-card checks were re-run on this build: 92 of 93, as before.
- **Ruled:** the four re-taken 390 × 844 pictures stand (ruling 4 and row 6 amended); a drag that starts on an arrow scrolls the row; the card closes on any crossing of 1,280 px; a tap in a 6 px gap may be handed to the nearer chip by the browser, and that is fine.
- **Not checked:** Safari. The mask (`-webkit-mask-image`) and the gap taps wait for Renzo's phone.

## Renzo's phone check of 2026-12-01 (Chrome on an iPhone, 440 px wide), so far

- At 440 px the fifth chip ended at the screen's edge, so the row read as five chips: rulings 7 to 9 of 4.2f.
- The page loads, the chips change layer, drag and pinch work.
- The pill's legend card could be closed only by tapping its 60 px strip again. A copy of the built page that posted each tap's target back to the PC showed the strip toggling the card every time and three taps on the map leaving it open: a gap in 4.2e's ruling 2 (strip and `Esc` only), not a code fault. 4.2f fixes it.
- **Still open:** whether the map catches while moving (PLAN §13.4; open since 4.2b).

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
| `npm run test:e2e` | exit 0: 81 passed, 43 skipped (4.2f adds 16; each runs on one project only) |
| `uv run --project scripts pytest scripts/tests` | exit 0: 602 passed |
| `npm run perf` | exit 0: 8 passed |
| `npm run size` | exit 0: 198.0 KB (limit 200 KB; 196.7 KB before 4.2f, 197.0 KB before the chip row) |
| `npm run shots` | exit 0: 16 pictures; the twelve desktop and compact pictures unchanged; the four 390 × 844 ones differ only in x 322 to 390, y 56 to 90 (the chip row's right end, now faded under the arrow) and are committed |

## 4.2f's ten acceptance rows (`e2e/legend-close.spec.ts`, `e2e/chips.spec.ts`)

| # | Row | Result | Test |
| --- | --- | --- | --- |
| 1 | A click closes the card and nothing else | Pass | "acceptance row 1: a click on the map closes the card and does nothing else" (desktop), plus "ruling 1: a click before the card opened does not pair with the click after it closes" |
| 2 | A touch tap does the same | Pass | "acceptance row 2: a touch tap on the map closes the card and selects nothing" (phone) |
| 3 | Moving the map leaves the card open | Pass | "acceptance row 3: a drag and the wheel leave the card open" (desktop); "… a one-finger drag and a pinch leave the card open" (phone) |
| 4 | The close button | Pass | "acceptance row 4: the close button at 1024 × 768" and "at 390 × 844"; "acceptance row 4: no close button on the desktop" |
| 5 | Nothing sits under the close button (amended) | Pass | "acceptance row 5: nothing sits under the close button at" 1024 × 768, 390 × 844, 360 × 740: twelve cases each (nine layers, the three Hazards choices, Badges with a badge chosen). No other button and no line of any text node meets the button; every child of the card but the heading starts at or below its foot; the Hazards row is the content box's width, and at 1,024 each Hazards button is within 1 px of the 1,280 × 768 one. Soft assertions, so every case reports |
| 6 | Nothing else changes | Pass, but see the pictures | Every earlier test unedited and passing (the 4.2e chip-scroll test included). The four phone pictures changed in the chip row only, which ruling 7 changes; ruling 4 and this row were written before the chip row (judgment call 9) |
| 7 | The focus goes to the strip (new) | Pass | "acceptance row 7: the focus goes to the strip when the card closes with the focus inside it" (desktop, 1,024 × 768): `Esc` and a map click from a Hazards button; `Esc` from a chip leaves the chip focused |
| 8 | The fades and the arrows (new) | Pass | "acceptance row 8: the fades and the arrows" (phone); "acceptance row 8: no arrows and no mask when all nine chips fit" (desktop, 1,024 × 768) |
| 9 | The active chip is in view (new) | Pass | "acceptance row 9: the active chip is in view" (phone): `?layer=badges` on load, the keys `9` and `1`, a tap on the chip the right fade cuts |
| 10 | A swipe from a gap scrolls the row (new) | Pass | "acceptance row 10: a swipe from a gap scrolls the row" (phone) |

Run red before the code: rows 1, 2, 4 and 5 failed for the expected reason (row 1: the closing click selected 70201). Row 3 passed red: the code before 4.2f already left the card open on drag and pinch, so it guards against the new tap path. The extra ruling-1 test was added after review; with `this.lastTap = null` removed it fails (`s` 4.23 → 6.34). After the amendment, row 5 failed red on the first build for the stated reasons (on Hazards "Declared disasters" under the cross, the row 8 px narrower per button than the desktop's; on Terrain and Badges the second row starting above the button's foot), and row 7 left the focus on the hidden Hazards button. Rows 4, 5 and 7 compare boxes with boxes in the same browser (ruling 6); none asserts a label's width in pixels. Rows 8 to 10 failed red on the phone (no arrows; Badges off the screen; a drag from the gap left `scrollLeft` at 0); row 8's desktop half passed red, since there were no arrows to hide.

## Frame time (`npm run perf`, headless Chromium on Renzo's desktop, no graphics card, names on)

| Run | Gesture frames | p95 | Longest | Forced mid-gesture redraws | Redraw after settling | Frame gap p95 (not gated) |
| --- | --- | --- | --- | --- | --- | --- |
| 1,440 × 900, mouse and wheel, terrain | 262 | 0.2 ms | 5.4 ms | 3 (longest 5.4 ms) | 6.5, 4.5, 4.5 ms | 50.0 ms |
| 1,440 × 900, `layer=gold` | 277 | 0.2 ms | 3.8 ms | 1 (longest 3.8 ms) | 5.8, 3.2, 3.7, 2.7 ms | 50.0 ms |
| 1,440 × 900, `layer=population` | 272 | 0.2 ms | 3.5 ms | 3 (longest 3.5 ms) | 7.0, 2.8, 3.3 ms | 50.0 ms |
| 1,440 × 900, `layer=badges` | 270 | 0.2 ms | 3.9 ms | 3 (longest 3.9 ms) | 7.2, 3.0, 3.1 ms | 50.0 ms |
| Pixel 7, processor ÷ 4, touch, terrain | 256 | 0.3 ms | 19.9 ms | 4 (longest 19.9 ms) | 16.5, 7.3, 5.9, 5.8 ms | 50.0 ms |
| Pixel 7, ÷ 4, `layer=gold` | 255 | 0.3 ms | 20.0 ms | 3 (longest 20.0 ms) | 17.0, 8.0, 7.3, 7.8 ms | 50.0 ms |
| Pixel 7, ÷ 4, `layer=population` | 257 | 0.3 ms | 19.0 ms | 3 (longest 19.0 ms) | 16.3, 6.3, 6.6, 6.8 ms | 50.0 ms |
| Pixel 7, ÷ 4, `layer=badges` | 260 | 0.3 ms | 19.8 ms | 3 (longest 19.8 ms) | 16.9, 6.2, 6.1, 6.0 ms | 50.0 ms |

4.2b's targets hold on all eight (desktop p95 ≤ 16.7 ms; slowed phone p95 ≤ 22 ms, no frame over 50 ms); within about 2 ms of 4.2e's runs and of this session's first run.

## First load (`npm run size`)

Seven script files, gzip level 9: **198.0 KB**, limit 200 KB (+1.3 KB for 4.2f, 1.0 of it the chip row). Counts the `nomodule` polyfills (39.5 KB); without them 158.5 KB.

## Judgment calls Renzo may want to overrule (4.2f)

1. **The open card is a flex column below 1,280 px**, and the heading takes `order-first`, so the Hazards buttons follow it without being rendered twice; the DOM and keyboard order are as before (close button, Hazards buttons, badge rows). The desktop card stays a block, so the 1,280 px pictures are unchanged.
2. **The heading stops 24 px short** (`pr-6`), the button's left edge exactly, on every layer in those layouts.
3. **The focus on a map tap** is judged by where it was when the pointer went down: pressing the map moves the focus to the page before the tap is known.
4. **The close button is first in the card's tab order**, before the Hazards or badge buttons.
5. **A tap on the map only closes the card on the compact and phone layouts** because the card can only be open there (crossing to the desktop closes it); `tap` does not check the width again.
6. **A sideways drag that starts on an arrow scrolls the row** with the finger; a tap still steps by 80%. 4.2e's chip-scroll test starts its drag 40 px from the row's right edge, inside the arrow's 36 px box (7 to 43 px from the edge), and the arrow is a sibling of the row, so without this that test (ruling 9: unedited) fails.
7. **A tap in the 6 px gap between two chips** selects no region, but Chromium's touch adjustment may hand it to the nearer chip, which then becomes the layer. That is the browser's, not ours; row 10 checks only `data-selected`.
8. **The card closes on any crossing of 1,280 px**, not only into the desktop: 4.2e's test of crossing there and back failed 2 runs in 12 on `6e33934`, because both change events can arrive after the second crossing, when `matches` reads false. After the change: 16 of 16.
9. **The four 390 × 844 pictures are re-taken and committed.** Ruling 4 and row 6 say the pictures stay unchanged, but ruling 7 puts a fade and an arrow on the phone's chip row, which those pictures show. Only that strip differs. If Fable prefers the old pictures kept, they go back.
10. **The arrows' offsets** are worked out from ruling 7: box `-top-[3px]`, 7 px from the edge on a phone (11 px compact), so the disc sits 10 px (14 px) in, level with the chips; the mask is clear from the edge to padding + 34 px and full from padding + 58 px.

## Next session

- Renzo's checks below, then merge 4.2f. Then Phase 5's readiness pass (Fable): 5.1 and 5.2 have not been checked yet, and the size has about 2 KB of room if the `nomodule` script counts.

## Tier-tagged open items

- **Opus-ready:** none from 4.2f. Carried, pipeline: the Opus-ready list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - **Ruled by Fable, 2026-12-01 (Renzo may overrule):** the 200 KB first-load gate (PLAN §13.4, "JavaScript for first load") counts what a current browser downloads, so not the `nomodule` polyfills: 157.5 KB today, 197.0 KB with them. `tests/size.mjs` still gates the larger figure; 5.1's readiness pass changes it to gate the smaller and print both.
  - **Ruled by Fable, 2026-12-01:** the `+` and `−` keys follow the buttons and zoom about the middle of the map area. Goes into 5.1's ticket, which adds the other keys.
  - On a narrow phone the pill's note can wrap to three lines and grow past the 52 px band, and the open card (58 px from the foot) would then overlap it. At 390 and 412 px it is two lines. The strip's tap target is the pill's height (about 40 px) by 60 px. At 360 × 640 the open card's foot is 10 px under the pill's top.
  - **Flaky test environment:** with eight Playwright workers, headless Chromium sometimes holds a page's first animation frame for about 4.9 s, on a bare page too. `openMap` waits 15 s; 4.2f's row 5 tests (twelve to fifteen page loads each) allow 300 s.
  - **For the fidelity pass** (new, from Fable's check of 4.2f): after a touch tap on the map closes the card with the focus inside it, the focus is on the page, not the strip (move it on the `click` that follows the tap).
  - **For the fidelity pass** (carried): Black Summer's, Cyclones' and Declared disasters' headings repeat their period; the "none" swatch is the desert colour; a number key pressed in the rail leaves focus on a row that is no longer checked; Newcastle, Wollongong and Sunshine Coast dropped at the national view; Norfolk Island's label runs into Lord Howe's ring; a name in a hex with a terrain glyph is hard to read; in the compact Gold picture the inset hexes have no names.
  - **For Fable's check** (carried from 4.2d): the gaps between frames are still not gated (50 ms p95 here as before).
  - 6.1's readiness pass (carried): memory of two 2W × 2H canvases at double density, other browsers, a real touch screen and trackpad.
  - Carried: retro entries for 3.1f, 3.3e, 4.2a to 4.2f; whether `fetch` retries a read timeout; the empty Grid table in `DATA_AUDIT.md`; readiness of 5.1 and 5.2; phases 5 and 6; DESIGN.md compare mode and search results; DESIGN.md §2.2's "0.35 at 50 people"; DESIGN.md §3.5's en dash against 4.2c's ruling 4.
- **Renzo-only:**
  1. **On your own phone, open the card and close it three ways:** a tap on the map, the close button, the strip. Then drag and pinch with the card open. Then the chips: you can see there are more than five, the arrow and a swipe both reach Badges, and the chosen chip stays in view (4.2f's check).
  2. **Pan and pinch the build on your phone for a minute** (PLAN §13.4; open since 4.2b): does it catch when the map redraws? The rest of the 2026-12-01 check passed (above).
  3. **Lay the sixteen pictures in `reports/renderer/` beside `design/mock.html`** at `#view=national`, `#view=sydney` and `#view=insets`. If the map reads wrong, book a short Fable fidelity session before Phase 5.
  4. Review and merge `p4/4.2f-legend-close` (push and PR when you say).
  5. The judgment calls above, 4.2e's eleven (`docs/handoff-archive/2026-12-01-after-4.2e.md`), and 4.2a's to 4.2d's (archived handoffs).
  6. Carried: reading EarthCiv; Fable's calls in the 4.2 tickets; `DATA_AUDIT.md` for the first build-in-public post; 3.1f and 3.3e judgment calls; `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes; `ruff`.

## Review before hand-off (task 2)

`review` ran as three sub-agents (quality, security, spec) on the diff. Security: no findings (no dependency, no `innerHTML`, no new URL parameter, no network call). Fixed from the review: row 1 did not guard `lastTap = null` (the closing click was the first after load), so a test with a click before the card opened was added and checked by mutation; row 5's page loads per test got a long timeout; a redundant project check in row 2 removed. Left then, ruled since by Fable (ruling 5) and built: the focus on `Esc` or a map tap. Judged not to need a change: row 5 reads the card's only `h3` (each layer has one); on Hazards the first row is the buttons, which the button check covers.

## Not checked

- Renzo's real phone (Renzo-only 1 and 2). Touch is Chromium's emulated touch in the Pixel 7 project; Safari's `-webkit-mask-image` and its touch adjustment in the chip gaps are untested.
- Looked at by eye: the open card at 1,024 × 768 on Hazards (Declared disasters) and Badges, and at 360 × 740 on Hazards; the chip row at 412 px at the start and after one arrow tap (one-off screenshots, not committed). The rest by the rows.
- `review` and the security pass were not re-run as sub-agents for the chip row; by hand: no dependency, no `innerHTML`, no URL parameter, no network call.
- Row 9 failed once in about 250 loaded runs of the two new specs, before it waited for the right arrow to show after a reload; not seen since. The cause is my reading, not caught.
- Screen readers: role and name through Playwright's queries only.
- Next.js read from `node_modules/next/dist/docs/` (Server and Client Components); the change stays inside the existing client component tree.

## Gotchas found this session

- Chromium's touch adjustment moves a tap that lands in a small gap onto the nearest button; a gap that takes the pointer does not keep taps off the chips.
- `matchMedia` change events can both arrive after a quick crossing there and back; a handler that reads `matches` sees only the final state.
- A list's top margin collapses into the heading's bottom margin above it (`mt-1` under `mb-[7px]` moved nothing); use padding.
- `useEffect` syncing a ref from state is enough for a listener made once: React flushes the effects of a click's render before the next input event. Writing the ref in the handler as well stops a second tap in the same frame closing twice.
