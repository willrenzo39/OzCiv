# HANDOFF — 2026-12-04 — 5.3b built and checked; its pull request waits for Renzo's word

## State now

- **5.3b is built** on `p5/5.3b-keys` (from `main` at `baf409e`, after the documents-only commit `e8af2af`). It is not pushed and has no pull request. **Fable's check of the build passed** and asked no change (its section below; ticket 5.3b, ruling 9). Renzo says when to push.
- **The record of 5.3a** (merged as pull request 49) is `docs/handoff-archive/2026-12-04-after-5.3a.md`.
- **What changed:**
  - `src/components/map/controller.ts`:
    - Ruling 1: an arrow key moves the selection only when the event's target is the map element (`target !== this.root` returns before `preventDefault`).
    - Ruling 2: `select(…, keep=false)` (only a search's fly calls it) no longer writes the address. `flyTo` writes it once its end is known, in both the animated path and the reduced-motion path. `writeUrl` uses `animation.fly.end` while a fly runs.
  - `src/components/map/HexMap.tsx`:
    - Ruling 3: `lazy()` and `Suspense` are gone. `loadReceipts()` keeps the `import()` promise and forgets it on failure. An effect asks for the code while the drawer is wanted (`receipts`) and has not come. A failure calls `closeReceipts` (the focus goes back to the opener).
    - Ruling 4: while it loads (`receiptsLoading`: wanted, and the code or the site files not in), a `keydown` listener on `window` in the capture phase stops every key with `stopImmediatePropagation`. It prevents only `Esc`, which cancels the opening (`closeReceipts`). React removes the guard and adds the drawer's own handlers in the same effect pass, so no key gets through between them.
  - `src/components/sources/Guard.tsx`: only its comment changed (a failed load no longer reaches it).
  - `Search.tsx`: `maxLength={80}` (ruling 5). `Panel.tsx`: the head's Share is named "Share this comparison" in the compare view (ruling 6). The grabber has `aria-describedby` pointing to an `sr-only` span holding "Panel at the peek", "Panel at half height" or "Panel at full height" (ruling 7).
  - Tests: `e2e/keys.spec.ts` (new): rows 1 to 10, and one `review:` test for ruling 2 under reduced motion.
  - Documents: `docs/PHASES.md` §2's 5.3b row; `docs/retro.md`.
- Nothing under `data/frozen/` changed (hashes below, re-hashed at the end of the session). No dependency was added.

## Acceptance rows of 5.3b

All rows were written first and run against a build of the old code (`main` plus the documents commit). Rows 1, 2 and 4 to 10 failed, each for the reason its row names. Row 3 passed: it guards today's behaviour (a click on the map gives it the focus).

| # | Result | Where |
| --- | --- | --- |
| 1 | Pass. A click on `yields-line`, then `ArrowDown` three times: still 11703, and the panel body's `scrollTop` > 0 | `e2e/keys.spec.ts` |
| 2 | Pass. Focus on the body: `ArrowLeft` leaves 11703, and the test's listener on `window` sees `defaultPrevented` false. After `map.focus()`, `ArrowLeft` gives 11702 | same |
| 3 | Pass, before and after (a guard). A click on hex 11169 leaves the map element with the focus; `ArrowLeft` gives 11702 | same |
| 4 | Pass. After a drag (the address has `v`), "byron" and `Enter`: the address right after the key press, and the address once settled, are both `/r/richmond-valley-coastal`. Red before: `?v=30.03,119.10,4.61` mid-fly | same |
| 5 | Pass. Every script asked for after the map is ready is aborted (the loader's own retry included). After 2 s there is no drawer, the focus is on the rail's Data & Sources, and `ArrowLeft` on the map gives 11702. With requests let through, a second press shows the drawer. The drawer's file is not named: the route catches every `.js` asked for after load | same |
| 6 | Pass. Requests held. A press, then `c 2 + / ArrowUp`: `data-selected`, `data-compare`, `data-layer` and `data-s` are unchanged, the search field does not have the focus and no drawer shows. Released: the drawer shows | same |
| 7 | Pass. Held, a press, `Esc`, released: after 1 s there is no drawer, `data-compare` is 20604 and the focus is on the rail's button | same |
| 8 | Pass. `maxLength` is 80; typing 100 characters leaves 80 | same |
| 9 | Pass. "Share this region" on `/?r=11703`. On `/?r=11703&vs=20604`: "Share this comparison", and no "Share this region" button anywhere on the page | same |
| 10 | Pass, on the phone project. "Panel at half height" at load. After each of three taps on the grabber, the description matches `data-sheet`, and all three heights are seen | same |
| 11 | Pass: details under "Finish line" and "Review gate" | — |

**Planted faults** (each run once on a build, then the files were put back and checked with `grep`):
- Leaving out `receiptsCode = null` in the failure branch: row 5's second press shows no drawer. This also shows that Turbopack's loader asks again on a second `import()`, so the retry comes from our code.
- Leaving out the reduced-motion branch's `writeUrl()`: the `review:` test fails.

**Earlier tests edited:** none (ruling 8).

**`e2e/map.spec.ts:249`** (4.2a's row 6, it counts rewrites of the address), run alone four times on each project: 4 out of 4 passed before the change and 4 out of 4 after. That test never does a search's fly, so ruling 2's change does not reach it. In both full runs, `e2e/panel.spec.ts:244` passed too.

## Finish line (5.1b's), run twice, the second after the review fixes

- **Every step exit 0, both runs:** `npm ci`, `format:check`, `lint`, `typecheck`, `test` (380 unit tests), `build`, `test:e2e` (second run: 295 passed, 219 skipped by project, 0 failed; first run: 294 and 218, before the `review:` test), `size`, `perf` (12 passed), `shots` (48 passed).
- **Pictures that changed:** none. After `shots`, `git status` shows no change under `reports/` in either run. The usual one-pixel "money" picture did not appear.
- **First load:** 177.6 KB gzipped for `/` and `/r/sydney-inner-city` (was 177.4; limit 200; 217.1 KB with the `nomodule` polyfills).
- **Size:** `out/` is 114 MB (unchanged).
- **Perf:** desktop fly to 11703: p95 7.0 ms, longest frame 7.9 ms (first run: 4.9 and 8.4). Phone fly (CPU ÷4): p95 37.8 ms in the first run. All within the gates.

## Review gate (task 4)

One independent read of the diff against rulings 1 to 8 and the rows (spec, quality, security), plus `tsc` and `eslint`. It found nothing high.

- **Medium, settled:** "the retry depends on the bundler". Row 5 passes, and the planted fault above shows the second `import()` reaches the network.
- **Low, fixed:**
  1. The key guard could come off before the drawer existed, if the code arrived before the site files. `receiptsLoading` now also waits for `data`.
  2. Ruling 2 under reduced motion had no test. The `review:` test was added and its fault planted.
  3. `SHEET_DESCRIPTIONS` sat between two related grabber constants. It now sits after them.
- **Low, left:**
  - Row 6's `ArrowUp` cannot fail. With the focus on the rail's button (ruling 1) and a comparison open (5.1e), the arrow is ignored even without the guard. The row follows the ticket word for word. `c`, `2`, `+` and `/` each fail without the guard. A retro rule is proposed.
  - While the code loads, the guard stops every key, not only the map's keys: a focused control's own `onKeyDown` handlers are stopped too. Nothing but `Esc` is prevented, so typing and the browser's keys still work, and `openReceipts` has already closed the search list, the menu and the legend card. Ruling 4 says the map's keys must not reach the map; it does not say other handlers must still get them.
- **Security:** no new dependency and no new network request (the drawer's chunk is the one it was). No new HTML injection. The address is still written only through `writeAddress`.

## Fable's check of the build (the planning session, on `cd7b2a6`)

Its scripts are outside the repository, in `p5-check-scripts/fable-5.3b/` (`measure.mjs`, `edges.mjs`, a `README.md`). They were written from the ticket before the build handed off.

- **The diff was read** against rulings 1 to 8. The code matches the ticket.
- **Fourteen checks pass on a fresh build** of the committed code. Nine of them failed on a copy of the site built before any 5.3b code, one for each fault this ticket fixes; the other five guard what must not change (the other keys from the body, a click on the map, the arrows while comparing).
- **Edges the rows do not name** (ruling 9 lists them): a fly that is stopped or has a layer chosen during it; reduced motion; the drawer opened by the address, by the badge note's link, pressed twice while loading, and pressed offline then online. All hold.
- **The finish line was run again:** every step exit 0. 380 unit tests; e2e 295 passed, 219 skipped by project, 0 failed; first load 177.6 KB; perf 12 passed; `shots` 48 passed and no picture changed. Neither unsteady earlier test failed this time.
- **One cost of ruling 1, for Renzo to know:** on a page opened cold, the arrow keys do nothing until the map has the focus (a click on it, or seven presses of `Tab`). Before, they moved the selection at once.

## Not verified

- A screen reader reading the new names and the grabber's description: only Playwright's accessibility tree was checked.
- Safari, Firefox, and a real phone. Ruling 4's guard was checked only in Chromium.
- A key arriving between the click on Data & Sources and React's first effect pass. This relies on React running a click's effects synchronously.

## Tier-tagged open items

- **Opus-ready:** **5.3c**, once 5.3b is merged (it shares `Panel.tsx` and `HexMap.tsx`).
- **Still-needs-Fable:**
  - After 5.3b is merged, re-read 5.3c's "where to look" notes against `main`. `HexMap.tsx` no longer has `lazy`/`Suspense`; the drawer renders only once its code (`Receipts` state) is in. `Panel.tsx`'s grabber has a hidden `<span>` inside it.
  - 5.3c's check, then Phase 6's readiness pass.
- **Renzo-only:**
  - Say the word to push `p5/5.3b-keys` and open its pull request; then merge it.
  - Ruling 1's cost on a cold page (ruling 9): yours to overrule.
  - "Edited to April 2026" inside Tumut's badge note.
  - Whether the unsteady earlier tests, and the unsteady scrolled picture, go on Phase 6's readiness list.
  - The share cards carry no periods.
  - The two "left unless" pictures in `reports/fidelity/`.
  - The three things in 5.1f.
  - The older list in `docs/handoff-archive/2026-12-03-after-5.1f.md`.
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
  - `out/` at 114 MB (6.1)
- **Removed from Phase 6:** 5.2a's ruling 10 left two things for Phase 6 (5.2d's findings 4 and 5). They are fixed here.

## Phase 5 → 6 gate

5.1a to 5.2d and 5.3a are merged. **Still open:** 5.3b (built and checked, waiting for Renzo's push) and 5.3c.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

## Next session

5.3b's pull request on Renzo's word, and Renzo merges it. Then Fable re-reads 5.3c's notes against `main`, and 5.3c is built. 5.3b changes no touch behaviour, so it needs no phone check.

- **Resume prompt for planning:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part (`docs/handoff-archive/2026-12-03-after-5.1f.md`). You are the planning session. 5.3b is built and checked on p5/5.3b-keys: follow 'Next session'."
- **Resume prompt for 5.3c** (after 5.3b is merged and Fable has re-read its notes): "Read HANDOFF.md in the OzCiv repository, then session 5.3c in docs/PHASES.md and its kickoff. You are the build session for 5.3c. Follow the kickoff."

## Gotchas found this session

- Python's text-mode `open(p, "w")` on Windows writes CRLF, and `format:check` then fails. Use the Edit tool, or `newline="\n"`.
- To fail or hold "the drawer's code" in Playwright without naming the file, route `**/*.js` after `data-ready`: every script of the first load has arrived by then. `receipts.spec.ts`'s `review:` test does the same.
- Turbopack's chunk loader does not remember a failed chunk: a second `import()` asks the network again. Only our own cached promise had to be forgotten.
