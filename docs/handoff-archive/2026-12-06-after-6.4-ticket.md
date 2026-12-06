# HANDOFF — 2026-12-06 — after 6.3a-6 was merged (the intro line, Whole map at the map's bottom right) and checked on the host, 6.3 part d was answered and 6.4's ticket was cut

## State now

- **6.3a-6 and its amendment 1 are merged** (pull request 69; `main` at `8790644`) and the host serves them. **Checked on the host, 2026-12-06:** `first.mjs` 1,463 checks, all pass, in three engines; part c's whole-host check 181, all pass, against a local build of `8790644` made with the host's address; 6.3a-5's tag check 28, all pass. This file's other sections describe the build as it was checked before the merge.
- **6.3 part d is answered** (2026-12-06; the record is in `docs/PHASES.md`, "Part d"). Done: Renzo's minute on his phone, the slow drag, a share card where Housing is 10. Not done: a trackpad, an iPad, Safari on a Mac (he has none of them). Not answered: the screen reader. LinkedIn's Post Inspector shows a card for `/`, `/about` and three region pages; it drew three of the pictures blurred, by a copy LinkedIn chose and not by our files. X shows no card in a draft, and Renzo ruled that its card is left for the launch post. Nothing was posted.
- What a visitor sees: on `/`, the intro line alone in a card at the map's top left. Whole map now sits at the map's bottom right: from 900 px wide, 8 px above the zoom buttons with their right edges equal; under 900 px, 8 px above the pill with their right edges equal, whatever the pill's height. It shows whenever the address names a region or carries `v`. Pressing it, or the top bar's wordmark, clears the selection and flies to the national view with no page load.
- **The amendment's code:** `HexMap.tsx` has a wrapper that takes the pill's place and placing classes (`follows-sheet`, left, right, bottom, `invisible` at the sheet's full height) and takes no press. Under 900 px it holds Whole map and then the pill in a column, with items at the end and an 8 px gap. From 900 px the control is placed from the wrapper by fixed offsets onto the zoom card (`right: -48px`, `bottom: 80px`).
- **The other files:** `Pill.tsx` loses only its own `absolute z-10`. `FirstMinute.tsx` now exports `IntroLine` (the column) and `WholeMapLink`. `docs/DESIGN.md`'s Whole map bullet has A2's words. The tests are in `e2e/first-minute.spec.ts`.
- Under 900 px Whole map is `invisible` (not seen, not pressed, not reached by Tab) while the pill's legend card is open and until the pill shows. It is still in a region page's HTML from the first paint.
- The previous hand-off (the build at `8dcdfc9` and Fable's check of it) is `docs/handoff-archive/2026-12-06-after-6.3a-6-check.md`. 6.3a-5's record and the full Renzo-only list are in `docs/handoff-archive/2026-12-06-after-6.3a-5.md`.

## Acceptance rows

**Red first:** row 10 was written, row 5 reworded (A3) and row 9 given A2's words, then run against a build of `2ccbcc9`. Row 10 failed at all three sizes, on the placement check, and row 9 failed on the DESIGN words. Row 5's new wording passed there too: the old top-left place overlapped none of those boxes either.

**Green:** `e2e/first-minute.spec.ts` 35 passed.

| Row | Result | Evidence |
| --- | --- | --- |
| 1 | Pass | Unchanged: a region page's HTML holds one `whole-map`; `/` none |
| 2 to 8 | Pass | `6.3a-6 row N` at 390×844, 1,024×768 and 1,440×900 (desktop project; they set the window's size); row 5 with A3's list (the line, the top bar, the chip row, the pill, the zoom buttons, the panel) |
| 9 | Pass | The finish line below; the pictures below; the docs check with A2's words; the review below |
| 10 | Pass | `6.3a-6 row 10: where Whole map sits`. Checked on the Sydney page with the panel open and closed: the right edge within 1 px and the bottom edge 8 px above the zoom card (from 900 px) or the pill (at 390), to 1 px. At 390 it is also hidden with the legend card open and shown again when the card closes, hidden at the sheet's full height, and hidden while `first.v1.json` is held. Its box is unchanged 500 ms after it first shows. The pill's and the zoom card's boxes are checked against `main`'s placing numbers to 0.5 px |

## Finish line

From one fresh build: `format:check`, `lint` and `typecheck` exit 0; `test` 487 passed; `build` exit 0; `test:e2e` 452 passed, 364 skipped, none failed. `npm run lighthouse` was not run (Fable's).

## Earlier tests changed

- **None by the amendment (A4).** No earlier test failed, so no press was moved.
- **Carried from the first build:** `e2e/chips.spec.ts`, "4.2g acceptance row 3", puts the line away first, because the line lies where its drag starts.

## Pictures (`npm run shots`: 48 passed)

No picture of a share card, About or All regions changed. **21 changed against `2ccbcc9`**: each is one that showed the control.

A pixel diff puts every change in two places: the old place at the map's top left, where the control is gone, and the new one at the bottom right. The new one is above the zoom card from 900 px, and above the pill under 900 px. On the 390 half-sheet pictures both places lie in the top half. Looked at: 390x844-sydney-half, 1024x768-sydney, 390x844-insets.

- `reports/panel/`: 1024x768-compare, -sydney-money, -sydney; 1440x900-christmas-housing, -compare, -picking, -sydney-money, -sydney; 390x844-compare, -sydney-half, -sydney-peek; 888x378-compare, -sydney.
- `reports/renderer/`: 1024x768-insets, -sydney; 1440x900-insets, -sydney; 390x844-insets, -sydney.

## One number that differed from the ticket's note

The builder note gives the zoom card as 38 by 73 px. On this code it measures **38 by 72**: the 1 px rule between the buttons sits inside the second 34 px button. The control is placed from the measured box, so its bottom is 94 px above the foot (14 + 72 + 8), as A1's boxes require. Row 10's furniture check expects 72. ZoomButtons is not touched.

## Review (the `review` skill on the amendment's diff; security checked inline)

- **Quality:** no Critical.
  - Warning 1 (the furniture helper's comment claimed a sideways-window case): the comment is fixed. The rows' sizes have no sideways window under 900 px; the 888×378 pictures show it placed as ruled.
  - Warning 2 (Whole map's Tab stop now comes after the legend card's controls): this is A1's "in the page's order directly before the pill". Left as ruled.
  - Info, left as is: the breakpoint `max-[899.98px]` against `min-[900px]` is the site's existing convention (`Panel.tsx`). `FirstMinute.tsx` names neither of its two exports.
- **Spec:** no gaps (beyond this file), no mismatches.
  - Drift noted: row 10 checks the pill's and the zoom card's boxes against `main`'s placing numbers rather than against a render with the control absent.
  - The spec is silent on two points. From 900 px the control shows before the first stage. From 1,280 px the wrapper stays in the page with the pill hidden. Neither changes the control's box.
- **Security:** class names and element order only. The one `href` is the same fixed `/` link, moved. No new input, storage or dependency.

## Fable's check, 2026-12-06

Run twice with Fable's own script (`p6-check-scripts/fable-6.3a-6/first.mjs`): on `8dcdfc9`, before the move (1,355 checks, all pass; its record is in `docs/handoff-archive/2026-12-06-after-6.3a-6-check.md`), and again on `f690f12`, with the script brought up to amendment 1 before the build handed off. On `f690f12`, with no build session working:

- **1,463 checks, all pass**, in Chromium, Firefox and WebKit at 390×844, 1,024×768 and 1,440×900, with 888×378 and 320×568 besides. Everything the first run checked, and A1's place: the control's right edge and its 8 px gap against the zoom card (from 900 px) or the pill (under 900 px), read in one instant, with the panel open, closed, at the right in a sideways window, on `/` zoomed, and after another region is chosen. At 390: never seen before the pill, at one place from its first frame, hidden at the sheet's full height and while the legend card is open, and back where it was when the card closes. The line's corner is unchanged with the control shown.
- **Nothing else moved:** the 114 boxes recorded from the host, which serves `main`, are within half a pixel on the branch in all three engines, with the control on the page. The pill is among them, so the wrapper changed nothing about it. After Whole map the map is the same picture as on a fresh `/`, in all nine engine and layout pairs.
- **One thing the script learned:** the pill and the control follow the sheet together, so their boxes are read in one instant. Read a moment apart while the sheet closed, the gap came out wrong in Firefox and WebKit, by the move and not by the gap.
- **CONTRIBUTING's eight checks, run again:** all exit 0. `test` 487 passed; `test:e2e` 452 passed; `pytest` 604 passed. `npm run shots` 48 passed and changed no picture. No picture of a share card, About or All regions changed on the branch.
- **`npm run lighthouse`:** every page meets the bar. `/` 100 and 100 (308 ms on the ordinary line); the Sydney page 96 and 100 (949 ms); All regions 99 and 100; About 100 and 100. Run with VS Code's TypeScript server (pid 54328) holding one core, which can only lower the figures.
- **The diff and the pictures read:** the wrapper as amendment 1's notes shape it. The zoom card is 72 px high, not the note's 73, and the build placed from the measured box. Pictures looked at from 320 to 1,440 px wide, sideways too; at 320 the pill takes three lines and the control sits 8 px above it. No finding.

## What was not verified

- Real Safari, an iPad and a trackpad: the engines here are Playwright's, and Renzo has none of the three. His phone is checked (part d).
- The card X draws, and which copy of a picture LinkedIn uses in a real post: seen only at the launch post.

## Next session

- **6.4, the launch kit** (Opus, effort low). The ticket is in `docs/PHASES.md`, "Session 6.4". Renzo confirmed the name OzCiv on 2026-12-06. The build starts on Renzo's word, from `main` once this branch is merged.
- At the launch post: look at the card X draws and the picture LinkedIn uses.

## Tier-tagged open items

- **Still-needs-Fable:** the check of 6.4's build (`p6-check-scripts/fable-6.4/kit.mjs`).
- **Opus-ready:** 6.4. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** the word to start 6.4, reading its drafts, and posting. Item 2 (part d's checks) is answered above; items 3 to 10 are unchanged: see `docs/handoff-archive/2026-12-06-after-6.3a-5.md`, "Renzo-only", with part d's checks listed under it.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-5 | Merged; its tags checked on the host | Pull request 68 |
| 6.3a-6 | Merged; checked on the host | Pull request 69 |
| 6.3 part d | Answered; three checks not done, the X card left for the launch post | `docs/PHASES.md`, "Part d" |
| 6.4 | Ticket cut; not built | `docs/PHASES.md`, "Session 6.4" |

## Gotchas found this session

- Python's text mode on this PC writes CRLF; the repository is LF. Use `open(..., newline="")`.
- A ticket's measured size can be off by the border model: check a box on the built page before placing from it (the zoom card above).
