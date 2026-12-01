# HANDOFF — 2026-12-01 — after session 4.2g (Opus) — the chip row scrolls under a finger on an iPhone

## State now

- **Phase 4's renderer tickets 4.2a to 4.2f are merged** (`main` at `5bee3e1`; 4.2f is PR #34). **4.2g is built** on branch `p4/4.2g-chip-swipe`, from `main` at `5bee3e1`: Fable's ticket `c677914`, then one build commit. **Not pushed**, no pull request.
- **The Phase 4 → 5 gate** (PHASES §6): 4.2a to 4.2g merged, frame times and first-load size recorded (below), the sixteen pictures committed, Renzo's two checks done. Left: merge 4.2g, and Renzo's finger swipe on the chips.
- What 4.2g changed: `src/components/map/LayerChips.tsx`. While the row can scroll (`edges.left || edges.right`, the state behind the fades and arrows), the scrolling row (`data-testid="chips"`) is `pointer-events: auto`; when all nine chips fit it stays `none`, so only the chips and the gaps between them take the pointer. The fade, the arrows, the arrow's drag and the active-chip scrolling are unchanged. Tests: three new ones in `e2e/chips.spec.ts`; one assertion moved in `e2e/layouts.spec.ts` (ruling 4).
- **No new dependency.** `docs/DESIGN.md`, `src/lib/`, `public/data/`, `scripts/`, `data/frozen/` and every other earlier test are untouched.
- The previous handoff (4.2f's ten rows, its ten judgment calls, Fable's three checks in full) is `docs/handoff-archive/2026-12-01-after-4.2f.md`.

## Renzo's phone checks of 2026-12-01 (Chrome on an iPhone, 440 px wide)

- **First check (merged 4.2e):** the page loads, chips change layer, drag and pinch work; the row read as five chips, and the legend card closed only from its strip. 4.2f fixed both.
- **Second check (merged 4.2f):** the legend card closes all three ways (a tap on the map, the close button, the strip). The arrows scroll the chips; **a finger does not**. A copy of the page with four versions of the row showed why: only the version where the scrolling row itself takes the pointer scrolled (table in 4.2g's ticket, `docs/PHASES.md`). An iPhone will not finger-scroll a container with `pointer-events: none`; Chromium will. 4.2g fixes it.
- He reported that the map works when dragged and pinched on Terrain, Population and Badges, with no catching reported (PLAN §13.4, open since 4.2b).
- **Third check (the 4.2g build, before its pull request):** the chips swipe under a finger.
- **Not decided:** whether the pictures are laid beside the mock before Phase 5 or at the fidelity pass after it. Fable recommended after; Renzo has not said.

## Fable's checks of 4.2f, in short (detail in the archive)

- `5740e9f`: the Hazards buttons became equal thirds and "Declared disasters" ran under the cross; the ticket was amended and rebuilt.
- `6e33934`: 92 of 93 checks. Known gap, ruled for the fidelity pass: after a touch tap on the map closes the card with the focus inside it, the focus ends on the page, not the strip.
- The chip row (`c6141dc`): the finish line and Fable's own row checks at five widths held. Ruled: the four re-taken 390 × 844 pictures stand; a drag from an arrow scrolls the row; the card closes on any crossing of 1,280 px; a tap in a 6 px gap may go to the nearer chip. Safari waited for Renzo's phone, which found the swipe fault.

## Fable's check of 4.2g, `8a9b6ba` (2026-12-01)

- The finish line re-ran green: 221 unit tests, 84 e2e passed and 46 skipped, 602 pytest, 8 perf runs (desktop p95 0.2 ms, longest 5.8 ms; slowed phone p95 0.3 ms, longest 21.7 ms), 198.1 KB, sixteen pictures unchanged.
- Fable's own script, 46 of 51: at five phone widths the row scrolls and takes the pointer, and a drag from a chip, a gap or the row's foot scrolls it and not the map; at 1,024, 900 and 870 px the row fits, does not take the pointer, and a drag beside the last chip pans the map; the setting follows the window. The chip-row checks of 4.2f re-ran with the same result.
- **The five that fail are one thing, not from 4.2g:** a drag that starts 1 to 4 px under the row does nothing. Chromium hands a touch that close to the row; from 6 px the map pans. The build session found the same before and after its change, so its row 3 starts 12 px under the row, and that stands. Not known on an iPhone; for the fidelity pass.
- **Not checked by any script:** the fault itself. Chromium scrolls the row either way. Renzo's finger on his phone is the check, before the pull request.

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
| `npm run format:check` | exit 0 (the first run flagged `e2e/chips.spec.ts`; `prettier --write` reflowed whitespace only, then re-run) |
| `npm run lint` | exit 0 |
| `npm run typecheck` | exit 0 |
| `npm test` | exit 0: 18 files, 221 tests |
| `npm run build` | exit 0 |
| `npm run test:e2e` | exit 0: 84 passed, 46 skipped (4.2g adds 3; each runs on one project only) |
| `uv run --project scripts pytest scripts/tests` | exit 0: 602 passed |
| `npm run perf` | exit 0: 8 passed |
| `npm run size` | exit 0: 198.1 KB (limit 200 KB; 198.0 KB before 4.2g); 158.5 KB without the `nomodule` polyfills |
| `npm run shots` | exit 0: 16 pictures; `git status` shows no change under `reports/renderer/` |

## 4.2g's four acceptance rows

| # | Row | Result | Test |
| --- | --- | --- | --- |
| 1 | The scrolling row takes the pointer | Pass | "4.2g acceptance row 1: the scrolling row takes the pointer" (phone) |
| 2 | A row that fits does not | Pass | "4.2g acceptance row 2: a row that fits does not take the pointer" (desktop, 1,024 × 768, then 700 × 700 and back) |
| 3 | Swipes go where they should | Pass, see judgment call 1 | "4.2g acceptance row 3: swipes go where they should" (phone) |
| 4 | Nothing else changes | Pass | Every earlier test unedited and passing but ruling 4's one assertion (its old point, checked on the new build, is the row's: `elementFromPoint` gives `chips`); pictures unchanged |

Run red before the code: row 1 failed (`none`), row 2 failed at 700 × 700 (`none`, expected `auto`), row 3's chip and gap drags passed (Chromium scrolls either way, ruling 5) and its map drag failed, see judgment call 1.

## Frame time (`npm run perf`, headless Chromium on Renzo's desktop, no graphics card, names on)

| Run | Gesture frames | p95 | Longest | Forced mid-gesture redraws | Redraw after settling | Frame gap p95 (not gated) |
| --- | --- | --- | --- | --- | --- | --- |
| 1,440 × 900, mouse and wheel, terrain | 272 | 0.2 ms | 6.0 ms | 3 (longest 6.0 ms) | 6.0, 5.3, 4.0 ms | 50.0 ms |
| 1,440 × 900, `layer=gold` | 265 | 0.2 ms | 3.7 ms | 3 (longest 3.7 ms) | 6.1, 3.0, 3.2 ms | 50.0 ms |
| 1,440 × 900, `layer=population` | 267 | 0.2 ms | 4.8 ms | 3 (longest 4.8 ms) | 7.3, 3.3, 3.0 ms | 50.0 ms |
| 1,440 × 900, `layer=badges` | 265 | 0.2 ms | 4.1 ms | 3 (longest 4.1 ms) | 7.2, 3.5, 3.0 ms | 50.0 ms |
| Pixel 7, processor ÷ 4, touch, terrain | 255 | 0.3 ms | 17.9 ms | 3 (longest 17.9 ms) | 16.1, 7.6, 6.3, 5.7 ms | 50.0 ms |
| Pixel 7, ÷ 4, `layer=gold` | 255 | 0.3 ms | 17.7 ms | 3 (longest 17.7 ms) | 16.0, 8.2, 8.1, 7.5 ms | 50.0 ms |
| Pixel 7, ÷ 4, `layer=population` | 254 | 0.3 ms | 20.8 ms | 3 (longest 20.8 ms) | 15.9, 6.0, 5.4, 6.5 ms | 50.0 ms |
| Pixel 7, ÷ 4, `layer=badges` | 262 | 0.3 ms | 22.1 ms | 5 (longest 22.1 ms) | 17.3, 7.0, 6.4 ms | 50.0 ms |

4.2b's targets hold on all eight (desktop p95 ≤ 16.7 ms; slowed phone p95 ≤ 22 ms, no frame over 50 ms); within about 2 ms of 4.2f's runs.

## Judgment calls Renzo or Fable may want to overrule (4.2g)

1. **Row 3's map drag starts 12 px below the row's box, not 2 px.** In Chromium's emulated touch a `touchstart` up to 4 px below the row's box (8 px below the chips) is moved onto the chips' group by touch adjustment: `pointerdown` goes to the group, then `pointercancel`, and neither the map nor the row moves. Measured at 2, 3, 4 px (moved) and 5, 6, 7, 12 px (the map's), on the code before 4.2g and after it: the same. So the ticket's 2 px fails for a reason that is not 4.2g's; 12 px keeps the row's intent (the map just under the row still pans) clear of it. Ruling 4's `elementFromPoint` check in `layouts.spec.ts` is not a touch, so it stays at 2 px as written. Whether a real iPhone does the same adjustment is unknown.
2. **Row 2 runs on the desktop project only**, as 4.2f's "no arrows and no mask" row does, because it sets the window's size itself.

## Next session

- Renzo: the finger swipe on the phone (Renzo-only 1), then merge 4.2g. Then Phase 5's readiness pass (Fable): 5.1 and 5.2 have not been checked yet, and the size has about 2 KB of room if the `nomodule` script counts.

## Tier-tagged open items

- **Opus-ready:** none from 4.2g. Carried, pipeline: the Opus-ready list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - **New from 4.2g:** judgment call 1 (row 3's start point). Also from `review`: while the row scrolls its whole box takes the wheel as well as touches, on the compact layout too when the chips do not fit (from 700 px wide); ruling 3 says the box is the row's, and no test checks the wheel there.
  - **Ruled by Fable, 2026-12-01 (Renzo may overrule):** the 200 KB first-load gate (PLAN §13.4, "JavaScript for first load") counts what a current browser downloads, so not the `nomodule` polyfills: 158.5 KB today, 198.1 KB with them. `tests/size.mjs` still gates the larger figure; 5.1's readiness pass changes it to gate the smaller and print both.
  - **Ruled by Fable, 2026-12-01:** the `+` and `−` keys follow the buttons and zoom about the middle of the map area. Goes into 5.1's ticket, which adds the other keys.
  - Whether the pictures go beside the mock before Phase 5 or at the fidelity pass (Fable: after; Renzo has not said).
  - On a narrow phone the pill's note can wrap to three lines and grow past the 52 px band, and the open card (58 px from the foot) would then overlap it. At 390 and 412 px it is two lines. The strip's tap target is the pill's height (about 40 px) by 60 px. At 360 × 640 the open card's foot is 10 px under the pill's top.
  - **Flaky test environment:** with eight Playwright workers, headless Chromium sometimes holds a page's first animation frame for about 4.9 s, on a bare page too. `openMap` waits 15 s; 4.2f's row 5 tests allow 300 s.
  - **For the fidelity pass** (from Fable's check of 4.2f): after a touch tap on the map closes the card with the focus inside it, the focus is on the page, not the strip (move it on the `click` that follows the tap).
  - **For the fidelity pass** (carried): Black Summer's, Cyclones' and Declared disasters' headings repeat their period; the "none" swatch is the desert colour; a number key pressed in the rail leaves focus on a row that is no longer checked; Newcastle, Wollongong and Sunshine Coast dropped at the national view; Norfolk Island's label runs into Lord Howe's ring; a name in a hex with a terrain glyph is hard to read; in the compact Gold picture the inset hexes have no names.
  - **For Fable's check** (carried from 4.2d): the gaps between frames are still not gated (50 ms p95 here as before).
  - 6.1's readiness pass (carried): memory of two 2W × 2H canvases at double density, other browsers, a real touch screen and trackpad.
  - Carried: retro entries for 3.1f, 3.3e, 4.2a to 4.2g; whether `fetch` retries a read timeout; the empty Grid table in `DATA_AUDIT.md`; readiness of 5.1 and 5.2; phases 5 and 6; DESIGN.md compare mode and search results; DESIGN.md §2.2's "0.35 at 50 people"; DESIGN.md §3.5's en dash against 4.2c's ruling 4.
- **Renzo-only:**
  1. **On your own phone, swipe the chips with a finger in both directions, then drag the map just under the row** (4.2g's check; Chromium cannot show the fault, ruling 5).
  2. **Lay the sixteen pictures in `reports/renderer/` beside `design/mock.html`** at `#view=national`, `#view=sydney` and `#view=insets`, before Phase 5 or at the fidelity pass (above). If the map reads wrong, book a short Fable fidelity session.
  3. Review and merge `p4/4.2g-chip-swipe` (push and PR when you say).
  4. The judgment calls above, 4.2f's ten (`docs/handoff-archive/2026-12-01-after-4.2f.md`), 4.2e's eleven, and 4.2a's to 4.2d's (archived handoffs).
  5. Carried: reading EarthCiv; Fable's calls in the 4.2 tickets; `DATA_AUDIT.md` for the first build-in-public post; 3.1f and 3.3e judgment calls; `legend-mapping.csv`; salt lakes; ADR-0011; retro fixes; `ruff`.

## Review before hand-off (task 2)

`review` ran as three sub-agents (quality, security, spec) on the diff. Security: no findings (no dependency, no `innerHTML`, no URL parameter, no network call). Spec: one mismatch, row 3's 12 px (judgment call 1); row 2's desktop-only skip noted (judgment call 2). Quality: no critical. Left as they are, with reasons: until the first `measure` after mount the row is `none` (one frame; the fades and arrows wait the same way); `project.name !== "desktop"` is the file's existing pattern; the chips' own `pointer-events-auto` group is still needed for a row that fits; the `openMap` before row 3's loop measures the chips on a fresh page. The wheel point went to still-needs-Fable.

## Not checked

- A real iPhone (Renzo-only 1). No test here can fail for the fault itself (ruling 5); row 1 checks the cause.
- Next.js docs: not read this session; the change is one class name in an existing client component.

## Gotchas found this session

- Chromium's emulated touch moves a `touchstart` within a few px of a `touch-action` element onto it (here up to 8 px below the chips), then cancels the pointer; a test point next to a control can miss the element `elementFromPoint` reports.
- `cat > /dev/null` at the start of a Bash command waits on stdin and hangs the tool.
