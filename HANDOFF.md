# HANDOFF — 2026-12-04 — 5.3a built, checked and seen on Renzo's phone: a period and a source wherever a figure is shown

## State now

- **5.3a is built** on `p5/5.3a-periods` (from `main` at `065e902`, where 5.3's pull request 48 is merged). **Renzo's phone check passed** (2026-12-04, his iPhone, in Chrome: the badge's note opened and closed, the sheet scrolled from the badge, a yield's note opened, the badge at the peek, and both lines of small print were seen; the two sentences of All regions were read as quoted to him). The branch is pushed and its pull request is open; Renzo merges it. **Fable's check of the build passed** and asked no change (its section below; ticket 5.3a, ruling 12).
- **What changed:**
  - `src/lib/panel.ts`: a `SourceNote` gains `figures`; a yield's note has its figure line; the badge has its note; "On this map" and "Nearest wonders" have source lines.
  - `src/lib/sentence.ts` (`sentenceMetricIds`, the same pattern `fillSentence` uses), `compare.ts` (a yield's `source`), `table.ts` (a yield's column note).
  - `src/components/panel/SourceNote.tsx`, `Panel.tsx` (the badge as a button, `Badge`), `CompareView.tsx`, `src/app/regions/page.tsx`.
  - Tests: `e2e/periods.spec.ts` (new: rows 2 to 10) and new blocks in `panel.test.ts`, `compare.test.ts` and `table.test.ts`.
- **The record of 5.3 (the fidelity pass)** is `docs/handoff-archive/2026-12-04-after-5.3.md`: its rulings in short, what was checked before ruling, and the pictures in `reports/fidelity/`.
- Nothing under `data/frozen/` changed (hashes below, re-hashed at the end of the session). No dependency was added.

## Acceptance rows of 5.3a

Tests were written first and run red before the code was written:
- Unit tests: rows 1, 8 and 9's model failed to type-check, then failed.
- e2e, against the build of `main`: rows 2, 3, 4, 6, 7, 8, 9 and 10 failed. Row 5 passed, as it is a guard that nothing moves.

| # | Result | Where |
| --- | --- | --- |
| 1 | Pass. All 340 regions: one figure line per yield, empty `figures` per row, the badge's figures in ruling 4's order, at least one source each; 11703 and 10103 line for line; 11504's two lines | `src/lib/panel.test.ts`, "5.3a acceptance row 1" |
| 2 | Pass. Gold's figure line is first and bold, above its source line; Food replaces it | `e2e/periods.spec.ts` |
| 3 | Pass. The badge is closed, then opened by a press and by `Enter`, sitting between the badge and "Why this badge", with six lines; its link opens the drawer at `a5-census-wpp`; a second press closes it; after `ArrowRight` on the map the note is closed | same |
| 4 | Pass. 10103's four lines; 11504's two figure lines | same |
| 5 | Pass. 5.1b's row 10 passes unedited; the two checks are plain text, with no button | same, and `e2e/panel.spec.ts` |
| 6 | Pass. Both source lines for 11703; the inset line for 90101 | same |
| 7 | Pass. Science shows its note, Housing replaces it, a second Housing press closes it; a press anywhere in a name's cell is a press on its button | same |
| 8 | Pass. 33 entries, the six yields first; Gold's figure and source lines; each of the two sentences once and in its place; no period in a yield's heading. This last check could not fail before the change: yields never had one | same |
| 9 | Pass, on the phone project: at half the note opens under the badge and the sheet stays at half; Gold shows its figure line; at the peek the note opens (under the fold) and the sheet stays at the peek | same |
| 10 | Pass. 11703 and 90101: each of the six yields' notes and the badge's note has a figure line and a publisher from `sources.v1.json`; both lines of row 6 are in view when scrolled to | same |
| 11 | Pass: details under "Finish line" | — |

**Earlier tests edited (ruling 11):** only the two whole-badge `toEqual`s in `panel.test.ts`'s "the badge, its icon and its sentence", which gain `source` (11703's is ruling 4's; Tumut's has two figure lines and Geoscience Australia's source line). `compare.test.ts` and `table.test.ts` only have additions. No earlier e2e test was edited.

## Finish line (5.1b's), run twice, the second after the review fixes

- **Every step exit 0:** `npm ci`, `format:check`, `lint`, `typecheck`, `test` (380 unit tests), `build`, `test:e2e` (284 passed, 208 skipped by project), `size`, `perf` (12 passed), `shots` (48 passed).
- **Pictures that changed:** `reports/panel/1440x900-regions.png` and `reports/panel/390x844-regions.png`. Both are All regions, as ruling 11 expects. Every panel and compare picture is byte-identical to `main`.
- **First load:** 177.4 KB gzipped for `/` and `/r/sydney-inner-city` (was 176.8; limit 200; 216.9 KB with the `nomodule` polyfills).
- **Sizes:** `out/` is 114 MB (was 112). `out/regions.html` is 723 KB; I did not measure it on `main`.
- **Perf:** the desktop fly to 11703 has p95 4.7 ms and a longest frame of 7.6 ms.

## Review gate (task 3): three parallel reads (quality, security, spec), each against the code

- **Security:** no findings. All text renders as React children, comes from the committed files, and there is no new dependency or network call.
- **Spec:** no mismatch with rulings 1 to 10; every quoted sentence matches letter for letter.
  - Drift, all small: `data-testid="columns"` on the Columns list, for row 8.
  - `aria-controls` is set only while a note is open (the panel's existing pattern, and row 3 wants no note in the page while closed).
  - The compare view's note is A's panel's (the two sides' notes are the same).
- **Quality, fixed:**
  1. **Medium.** The compare view's yield-name buttons were about one line high. A layer over the whole cell (`after:absolute after:inset-0`, with the `th` made `relative`) makes the whole cell the target without changing any box. Row 7 checks the corners and the middle, and the compare pictures are unchanged. This follows Fable's message: "the table's cells and sizes do not change".
  2. **Medium.** The badge's focus ring would be cut at the top by the scrolling body. It is now drawn inside the badge (`focus-visible:-outline-offset-2`) and nothing moves. Row 3 checks the computed offset; I did not look at the ring on screen.
  3. **Low.** `periods.spec.ts`'s yield locator could match the badge, because "Science Campus" begins with "Science". It is now scoped to the strip.
- **Quality, left (low):**
  - `e2e/panel.spec.ts:35` has the same unscoped `yieldButton`. It passes today (11703 is Finance District), but would hit strict mode on a Science Campus region. It is not edited, because ruling 11 does not allow it.
  - The badge and the compare names show no "open" state. Ruling 4 says the badge "looks as it does now".
  - Some unit expectations rebuild ruling 4 the way the model does. The literal cases for 11703, 10103, 11504 and Gold back them up.

## Fable's check of the build (the planning session, on `628ce2d`)

Its script is outside the repository, in `p5-check-scripts/fable-5.3a/` (`measure.mjs`, with a `README.md`). It works out what each note should say from `public/data/*.json`, not from the ticket's quotes or the build's model.

- **The diff was read** against rulings 1 to 11. The model and the interface match, and every public sentence matches letter for letter.
- **Ten checks pass on the built site:** the six yields' notes on four regions; the metric rows unchanged; the badge's note on **all 340 regions**; both lines of small print; the compare view; All regions; the phone at half and at the peek; **all 340 built region pages** (the badge a closed button, no note in the HTML, both source lines); no console error and no request to another host.
- **Four planted faults were each caught**, and the files put back: a period changed in the built data; the Columns sentence changed; one built badge marked open; one built source line changed.
- **Seen on screen** (1,440 × 900 and a 390 × 844 phone): the badge's note for 11703 and for Tumut, the badge's focus ring by keyboard (whole, inside the badge), Gold's note, the compare view's note, the Columns list.
- **The finish line was run again.** Every step exit 0 but `test:e2e`: 282 passed, 208 skipped, 2 failed. Both failures are earlier tests that this ticket's code does not touch, and both are unsteady on a busy PC on `main` too (ruling 12 has the counts). `npm run shots` wrote one scrolled "money" picture one pixel off, as it also does on `main`; it was put back, and the working tree is clean.

## How to open a build on your phone

On the PC, in the repository: `npm run build`, then `node e2e/serve-out.mjs 4173`. It listens on every interface; Windows may ask to allow Node through the firewall. On the phone, on the same home network, open the PC's address with `:4173` (it was `http://192.168.0.56:4173` on 2026-12-02; `ipconfig` shows the PC's IPv4 address). Stop it with Ctrl+C. Then do the ticket's check:
1. Open a region; tap the badge and read the note; tap it again.
2. Scroll the sheet with a finger starting on the badge.
3. Tap a yield.
4. Put the sheet at the peek and tap the badge. The note opens under the fold, so nothing visible changes, as ruling 4 says.
5. Read the new sentences of rulings 6, 7 and 9.

## Not verified

- Safari itself, Firefox and an Android phone (the phone check was Chrome on an iPhone).
- A screen reader.
- That the badge's new accessible name (the badge's name and its sentence) reads well.

## Tier-tagged open items

- **Opus-ready:** **5.3b** once 5.3a is merged, then **5.3c**. They share `Panel.tsx` and `HexMap.tsx`. 5.3b's and 5.3c's "where to look" notes should be re-read against `main` after this merge: `Panel.tsx` now has a `Badge` component, and the badge block is a `<button>` (5.3c touches the badge block's sheet CSS).
- **Still-needs-Fable:**
  - After 5.3a is merged: re-read 5.3b's and 5.3c's "where to look" notes against `main`.
  - The checks of 5.3b and 5.3c.
  - Phase 6's readiness pass.
- **Renzo-only:**
  - Merge 5.3a's pull request.
  - Two things Fable left that are yours to overrule (ruling 12): "Edited to April 2026" inside Tumut's badge note; and whether the two unsteady earlier tests and the unsteady scrolled picture go on Phase 6's readiness list.
  - Unchanged from 5.3: the share cards carry no periods (5.3a ruling 10; yours to overrule); the two "left unless" pictures in `reports/fidelity/`; the three things in 5.1f; the older list in `docs/handoff-archive/2026-12-03-after-5.1f.md`.
- **Tagged for Phase 6's readiness pass, unchanged:**
  - names shaped at load
  - Chromium's lost tap after a fast drag
  - `roundHalfUp` on a negative half
  - the frame gap not gated
  - the flaky first frame
  - `fetch` retries
  - the empty Grid table in `DATA_AUDIT.md`
  - the ship-loop retro entries
  - `OZCIV_SITE_URL` at deploy (6.3)
  - `out/`, now 114 MB (6.1)

## Phase 5 → 6 gate

5.1a to 5.2d are merged (111 rows pass, `reports/phase-5-gate.md`). The pass is done. **Still open:** 5.3a (its pull request is open), 5.3b and 5.3c, merged or listed with Renzo's name against each.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

## Next session

**Renzo merges 5.3a's pull request.** Then Fable re-reads 5.3b's notes against `main`, and **5.3b** is built (Opus, effort medium).

- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. 5.3a's pull request is merged: follow 'Next session'."
- **Resume prompt for 5.3b (after 5.3a is merged):** "Read HANDOFF.md in the OzCiv repository, then session 5.3b in docs/PHASES.md and its kickoff. You are the build session for 5.3b. Follow the kickoff."

## Gotchas found this session

- A `display: block` `<button>` does not stretch to fill its container the way a block `<div>` does; it shrinks to fit. To make a whole table cell the target, use a layer outside the flow (`after:absolute after:inset-0` on the button, the cell `relative`) instead.
- `body.textContent` on a built page includes the RSC payload in `<script>` tags, so every sentence appears twice. Read `innerText` to count what a visitor sees.
- Before blaming a build for a failed earlier e2e test, run that test alone a few times, and on a build of `main` (a throwaway `git worktree`). On a busy PC `e2e/map.spec.ts:249` fails about one run in eight on `main`.
- Text sent through a Bash heredoc into Python lost a backslash in `\\b`; the Edit tool is safer for a line with escapes.
