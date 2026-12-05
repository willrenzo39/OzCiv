# HANDOFF — 2026-12-05 — after session 6.1b (merged); 6.1c is next

## State now

- **6.1b is merged** (pull request 58, `f8c3c5e` on `main`). CI passed on it (Site 8 min 12 s), the rewritten URL test included, so the item "not verified here" below is now verified.
- **6.1c is next**, on `p6/6.1c-headers-and-address`, which Fable cut from `main` with one documents-only commit (ruling 7's count of advisories). Before the build Fable served the built site with ruling 1's headers: on ten journeys at 1,440 × 900 and 390 × 844 the policy refused nothing and no request left the origin (`p6-check-scripts\fable-6.1c\measure.mjs csp`).
- **Fable's check, 2026-12-05: nothing to fix.** Made with Fable's own scripts on commit `41fe66a`, one at a time (`p6-check-scripts\fable-6.1b\`, with a README and the logs).
  - The finish line: all ten exit 0 (368 e2e passed, 177.9 KB of 200, `shots` wrote no changed picture).
  - Ruling 3: both tests 40 of 40 on each project, at 6 workers and again at 16.
  - The pictures: 0 of 5 quiet runs and 0 of 3 under 16 busy loops changed one. The same load on `main`'s picture test and pictures changed one or two in 2 of 2 runs, so the load is a real one.
  - Ruling 8: in each re-taken picture every changed pixel is in the panel's columns, and the old row r equals the new row r + 8 over every row of the changed box (`shift.mjs`, no browser).
  - Rulings 5 and 6: all of Fable's probes pass, written before the build; 17 failed on the code before.
  - Row 7: all 345 pages read the same as on the site built before the ticket, the 351 data, image and card files are the same byte for byte, and 32 pages opened in a browser read the same word for word. The only numbers below zero in the site's data are the 19 five-year growths, and none rounds differently where the site rounds it.
  - **Not verified here:** the rewritten URL test on CI's machine. Its timing clause (each rewrite at least the settle after the last move) has only run on this PC; CI's run on the pull request is the check.
- **Logs:** `side-session-notes/local_8e27c7c5-…/6.1b-logs/` (outside the repository). The scripts used to measure are in the same folder: `measure8.py` (ruling 8) and `burn.js` (the load).
- **Ruling 3's counts.** "Before" is on the test as it was, on the site as it is. Each run is 40 repeats on each project.

| Test | `--workers=6` | `--workers=12` | `--workers=16` | After the fix, at 16 |
|---|---|---|---|---|
| `map.spec.ts` "acceptance row 6: the view in the URL" | 80 of 80 pass | 80 of 80 | **2 failed** (desktop) | **80 of 80** on the final state (also 80 of 80 at 6 workers) |
| `panel.spec.ts` "acceptance row 2: the map's focus ring is painted" (desktop; the phone skips it) | 40 of 40 | 40 of 40 | **1 failed** (a 30 s timeout) | **40 of 40** on the final state (also 40 of 40 at 6 workers) |

- **The races.** All three were in the tests, not the site, so ruling 2's stop did not apply.
  - **The view in the URL.**
    - The test allowed at most two `replaceState` calls for one drag.
    - Under load, Playwright's twenty moves came more than the 120 ms settle apart (a timeline showed gaps of 125 to 165 ms). The map then settled, as it is meant to, and wrote the address in the middle of the drag.
    - Next.js calls `replaceState` once more after each of the map's, with the same address. So one settle counts twice, and the failing runs counted 6.
    - The poll `toContain("v=")` passed at once, because the wheel had already written a `v`.
  - **The fix to the URL test.**
    - It waits until `v` in the URL is the view the map shows.
    - It counts only rewrites that change the address.
    - It asserts three things:
      - there is at least one;
      - each comes when the pointer has been still for the settle (`MOTION.settle`, less 1 ms);
      - there are no more than 1 plus the drag's pauses of the settle or longer, timed in the page.
    - On a quiet PC that last bound is 1, as six runs showed.
    - The fixed cap of 2 is now a bound that grows with pauses measured in the page; the stillness check carries "not once a frame" (planted fault B). **Fable read ruling 2 as allowing this** and wrote the reading into the ticket; Renzo can overrule it.
  - **The focus ring.**
    - The test ran past its 30 s. `seaInArea` asked the page four questions for each point it tried, and at `?v=4.00,106.09,14.00` it tries hundreds.
    - It now reads the view once and tries the points with `screenToMap` and `hexAtPoint`, which is what `hexUnder` does.
    - Alone, the test went from 5.0 s to 0.6 s; at 16 workers the run took 17 s where it took 53 s.
  - **The picture (ruling 8).**
    - `shots.spec.ts` worked out its scroll from the heading's box while `rise` held the section 8 px low.
    - It now waits for the panel's animations to finish (`getAnimations().finished`). An animation that never ends is filtered out, and one that is cancelled counts as finished, so the wait cannot hang or throw.
- **Ruling 3's picture runs:**

| | Before the fix | After the fix (pictures re-taken) |
|---|---|---|
| Quiet, `npm run shots` × 5 | 0 of 5 changed a picture | **0 of 5** changed a picture |
| 16 busy CPU loops (`burn.js`), × 3 | 3 of 3 changed `1024x768-sydney-money` and `1440x900-sydney-money` (3 px from the committed ones) | **0 of 3** changed a picture |

- **Ruling 8's three pictures, how the "8 px and nothing else" was measured** (`measure8.py`, output in `measure8.log`).
  - The body's box was read from the page once the panel's animations had finished: at 1,440 × 900 `x 1038–1440, y 154.64–838`; at 1,024 × 768 `x 622–1024, y 154.64–706`; Christmas Island `y 135.14–838`.
  - The row its fractional top sits in counts as body.
  - In all three pictures, 0 pixels differ outside the body.
  - Inside it, the old picture's row r equals the new picture's row r + 8 exactly, RGBA: 0 pixels differ. The new picture's top 8 rows are what the smaller scroll uncovers.
  - At shifts of 7 and 9 px, 34,000 to 42,500 pixels differ.
- **Why `390x844-sydney-full-money` does not change.** Its test presses the grabber and then waits 400 ms (a wait already there) before the scroll. That is past `rise`, which ends 400 ms after the panel shows (a 120 ms delay plus 280 ms). So its scroll was already worked out on the settled section. With the new wait it is the same; the re-take did not change it.
- **Row 4, planted faults** (`plant-*.log`). Each was planted in `src/`, built, run red, and removed. `git diff main -- src` shows only `src/lib/format.ts` and the new test.
  - **A: the address not rewritten after a drag.** `writeUrl` returned once a drag had moved the map. The URL test went red on both projects: "v in the URL is the view shown, Expected: true, Received: false".
  - **B: the address rewritten on every move.** `writeUrl` was called in `setView`. Red on both projects: "ms the pointer had been still at each rewrite: 0.4, 0.5, 0.5 … (20 rewrites); 0 pauses in the drag".
  - **C: the ring's colour.** `border-accent` was changed to `border-ink`. Red: "channel 0 of rgb(28, 26, 23) against rgb(226, 171, 69), Expected ≤ 3, Received 198".
- **Row 5, `yieldButton`.** It is now `panel(page).locator(".sheet-yields").getByRole(…)`, the form in `periods.spec.ts`. On `/?r=12103` (Science Campus) the old locator matched 2 buttons for "Science" and the new one matches 1.
- **Rulings 5 and 6** (`src/lib/format.ts`, tests in `src/lib/format-negative.test.ts`, written first).
  - Red first: 19 of 24 failed (`red-format.log`).
  - `roundHalfUp` rounds a negative as its size, so a half goes away from zero in both branches.
  - One wrapper, `signed`, writes every case of `formatAs` and `formatValue` except `signed_pct1`, which keeps its own sign. It writes U+2212 before the size's text, so "−$1,682". If that text has no digit 1 to 9, there is no sign.
  - Ruling 6's two exceptions are kept:
    - A negative `money` is unscaled: "−$1,500,000", tested.
    - `density` of a negative whose rounded size is below 1 is `NaN` as before.
  - A negative `density` of 1 or more now gets the sign ("−151"). Before, it was "NaN".
  - The boundary is by the rounded figure, as the positive side's is: −0.996 is "−1.0".
  - All 404 unit tests pass; no earlier test was edited.
- **Reading back (ruling 6).** I searched `src` for `Number(`, `parseFloat(` and `parseInt(`, and the tests for text read back as a number. Nothing reads a format's output back:
  - The three `Number(y.number)` reads (`Yields.tsx`, `CompareView.tsx`, `share/card.tsx`) are the known ones.
  - The rest read data, CSS or keys: `layers.ts` key, `names.ts`/`search.ts` population, `sentence.ts` a badge threshold from the config, `sharemap.ts`, `LayerChips.tsx` padding, `colour.ts`.
- **Row 7, no figure on the site changed.**
  - I built the site before and after rulings 5 and 6 and compared.
  - All 345 HTML pages give the same visible text, with scripts and tags stripped.
  - All 351 other files (data, share cards, images) are byte for byte the same (`out-compare.log`).
  - The only negative values in the site files are `population_growth_5y` (18 regions and the national minimum), which is written with `signed_pct1`, unchanged.
- **Finish line** (shared ruling 1), on commit `456181a`, nothing else running: all ten exit 0 (`finish-codes.txt`). `test:e2e` 368 passed, 292 skipped; `size` 177.9 KB of 200; `perf` 12 passed, 2 skipped; `shots` 48 passed and wrote no changed picture. Ruling 3's runs were then made on that build (`final-ruling3-summary.txt`). The commit after it holds documents only.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked on 2026-12-05 with `sha256sum`; unchanged.

## Next session

- **6.1c** (Opus-ready; the build session is started on Renzo's word), then **6.1d**, each from `main` after the one before is merged and on Renzo's word.
- Resume prompt for planning: "Read HANDOFF.md in the OzCiv repository. You are the planning session. 6.1b is built on `p6/6.1b-steady-tests` and checked; on Renzo's word push it and open its pull request, then 6.1c."

## Tier-tagged open items

- **Opus-ready:** **6.1c** Response headers, the sitemap and the site's address; **6.1d** The load on a slow phone (effort high).
- **Still-needs-Fable:**
  - Fable's own, and Renzo can overrule each: ruling 8 (three pictures re-taken), ruling 6 as amended ("−$1,682"), and the reading of ruling 2 for the URL test's bound.
  - **6.2, the end-to-end audit**, after 6.1.
- **Renzo-only:**
  - Everything listed in the archived hand-off, `docs/handoff-archive/2026-12-05-after-6.1a-merge.md`, "Renzo-only", items 2 to 6, is unchanged.
- **Left, low** (from the review, below).

## Gate status

| Check | Result | Evidence |
| --- | --- | --- |
| 6.1b row 1, the view in the URL | pass: 2 of 80 failed before, at 16 workers; 80 of 80 after | `before-url-*.log`, `after-url-*.log` |
| 6.1b row 2, the focus ring | pass: 1 of 40 failed before, at 16 workers; 40 of 40 after; no timeout changed | `before-ring-*.log`, `after-ring-*.log` |
| 6.1b row 3, the picture | pass: five quiet runs and three under load change nothing (before: 0 of 5 quiet, 3 of 3 under load) | `before-shots-*`, `load-shots-*`, `after-*shots*` logs |
| 6.1b row 4, the tests still test | pass: three faults, each red, each removed | `plant-A.log`, `plant-B.log`, `plant-C.log` |
| 6.1b row 5, `yieldButton` | pass; its three tests pass in the full run | `e2e/panel.spec.ts` |
| 6.1b row 6, negatives | pass; red first | `red-format.log`, `green-unit.log` |
| 6.1b row 7, hand-off | pass: finish line, ruling 8's three pictures committed and no other, review listed below | this file |
| Phase 5 → 6 gate; PLAN §13.4 | unchanged from the archived hand-off | `docs/handoff-archive/2026-12-05-after-6.1a-merge.md` |

## Review (6.1b)

Three read-only reviewers: quality, security and the spec.

- **Security:** nothing found.
- **Fixed:**
  - Two doc comments stacked on `seaInArea`.
  - `animationsDone` now treats a cancelled animation as finished.
  - Helper names `valueOf` and `asOf` became `unsignedValue` and `unsignedAs`.
  - A test now pins the negative `money` that is not scaled.
- **Left, low:**
  - `density` of a negative below 1 writes "NaN". Ruling 6 keeps it, and no such figure exists.
  - `−Infinity` gets no sign; no such figure exists.
  - `sentence.ts` and `standing.ts` write a few numbers with `toFixed` outside `formatAs`, so a negative there would get a hyphen. They are outside ruling 6's scope ("every case of `formatAs` and of `formatValue`"), and row 7's comparison shows no text changed.
  - `roundHalfUp` of a small negative returns −0, which prints as "0".
  - `seaInArea` reads the view once. The old code's last read was also before its click, so nothing is lost; if the map moved after `openMap`, both would miss it.
  - On the phone, `pauses` relies on `buttons` being 1 on a touch pointermove. Not checked; 40 of 40 phone runs pass at 16 workers.
- **Rejected:** none.

## Gotchas found this session

- **Next.js calls `history.replaceState` again after every call the site makes**, with the same address. Count a page's rewrites by the address changing.
- **A finished CSS animation with `fill: both` stays in `getAnimations()`.** Wait on `.finished`, not on the list being empty.
- **Under 16 workers, Playwright's mouse steps come 100+ ms apart**, so a timer of 120 ms can fire in the middle of a "continuous" drag.
- **A test that is fast alone can be one that times out under load** when it makes hundreds of page round trips; do the arithmetic in the test.
- **A shell command holding `-value` in a heredoc tripped the removal guard;** writing the script to a file with Write and running it worked.
