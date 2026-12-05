# HANDOFF — 2026-12-06 — after session 6.3a-2 (Safari's double requests, a large tablet's canvas and a failed load's keys; built and checked by Fable; in a pull request for Renzo to merge)

## State now

- **6.3a-2 is built** on `p6/6.3a-2-safari`, cut from `main` at `e3bfb31` and committed. Fable has checked it with its own script (below). Pushed on Renzo's word, and its pull request is open; Renzo merges it. The previous hand-off is `docs/handoff-archive/2026-12-06-after-6.3a-1.md`.
- **Rows 1 to 9 are green, and Fable's check passes** (below). The build's own Lighthouse run was on a busy PC and is not counted; Fable's, on a quiet PC, is.
- **What changed:**
  - **Ruling 1.** `MapPage.tsx` no longer calls `preload`. It renders one inline `<script>` before `HexMap`, with text from `earlyScript()` in `data.ts`. That text is built from `FIRST_STAGE` and `EARLY_KEY` alone, with `<` escaped. The script `fetch`es the seven first-stage files in order and keeps each promise on `window.__ozcivEarly`, by address, with a `catch` attached.
  - **Ruling 2.** By default `loadFirstStage` gets each file through `takeEarly(url, record, fetch)`: it takes the waiting promise and deletes it, or else calls `fetch`. `loadRest` is unchanged.
  - **Ruling 3.** The built `/` and `/r/sydney-inner-city` have no `preload` link and no `:HL[` hint for `/data/`. `/regions`, `/about` and `/404` have no early script.
  - **Ruling 4.** `backingScale(css, density, coarse)` and `backingPixels` are in `camera.ts`. The controller's `measure()` takes one scale from the base canvas's CSS size and `matchMedia("(pointer: coarse)")`, and uses it for all three canvases. The fade's copy is still made from the base's own size. At 1,024 × 1,366, density 2, with touch, the base is 3,615 × 4,639 (16,769,985 px), down from 4,096 × 5,256.
  - **Ruling 5.** `failLoad` closes the drawer even when `receiptsRef` has not caught up (`else setReceipts(null)`).
- No data changed: nothing under `public/data/`, `scripts/`, `data/` or `data/frozen/`. No dependency was added.

## Rows: red, then green

| Row | Test | Red (before the code) | Green |
| --- | --- | --- | --- |
| 1 | `e2e/load.spec.ts` "6.3a-2 row 1" (`/`, Sydney) | 2 failed on `main`'s build ("preload links served") | pass |
| 2 | `src/lib/data.test.ts` "6.3a-2 row 2" (3 tests) | 3 failed (`takeEarly` missing; the rejected case asserts the early promise was taken, so it cannot pass through a failed `fetch`) | pass |
| 3 | `e2e/load.spec.ts` "6.3a-2 row 3" (`/`, Sydney) | Passed on `main`, where the preloads ask from the head. Run red on a build with the `preload` call removed and no early script: 2 failed (no file asked for) | pass |
| 4 | `e2e/load.spec.ts` "6.3a-2 row 4" (`/regions`, `/about`, `/no-such-page`) | A guard: passed on `main`. It fails only if the script is in the shared layout | pass |
| 5 | `camera.test.ts` "6.3a-2 row 5" (3 tests) | 3 failed (`backingScale` missing) | pass |
| 6 | `camera.test.ts` "6.3a-2 row 6" | failed | pass |
| 7 | `e2e/backing-scale.spec.ts` "6.3a-2 row 7" (tablet; desktop) | The tablet case failed on `main`'s build ("at load: 4096 × 5256"). The 1,440 × 900 desktop case passed, as a guard should | pass |
| 8 | `e2e/load.spec.ts` "6.3a-2 row 8" (`/?sources=1`, `/`) | `/?sources=1` failed (the search field never took focus). `/` passed, as the row says it does today | pass |
| 9 | The hand-off (below) | — | pass (Lighthouse counted in Fable's check) |

- **Why rows 1, 4, 7 and 8 ran red against `main`'s build.** `next build` type-checks the test files, so this branch's red build could not compile. `out/` was then still the 07:28 build of `3210817`, the same code as `main`; the commits after it touch documents only.
- **An extra test.** `src/lib/early-script.test.ts` runs the script text against a fake `window` and `fetch`. It checks the seven addresses in order, the record's keys, that each kept value is the promise `fetch` returned, and that each has a handler. It is ruling 1's test, not a row's.

## Finish line (shared ruling 1), each exit code, on the final tree

`npm ci` 0 · `format:check` 0 · `lint` 0 · `typecheck` 0 · `test` 0 (483 passed) · `build` 0 · `test:e2e` 0 (408 passed, 328 skipped) · `size` 0 (first load 179.0 KB of 200, was 178.9; first stage 67.5 KB) · `perf` 0 (12 passed, 2 skipped) · `shots` 0 (48 passed; `git status --porcelain reports/` empty). No other browser script was running.

## Fable's check, 2026-12-06

Made with Fable's own script (`p6-check-scripts/fable-6.3a-2/`, written from the ticket before the build handed off), on `b78e1c8`, with nothing else running in a browser.

- **123 checks, all pass, in Chromium 159, Firefox 159 and WebKit 27.2.** Against the site built from `main`, the same script fails 23.
  - **On the files:** none of the 341 map pages holds a preload link or a payload hint for a data file. Each holds one early script: the seven first-stage addresses in order, none of the other three. The text of every map page equals the site built before. `/regions`, `/about` and the 404 page hold no early script.
  - **In each engine:** on `/` and `/r/sydney-inner-city` the ten data files are each asked for once, and the console is quiet for four seconds. In WebKit that was 17 requests for 10 files, with seven warnings. With the site's script held back, the seven are asked for and the other three are not. The other pages ask for no data file. A first-stage file that fails gives the failed page; a slow one is asked for once.
  - **A failed load with `?sources=1`:** no drawer, and `/` puts the focus in the search field, in each engine.
  - **The canvas:** at 1,024 × 1,366 and at 1,366 × 1,024, density 2, with touch, the largest canvas is 16,769,985 and 16,771,605 pixels (it was 21,528,576 and 18,569,088), the three canvases share one scale, a tap selects a region, and the limit holds through a layer change. At 834 × 1,194 and 390 × 844 with touch, and at 1,440 × 900 and 2,560 × 1,440 without, every canvas is the size it was, and in Chromium the drawing is the same to the pixel.
- **The finish line, run again by Fable:** all ten exit 0 (`test:e2e` 408 passed; `perf` 12 passed; `shots` 48 passed and no picture changed). `npm audit`, with and without development tools: nothing. The frozen hashes are unchanged.
- **Lighthouse, counted.** Renzo had Fable stop the two stuck language servers; a five-second sample then showed no process over a fifth of a core. `npm run lighthouse` exited 0:

| Page | 6.1d, quiet PC | 6.3a-2, quiet PC | Largest paint, phone | Blocking | Ordinary line |
| --- | --- | --- | --- | --- | --- |
| `/` | 96 | 95 (95, 96, 94, 96, 95) | 2,738 ms | 103 ms | 891 ms |
| `/r/sydney-inner-city` | 95 | 95 (95, 94, 94, 95, 95) | 2,874 ms | 103 ms | 990 ms |
| `/regions` | 99 | 95 (97, 91, 95, 98, 95) | 1,351 ms | 262 ms | 482 ms |
| `/about` | 100 | 100 | 752 ms | 32 ms | 301 ms |

  - Accessibility is 100 on every page in every run.
  - `/regions` reads 95 against 99. The page and the seven scripts it loads are the same bytes as on `main`, so the difference is the PC's from run to run, not this ticket's.
- **The diff** reads as the rulings say. No new test asserts a size that depends on the font.
- **Seen in pictures by Fable:** the map on the large tablet, upright and sideways, in Chromium and WebKit. It draws whole; hexes and names are a little softer than at double density and read well.
- **The mechanical choices** below stand.
- **The trackpad question is ruled: `(pointer: coarse)` stays.** `(any-pointer: coarse)` would also cap every laptop with a touch screen, which loses sharpness there for no gain. An iPad on iPadOS 17 or earlier whose primary pointer reads fine would keep today's fault; whether any does is not verified, and goes with Renzo's iPad check in 6.3 part d.
- **Not checked by Fable:** a real iPad; the real host.

## Earlier tests changed (only those the ticket names)

- `e2e/load.spec.ts`: row 10's two tests are replaced by rows 1, 3 and 4. `fetchPreloads` also returns the HTML, and the header comment names ruling 1 in place of the preloads.
- `e2e/first-second.spec.ts`: one comment reworded (the early script, not the preloads). The code is unchanged.
- `src/lib/data.test.ts`: row 2 added, nothing else.
- `git grep -n preload -- e2e src tests`: nothing else. No other earlier test failed.

## Mechanical choices made here (Fable may overrule)

- **The record's name** is `window.__ozcivEarly` (`EARLY_KEY`). The script sits inside the app's box, before `HexMap`, and is computed once at module load.
- **No `try` in the script.** A browser without `fetch` throws there, and the page's own `fetch` fails as it would today.
- **The scale.** On a coarse pointer, if `min(2, density)` would not fit, the scale starts at the square root of the limit over the area. While the rounded canvas is still over the limit, it steps down one backing pixel on the longer side at a time.
- **Ruling 5's `else` branch moves no focus.** Nothing was focused by the drawer.
- **Row 7** changes the layer with the `2` key, because at 1,024 px with a region selected the rail is hidden. It checks the canvases just after the press: a probe saw the fade's copy among them, at 3,615 × 4,639. It checks them again once the copy has gone.
- **Row 8** sits in `load.spec.ts`, beside 6.1d's failure rows.

## Review and security (run on the diff before the hand-off)

- **Security:** no Critical, Warning or Info to fix. The script's text comes from constants only and reads no URL, storage or data. `<` is escaped. A planted record goes through the same checks as a `fetch` would.
- **Spec:** no gap. The early-script test was moved out of `data.test.ts` (the ticket allows only row 2 there). Row 7 now reads all canvases, as worded, not only the shown ones.
- **Quality:**
  - **Fixed:** the early-script test checks each kept value is the promise `fetch` returned; the new test file is committed; row 7's label says what it checks; row 4's comment.
  - **Left, for Renzo (a device):** total canvas memory on a large iPad. The base and names canvases can each be about 64 MiB at the cap, and a third during a fade. Safari also has a budget for all canvases together, which the per-canvas cap does not address. This goes with 6.3 part d's iPad check.
  - **Left, and ruled by Fable (above):** an iPad with a trackpad may report a fine primary pointer and then gets no cap. Not verified.
  - **Info:** the single-request rows run in Chromium only, which reused a preload anyway. Fable's check counts the requests in WebKit and Firefox. A soft navigation would not run the script (React does not run a script it creates); the loader then falls back to `fetch`. Nothing in `src` uses `next/link` today. `pageEarly` reads `window` through a cast.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked with `sha256sum` on 2026-12-06 after the finish line. They equal the previous hand-off's.

## Next session

- Renzo merges the pull request of `p6/6.3a-2-safari`.
- Then **6.3a-4** (Opus, effort low), from `main` after the merge: the yields strip, lined up. Renzo saw Gold and Science sitting 6 px lower than the other four yields; Fable measured the cause and cut the ticket in this branch (`docs/PHASES.md`).
- Then **6.3a-3** (Opus, effort medium; needs `data/raw/`, so this PC), from `main` after 6.3a-4 is merged.

## Tier-tagged open items

- **Still-needs-Fable:** nothing from this ticket. Fable's check of 6.3a-4 and of 6.3a-3, when each is built.
- **Opus-ready:** 6.3a-4, then 6.3a-3. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** the merge of this branch's pull request; the iPad check in 6.3 part d, now with total canvas memory in mind; everything carried in the archived hand-off's Renzo-only list, unchanged.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-1 merged | Pass | `main` at `e3bfb31` (pull request 62) |
| 6.3a-2 | **Built and checked by Fable; rows 1 to 9 green** | This branch; the finish line and Fable's check above |
| 6.3a-4 | Cut, not built | `docs/PHASES.md` |
| 6.3a-3 | Not built | |
| 6.3 parts b, c, d; 6.4 | Not run | |

## What was not verified

- A real iPad: the canvas limit, total canvas memory, and what its primary pointer reads with a trackpad.
- The real host.

## Gotchas found this session

- **The Bash tool collapses `\\` to `\` in a command,** even inside a quoted heredoc. A `"\\b"` written into a file by an inline script became a backspace character. Write backslashes with the Write or Edit tools. Logged in `~/.claude/papercuts.md`.
- **Language servers hold processor cores again:** two `tsserver.js` processes ran at a full core each through this session. Stop them before a Lighthouse run.
- **At 1,024 × 1,366 with a region selected, no layer button was visible** (the rail is hidden; no chip matched `:visible`). The number keys change the layer in any layout.
