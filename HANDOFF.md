# HANDOFF — 2026-12-04 — 5.3 done: every item ruled, tickets 5.3a to 5.3c cut

## State now

- **5.3, the fidelity pass, is done** on `p5/5.3-fidelity` (from `main` at `c1c576f`), committed and **not pushed**. It wrote no code. Renzo's list from the pictures was empty ("nothing from the pictures"), so the pass ruled the ticket's carried list.
- **What changed:** `docs/PHASES.md` (the rulings of the pass under session 5.3; tickets 5.3a, 5.3b and 5.3c; the phase map and the status table), `docs/DESIGN.md` (§5.2 to §5.4, §5.6, §5.7, §6.2, §7, §8), `docs/GLOSSARY.md` (figure line; source note widened), `docs/retro.md`, this file. 5.2d's record is `docs/handoff-archive/2026-12-04-after-5.2d.md`: the review's ten findings, the final numbers, the gate's counts and Fable's check of 5.2d are there.
- **Nothing under `src/`, `e2e/`, `data/`, `public/`, `scripts/` or `reports/` (committed part) changed.** No test was run in this session: there is no code to test.

## The rulings, in short (in full: `docs/PHASES.md`, session 5.3, "Rulings of the pass")

| Ruling | Items |
| --- | --- |
| Fixed by **5.3a** | A period and a source wherever a figure is shown (review finding 1): the yields' notes, the badge's sentence and "Why this badge", "On this map", "Nearest wonders", the compare view's yields, All regions' yield columns |
| Fixed by **5.3b** | The arrow keys after a click on the panel's text (finding 2); the address during a search's fly, a failed load of the drawer's code, the keys while it loads, the search field's length (findings 3 to 6); the grabber's height for a screen reader; Share's name in the compare view |
| Fixed by **5.3c** | A region page on a phone before its script runs (squeezed chips; "Why this badge" closing and moving the yields 116 px; the panel mounted again, so the sheet rises twice); the sideways Badges legend card taller than its room |
| The design changes | The half sheet may cut the yields' line of small print (§5.6); a wonder shows the list's one name in the panel (§6.2); a period may be in the note one press opens (§5.4); the home card stands (§7) |
| Left: Renzo saw it and listed nothing | The dropped city names, Norfolk's label, names over glyphs, the compact Gold picture, the sliver at full, the cards' type and the two card croppings, the compare view's look, the search list's look, the drawer's look, All regions' held column and tall heading row |
| Left, with a reason each | Sixteen small items (focus after a touch tap, legend headings, the rail's number key, the drag under the chips, no swipe on the sheet's body, windows under 640 px sideways, no `Home`/`End`, three focus-ring items, the focus at 1,280 px, `HexMap.tsx`'s length, compare's missing values, the double click under the panel, the built panel on a slow link, findings 7 to 10) |
| Left unless Renzo says otherwise | The 360 px pill and legend overlap; the peek under a two-line name (pictures below) |

## What was checked before ruling, and how

- **Read from the site files** (`public/data/*.json`), by script: all 97 metrics have a `label`, a `period` and at least one source; the six yields' figure lines; every badge's sentence metrics and conditions; the notes 5.3a quotes for 11703, 10103, 11504 and 90101; the four inset regions; the sources `a2-sa3-allocation`, `a7-regional-population` and `b5-wonders`.
- **Seen in Chromium on the built site** (`out/` of 5.2d, served by `e2e/serve-out.mjs`):
  - `/r/sydney-inner-city` at 390 × 844 with JavaScript off: the chip row is 46 px wide and "Why this badge" is open; with it on, the row spans the window and the block is closed, 116 px shorter.
  - At 888 × 378 with the panel open, the Badges legend card is 359 px tall in 272 px of room.
  - With the map's handler held off, three `ArrowDown` presses after a click on the yields' small print scroll the panel body 120 px; today the same key changes 11703 to 11802.
  - A click on the map gives the map element the focus, and the arrows then work.
  - A search for "byron" after a drag: the address is `/r/richmond-valley-coastal?v=17.49,114.52,5.93` at once and `/r/richmond-valley-coastal` when settled (finding 3, as the review said).
- **Read in the code:** every earlier test that presses an arrow key on the map calls `focus()` on it first (`e2e/search.spec.ts`), so 5.3b's ruling 1 edits no test; 5.1b's row 7 reads the Gold note line by line, so 5.3a's new first line breaks nothing.
- **An independent read of the three tickets as the builder** (one Opus agent, read-only, against the code) found five gaps, each confirmed in the code and closed in the tickets: `panel.test.ts` compares a whole badge (5.3a, ruling 11); the site's loader retries a failed script by itself (5.3b, row 5); the pill is not in the built HTML, the panel is keyed by the arrangement and so mounted again at hydration, and `layout.test.ts` allows one sheet media query (5.3c, rulings 2 and 4, row 3, notes).
- **Not verified:** that the sheet is seen to rise twice on a real phone (it is read from the code: `key={arrangement}`), which 5.3c's row 3 and Renzo's phone check will show; that 5.3c's CSS approach (ruling 3) works on iOS Safari; that Chromium's arrow-key scrolling of a clicked panel is the same in Safari and Firefox (5.3b's row 1 runs in Chromium). Any real phone; a screen reader.

## Pictures for Renzo (not committed; `reports/fidelity/`)

- `p360-badges.png`: 360 × 640, the legend card's foot 11 px over a three-line pill. Left unless you say otherwise.
- `peek-long.png`: the peek under "Augusta - Margaret River - Busselton"; the badge sentence's second line is cut. Left unless you say otherwise.
- `side-badges.png`: the sideways Badges legend card, before 5.3c.
- `phone-nojs.png` and `phone-js.png`: a region page on a phone before and after its script, before 5.3c.

## Where the review's finding was narrowed (Renzo may overrule)

Finding 1 named the share cards. **5.3a leaves them** (its ruling 10): a card is a picture of the page, its strip says where the sources are, and periods would be six more lines of small type on 340 pictures fitted to the pixel. If you want periods on the cards, say so before 5.3a is built and Fable adds a ruling.

## Tier-tagged open items

- **Opus-ready:** **5.3a** now. Then **5.3b**, then **5.3c**, each after the one before is merged (they share `Panel.tsx` and `HexMap.tsx`). About US$4 a session, US$12 for the three. A build session starts only in a turn that begins with Renzo's own message.
- **Still-needs-Fable:** the check of each build with Fable's own script, written from the ticket before the build hands off; a re-read of 5.3b's and of 5.3c's "where to look" notes against `main` once the ticket before is merged; Phase 6's readiness pass, which has not been done.
- **Renzo-only:**
  - Push `p5/5.3-fidelity` and open its pull request (say the word and Fable does both), then merge it: 5.3a is blocked by it.
  - The cards (above). The two "left unless" pictures.
  - 5.3a: a phone check before its pull request, and a read of its new public sentences (rulings 6, 7 and 9). 5.3c: a phone check before its pull request.
  - The three things in 5.1f you did not ask for and may overrule: a double click zooms about its first tile; the upright sheet is left as it is; a turn keeps the zoom except at the national and region views.
  - Older, unchanged (details in `docs/handoff-archive/2026-12-03-after-5.1f.md`): the Tumut – Tumbarumba sentence; the retro entries marked `proposed`; EarthCiv; `DATA_AUDIT.md` for the first post; `legend-mapping.csv`; the salt lakes; ADR-0011; `ruff`.
- **Tagged for Phase 6's readiness pass before this session, unchanged:** names shaped at load; Chromium's lost tap after a fast drag; `roundHalfUp` on a negative half; the frame gap not gated; the flaky first frame; `fetch` retries; the empty Grid table in `DATA_AUDIT.md`; the ship-loop retro entries; `OZCIV_SITE_URL` at deploy (6.3); `out/` at 112 MB (6.1). The two items 5.2a's ruling 10 left for Phase 6 are review findings 4 and 5 and are now fixed by 5.3b.

## Phase 5 → 6 gate

5.1a to 5.2d are merged: 111 rows pass, 0 fail, 1 not run (5.1b's row 13, superseded), in `reports/phase-5-gate.md`. The pass is done. **Still open for the gate:** 5.3a, 5.3b and 5.3c merged, or listed with Renzo's name against each.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched; re-hashed at the end of this session.

## Next session

**5.3a** (Opus, effort medium), once this branch's pull request is merged. Its kickoff is under the ticket in `docs/PHASES.md`. It ends before its pull request, for Renzo's phone check.

- **For the planning (Fable) session:** how a build is checked, the decisions not to reopen and the open threads are in `docs/handoff-archive/2026-12-03-after-5.1f.md` ("For the planning (Fable) session"); Fable's scripts' location is in `2026-12-03-after-5.2b.md`. Write `fable-5.3a`'s check from the ticket's eleven rows before the build hands off; read the notes it expects from the site files, not from the ticket's quotes.
- **Resume prompt for the build:** "Read HANDOFF.md in the OzCiv repository, then session 5.3a in docs/PHASES.md and its kickoff. You are the build session for 5.3a. Follow the kickoff."
- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part. You are the planning session. 5.3a is built on p5/5.3a-periods: check it against its ticket."

## Gotchas found this session

- A region page's HTML is one markup for every window: anything the script's `arrangement` decides is wrong on a phone until the script runs. Decide it in CSS, under the sheet's media query.
- A capture listener on `window` that stops a key is a quick way to see what the browser itself would do with it.
- An ESM script outside the repository imports Playwright by a `file:///C:/…` address, not a Windows path.
