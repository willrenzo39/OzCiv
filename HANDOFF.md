# HANDOFF — 2026-12-04 — 5.3c built, ruling 7 added; Fable's re-check, then Renzo's phone check

## State now

- **5.3c is built** on `p5/5.3c-first-second` (from `main` at `4628c1c`, after the documents-only commit `27d5113`). Not pushed, no pull request.
  - Fable's check of the build at `a38cc4e` found one fault: the legend card's scrolling box cut off focus rings and two long badge names that showed before. Fable added ruling 7 and rows 10 and 11 (`f1c021e`, `b83cae0`, documents only). The fix is `7c5c502`.
  - Next: Fable's re-check, then Renzo's phone check (below), then the pull request on Renzo's word.
- **The record of 5.3b** (merged as pull request 50) is `docs/handoff-archive/2026-12-04-after-5.3b.md`.
- **What changed:**
  - `src/components/map/HexMap.tsx`:
    - Ruling 4: the panel's `key` is `panelKey`, a count raised only on a real change of arrangement. The arrangement of the first pass is the server's (the panel at the right). When the script takes over, it changes to the window's own, and that change does not raise the count, so the built panel stays in the page. `arranged` now records `{ value, real }`, where `real` is the `hydrated` flag at the time.
    - Ruling 2: the chip row carries the class `sheet-chips`.
    - Ruling 5: the legend card gets `max-h-[calc(100%-var(--sheet-h)-148px)]` on a phone and `max-h-[calc(100%-106px)]` in the compact layout. Those are its bottom offset plus the chip row's foot (90 px or 44 px). It gets `max-h-none` and `flex` (was `block`) from 1,280 px.
    - `built` is passed to the panel in place of `whyOpen`.
  - `src/components/panel/Panel.tsx`:
    - The prop `built` replaces `whyOpen`. The block is open when `built || sheet === null`.
    - The `<aside>` carries `data-built` while built.
    - "Why this badge"'s `<details>` has the class `sheet-why`.
  - `src/app/globals.css`, inside the one sheet `@media` block (`layout.test.ts` is unedited):
    - `.sheet-chips { right: 0 }` (ruling 2).
    - `.sheet[data-built] .sheet-why > :not(summary) { display: none }` and `… > summary::after { content: "+" }` (ruling 3).
  - `src/components/map/Legend.tsx` (rulings 5 and 7):
    - The heading is drawn by a new `Heading` and is a direct child of the card again. The rest sits in a body that scrolls in the compact and phone layouts: `min-h-0`, `overflow-y-auto`, `overscroll-contain`.
    - From 1,280 px the body is `contents` and the card a flex column, with the Hazards buttons `order-first`, so the desktop card is laid out as before.
    - The heading lost `order-first`. It is first in the DOM now.
    - Ruling 7: the body is a box that does not clip (`min-h-0`, a flex column). The box that scrolls sits inside it with `-mx-3 -my-1` and `px-3 py-1`, so its clip edge is the card's padding edge at the sides and 4 px outside the content above and below, and nothing moves. `scroll-py-1` keeps the same 4 px round a button that `Tab` scrolls into view. From 1,280 px both boxes are `contents`.
  - Tests: `e2e/first-second.spec.ts` (new), rows 1 to 8, 10 and 11. Every row sets the window's size, so every row runs on the desktop project only.
  - Documents: `docs/PHASES.md` §2's 5.3c row; `docs/retro.md`.
- Nothing under `data/frozen/` changed (hashes below, re-hashed at the end of the session). No dependency was added.

## Acceptance rows of 5.3c

Each row was written first and run against a build of the old code (`main` plus the documents commit). Rows 1, 2, 3, 4, 6 and 7 failed, each for the reason its row names. Rows 5 and 8 passed, because they guard what must not change.

| # | Result | Where |
| --- | --- | --- |
| 1 | Pass. 390 × 844, JavaScript off against on and settled: the six boxes are equal within 1 px, the chip row is wider than 195 px in both, and the sign after "Why this badge" is "+". Red before: the chip row's right edge was at 46 px against 390 | `e2e/first-second.spec.ts` |
| 2 | Pass. The site files (`*.v1.json`) are held until the first request arrives, which proves the script has run. The boxes equal row 1's script-off boxes, and still do once the files are let through and the map has settled. Red before: the chip row | same |
| 3 | Pass. An init script watches with a `MutationObserver` and with `animationstart`/`animationend`. Until the map settles: no panel element is removed, `sheet-rise` starts at most once, and no `rise` starts again on an element where it has ended. After a resize to 888 × 378: a panel is removed and mounted afresh, at the right edge, 344 px wide and 48 px down, with `data-sheet` empty. Red before: 1 panel removed | same |
| 4 | Pass. JavaScript off, 390 × 844: the summary shows, with "+" after it. No condition is visible. The top of the yields' strip is inside the window. Red before: the conditions were visible | same |
| 5 | Pass, before and after (a guard). 1,440 × 900 and 1,024 × 768, JavaScript off against on: the boxes are equal (the chips are absent from both at 1,440), and the two conditions are visible in both | same |
| 6 | Pass. `/r/augusta-margaret-river-busselton` at 390 × 844: the boxes are equal (it has no traits, absent from both), and the chip row is wider than half the window. Red before: the chip row | same |
| 7 | Pass. 888 × 378, `/?r=11703&layer=badges`, card open:<br>• The card's top is at or below the chip row's foot.<br>• Its body scrolls. Scrolled to its end, the lowest badge row is inside the card, and the heading and the Close button stay within 1 px.<br>• A wheel turn over the card scrolls it and leaves `data-s`, `data-cx` and `data-cy` as they were.<br>• The Close button and the heading are inside the window, and the Close button closes the card.<br>Red before: the card's top was at −38.7 px | same |
| 8 | Pass, before and after (a guard). 390 × 844 and 1,024 × 768, Badges, card open: the card's scroll height equals its client height, and nothing inside it scrolls | same |
| 9 | Pass: details under "Finish line", "Pictures" and "Review gate" | — |
| 10 | Pass. At 1,024 × 768 and 390 × 844, on Badges and on Hazards, card open: every button but "Close legend", grown by 3 px, lies inside the scrolling box's padding box. At 888 × 378 on `/?r=11703&layer=badges`, `Tab` from the Close button walks from "FIFO Outpost" to the link under the list, and each one, grown by 3 px, lies inside it. Red on `a38cc4e`: "FIFO Outpost" and "Cyclones" 3 px past the left clip edge. Red after the box fix but before `scroll-py-1`: "Renewable Powerhouse" scrolled flush to the bottom clip edge | `e2e/first-second.spec.ts` |
| 11 | Pass. 320 × 568, `/?layer=badges`, card open: the scrolling box's left and right clip edges are the card's padding edges within 0.5 px, and "Retirement Coast" ends inside it. Red on `a38cc4e`: the clip edges 12 px inside | same |

**Planted fault:** the "+" check (added after the review) was run once without the rule `summary::after { content: "+" }`. Row 4 failed with "–" as it should. Row 1 still passed, which is right: after the script runs the block really is closed. The file was put back and checked with `grep`.

**Earlier tests edited:** none. Ruling 6's one allowance was not needed: `e2e/region-pages.spec.ts` has no assertion on the conditions on the phone project before the script.

**First full run's failure, fixed:** my first legend body held the heading. Three cases of 4.2f's row 5 (`e2e/legend-close.spec.ts:274`, at 1,024 × 768, 390 × 844 and 360 × 740) then failed: they hold that every child of the card except the heading starts below the Close button. The heading was moved out of the body (above), and the second run passed. Neither of the two unsteady earlier tests (`map.spec.ts:249`, `panel.spec.ts:244`) failed in either run.

## Finish line (5.1b's), run four times; the last on the code of `7c5c502`

- **Fourth run (ruling 7 and the scroll padding), every step exit 0:** `npm ci`, `format:check`, `lint`, `typecheck`, `test` (380 unit tests), `build`, `test:e2e` (311 passed, 235 skipped by project, 0 failed), `size`, `perf` (12 passed, 2 skipped), `shots` (48 passed).
- **Third run** (ruling 7's box, before the scroll padding): every step exit 0, e2e 310 passed. **Second run** (`a38cc4e`): every step exit 0, e2e 305 passed, 229 skipped by project.
- **The first run** had every step exit 0 except `test:e2e`: 302 passed, 3 failed (the three cases above).
- **First load:** 177.8 KB gzipped for `/` and `/r/sydney-inner-city` (was 177.6; limit 200; 217.3 KB with the `nomodule` polyfills).
- **Size:** `out/` is 114 MB (unchanged).
- **Perf:** the phone's fly to 11703 (CPU ÷4) had a p95 of 30.3 ms. Every gate passed, and no "Target crashed" appeared.

## Pictures

**None changed.** After `shots`, `git status` shows nothing under `reports/` in any of the four runs, and the one-pixel "money" picture did not appear. No picture `shots` takes shows the sideways legend card. `side-badges.png` in `reports/fidelity/` is the fidelity pass's "before", and `shots` does not retake it.

## Review gate (task 3)

One independent read of the diff against rulings 1 to 6 and the rows (spec, quality, security). It found nothing high.

- **Medium, fixed:**
  1. Nothing tested ruling 3's "+" sign. It is now checked in rows 1 and 4, and its fault was planted.
  2. Row 7 did not hold that the heading stays put while the card scrolls. It now compares the heading's and the Close button's boxes before and after a scroll to the end. Since the restructure the heading is outside the scrolling body anyway.
  3. Row 7's "last badge" was the last in the list. The grid fills its columns first, so the test now takes the lowest row.
  4. Row 9 (this file) was not written yet. It is now.
- **Low, fixed:** the 148 and 106 px are now explained in the comment: the chip row's top plus its 30 px chip and 4 px of padding. `data-testid="legend-body"` was dropped. The sticky heading and its covered focus went with the restructure.
- **Low, left:**
  - With the card open on a phone, a drag of the sheet up to full makes the cap negative, and the card shrinks to its padding. This was already broken before (the card ran off the top), and 5.1c's ruling 8 closes the card once the sheet settles above the peek. So it lasts only while the finger is down.
  - The px offsets assume the chip row's present height. A larger text size in the browser would let the card overlap the chips again.
  - A finger scrolling the card is not tested, only the wheel. The card is a sibling of the map element, not inside it, and it has `overscroll-contain`. This is part of Renzo's phone check.
- **Security:** no new dependency, no new request, no HTML injection. The new attributes are static.

## Not verified

- A real phone: the sheet rising once, a finger scrolling the card. That is Renzo's check below.
- Safari and Firefox. Every row ran in Chromium.
- A screen reader on the moved heading. Its text and its order in the DOM are unchanged for the compact and phone layouts.

## Renzo's phone check (before the pull request)

1. On the PC, in the repository: `npm run build`, then `node e2e/serve-out.mjs 4173`.
2. On the phone, on the same network, open `http://<the PC's address>:4173/r/sydney-inner-city` cold. `ipconfig` gives the address (IPv4). Watch the first second: the sheet should rise once, and the chips and the yields should not move.
3. Hold the phone sideways with a region selected, choose the Badges layer and open the legend card. Scroll it with a finger to its end, and close it with its own button.

## Tier-tagged open items

- **Still-needs-Fable:** 5.3c's re-check (ruling 7, rows 10 and 11), then Phase 6's readiness pass.
- **Renzo-only:**
  - The phone check above, then the word to push 5.3c and open its pull request.
  - "Edited to April 2026" inside Tumut's badge note.
  - Whether the unsteady earlier tests, and the unsteady scrolled picture, go on Phase 6's readiness list.
  - The share cards carry no periods.
  - The two "left unless" pictures in `reports/fidelity/`.
  - The three things in 5.1f.
  - The older list in `docs/handoff-archive/2026-12-03-after-5.1f.md`.
- **Tagged for Phase 6's readiness pass, unchanged:** names shaped at load; Chromium's lost tap after a fast drag; `roundHalfUp` on a negative half; the frame gap not gated; the flaky first frame; `fetch` retries; the empty Grid table in `DATA_AUDIT.md`; the ship-loop retro entries; `OZCIV_SITE_URL` at deploy (6.3); `out/` at 114 MB (6.1). New: the legend card's px cap at a larger text size (review, low).

## Phase 5 → 6 gate

5.1a to 5.2d, 5.3a and 5.3b are merged. **Still open:** 5.3c, built and waiting on the checks above.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

## Next session

- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. 5.3c is built on p5/5.3c-first-second, with ruling 7 fixed: re-check it against its ticket."

## Gotchas found this session

- `page.evaluate` works in a context with `javaScriptEnabled: false`. That is how rows 1, 4 and 5 read the boxes of the built HTML. Wait for `document.getAnimations()` to finish first, because `rise` and `sheet-rise` move what they animate.
- `legend-close.spec.ts` holds that the card's direct children, other than the Close button and the heading, start below the button. A wrapper inside the card must leave the heading out.
