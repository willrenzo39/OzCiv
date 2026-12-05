# HANDOFF — 2026-12-06 — after session 6.3a-2 (Safari's double requests, a large tablet's canvas and a failed load's keys; built, waiting for Fable's check)

## State now

- **6.3a-2 is built** on `p6/6.3a-2-safari`, cut from `main` at `e3bfb31` and committed. Nothing is pushed. Fable checks it with its own script before any pull request, and the push waits for Renzo. The previous hand-off is `docs/handoff-archive/2026-12-06-after-6.3a-1.md`.
- **Rows 1 to 8 are green.** Row 9: the finish line passes and `shots` changed no picture. `npm run lighthouse` exits 0, but **that run does not count**: two language servers each held a processor core throughout (see "Lighthouse" below).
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
| 9 | The hand-off (below) | — | finish line pass; Lighthouse run not counted |

- **Why rows 1, 4, 7 and 8 ran red against `main`'s build.** `next build` type-checks the test files, so this branch's red build could not compile. `out/` was then still the 07:28 build of `3210817`, the same code as `main`; the commits after it touch documents only.
- **An extra test.** `src/lib/early-script.test.ts` runs the script text against a fake `window` and `fetch`. It checks the seven addresses in order, the record's keys, that each kept value is the promise `fetch` returned, and that each has a handler. It is ruling 1's test, not a row's.

## Finish line (shared ruling 1), each exit code, on the final tree

`npm ci` 0 · `format:check` 0 · `lint` 0 · `typecheck` 0 · `test` 0 (483 passed) · `build` 0 · `test:e2e` 0 (408 passed, 328 skipped) · `size` 0 (first load 179.0 KB of 200, was 178.9; first stage 67.5 KB) · `perf` 0 (12 passed, 2 skipped) · `shots` 0 (48 passed; `git status --porcelain reports/` empty). No other browser script was running.

## Lighthouse (run, not counted)

Before the run, each process's processor time was sampled over five seconds. Two `tsserver.js` processes on this repository each held a full core: one under a `typescript-language-server` started at 07:10, one under another started at 08:14 (likely this session's). They still held a core after 60 s, and again after the final finish line. The brief says to say so and not count the run, so the processes were left alone.

| Page | 6.1d, quiet PC (Fable) | 6.3a-2, busy PC (this run) | Largest paint, phone | Blocking | Ordinary line |
| --- | --- | --- | --- | --- | --- |
| `/` | 96 | 94 (95, 95, 94, 94, 91) | 2,777 ms | 166 ms | 903 ms |
| `/r/sydney-inner-city` | 95 | 94 (94, 95, 94, 94, 93) | 2,901 ms | 116 ms | 1,003 ms |
| `/regions` | 99 | 93 (89, 99, 98, 93, 89) | 1,352 ms | 321 ms | 482 ms |
| `/about` | 100 | 100 | 751 ms | 37 ms | 301 ms |

- Accessibility was 100 on every page in every run. The command exited 0.
- `/regions` is a page this ticket does not touch, and its blocking time (321 ms against 123 ms) is the PC's. The command was run on the final code; only test files changed after it.
- **A counted run needs a quiet PC.** That is Fable's check, or Renzo's after the language servers are stopped.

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
  - **Left, for Fable (the ruling's scope):** an iPad with a trackpad may report a fine primary pointer and then gets no cap. Not verified.
  - **Info:** the single-request rows run in Chromium only, which reused a preload anyway. Fable's check counts the requests in WebKit and Firefox. A soft navigation would not run the script (React does not run a script it creates); the loader then falls back to `fetch`. Nothing in `src` uses `next/link` today. `pageEarly` reads `window` through a cast.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked with `sha256sum` on 2026-12-06 after the finish line. They equal the previous hand-off's.

## Next session

- **Fable's check of 6.3a-2,** with its own script and on a quiet PC: Firefox and WebKit request counts, and a counted `npm run lighthouse`.
- Then Renzo's word to push `p6/6.3a-2-safari` and open its pull request; Renzo merges.
- Then **6.3a-3** (Opus, effort medium; needs `data/raw/`, so this PC), from `main` after the merge.

## Tier-tagged open items

- **Still-needs-Fable:** the check of 6.3a-2; whether an iPad reporting a fine pointer (a trackpad) needs the cap too.
- **Opus-ready:** 6.3a-3. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** the push and merge of this branch; the iPad check in 6.3 part d, now with total canvas memory in mind; everything carried in the archived hand-off's Renzo-only list, unchanged.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-1 merged | Pass | `main` at `e3bfb31` (pull request 62) |
| 6.3a-2 | **Built; rows 1 to 8 green; finish line passes; Lighthouse not counted (busy PC)** | This branch |
| 6.3a-3 | Not built | |
| 6.3 parts b, c, d; 6.4 | Not run | |

## What was not verified

- Firefox and WebKit: the double request (B1) and the canvas limit (B2) were not tested in either here.
- A counted Lighthouse run on a quiet PC.
- A real iPad: the canvas limit and total canvas memory.

## Gotchas found this session

- **The Bash tool collapses `\\` to `\` in a command,** even inside a quoted heredoc. A `"\\b"` written into a file by an inline script became a backspace character. Write backslashes with the Write or Edit tools. Logged in `~/.claude/papercuts.md`.
- **Language servers hold processor cores again:** two `tsserver.js` processes ran at a full core each through this session. Stop them before a Lighthouse run.
- **At 1,024 × 1,366 with a region selected, no layer button was visible** (the rail is hidden; no chip matched `:visible`). The number keys change the layer in any layout.
