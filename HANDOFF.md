# HANDOFF — 2026-12-05 — after session 6.1d (built, checked by Fable; Lighthouse to be re-read)

## State now

- **6.1d is built and checked** on `p6/6.1d-load`: code in `b01797a`, ruling 12 in `0dc97b7`, the picture fix in `fbe4f63`, this hand-off after it. Not pushed, no pull request (Renzo's word starts both).
- **One thing is open: `npm run lighthouse` on a quiet PC.** In Fable's two runs `/regions` read 86 and 88 against a bar of 90; the other three pages passed. `main`'s build read 86 on `/regions` at the same moment, and 6.1d does not touch that page ("Lighthouse", below).
- **Row 12 is green.** The cause of the changed pictures is found and ruled (ruling 12, below).
- **Next:** Renzo stops the three stuck processes; Fable re-runs `npm run lighthouse`; then Renzo's word on the push and the pull request; then **6.2**.
- **The build session's own hand-off** (what is built, each row's red and green, the review, what it ruled out on the pictures) is `docs/handoff-archive/2026-12-05-6.1d-built.md`.

## What is built (short)

- **The first file:** `/data/first.v1.json`, written by the build from `regions.v1.json`: each region without `flags`, `aka`, `topIndustries` and `wonders`, with `population` alone of its metrics. 20.6 KB gzipped.
- **Two stages:** `loadFirstStage()` (the first file, hexes, terrain, map, points, badges, yields) and `loadRest()` (regions, national, sources). Each of the ten files is asked for once.
- **The page:** the map and the pill are drawn from the first stage (`data-first`); the rest is asked for two frames and a zero timeout later; then the map answers (`data-ready`). A failure at either stage is the failed page.
- **Preloads** for the seven first-stage files on `/` and every region page.
- **`npm run size`** also gates the first stage's data (67.5 KB of 500). **`npm run lighthouse`** is new (`lighthouse` 13.7.0, a development tool PLAN §4.4 lists).

## Fable's check, 2026-12-05

Made with Fable's own scripts (`p6-check-scripts/fable-6.1d/`, with a README), nothing else running in a browser.

- **The finish line** on `a9b92a5`: ten of eleven exit 0. 458 unit tests; `test:e2e` 394 passed, 318 skipped; first load 178.3 KB of 200; `perf` 12 passed. `shots` changed five pictures (row 12, since fixed). `lighthouse` exit 1 on `/regions` (below).
- **After the picture fix** (`fbe4f63`): `shots` writes no changed picture; `format:check`, `lint` and `typecheck` exit 0.
- **Fable's own measures: 165 checks, all pass.**
  - On five addresses at 390 × 844 and 1,440 × 900, with the rest held and after it: the three canvases, the pill's words and the address are what the site built before the ticket shows.
  - Held: a click, the wheel, a drag, the rail, a zoom button, a chip and a key change nothing; the map follows the window; the pill's note pressed opens the drawer once released.
  - Each of the ten files is asked for once, the rest after `data-first`. A file failing at either stage gives the failed page.
  - Seven preload links on the map pages, none elsewhere, a quiet console.
  - Against the site built before: `/`, `/regions` and `/about` have the same body. The 340 region pages differ only in two generated ids (`_R_…_`), which React numbers by position.
- **6.1c's policy and header checks** pass on the new build (21 checks).
- **The diff** reads as the ticket rules. Earlier test files edited: `src/lib/data.test.ts` and one wait in `e2e/first-second.spec.ts`, as ruled, and `tests/shots/shots.spec.ts` under ruling 12. Nothing under `data/`, `public/`, `scripts/`, `.github/` or `vercel.json` changed. `npm audit`, with and without development tools: nothing. No control character in a changed file.
- **Not read by Fable:** the second half of `e2e/load.spec.ts` line by line (Fable's own script measures the same rows).
- **Not verified:** anything on the real host. That is 6.3.

## Row 12 and ruling 12: the pictures

- **What the build found:** `npm run shots` rewrote four pictures the same way every run and two more in two runs of five.
- **The page is the same.** Once the browser is made to draw the finished page again, `main`'s build and this one give the same pictures, every one, pixel for pixel: three quiet runs, two under 16 busy loops, one on `main`'s build.
- **The cause:** a browser keeps what it drew earlier in a load, and how it drew an edge between two pixels depends on the order of the load. 6.1d changes that order on purpose. The four steady differences go when the panel's `rise` is switched off. Which step inside Chromium keeps the earlier drawing was not established.
- **Ruling 12:** `tests/shots/shots.spec.ts` has a function, `drawnAfresh(page)`, awaited before each of its eight screenshots. It asks the browser for its layers (`LayerTree.enable`, two frames, `LayerTree.disable`, 300 ms), which makes it draw the page again and changes nothing in the page.
- **Eight pictures were re-taken once.** Seven differ at the top bar's edges or the grabber's by 39 to 70 pixels; in `panel/390x844-sydney-full-money` the scrolled sheet's content sits one pixel higher. The build session's eight are pixel for pixel Fable's.
- **Ruled out as the remedy:** a change of the device's scale and back. It redraws too, but the map fits itself again and fifteen pictures change.
- **Renzo can overrule it.** The other course is to leave the picture test as it was, and it will flag any change to the order of a load.

## Lighthouse

| Page | Build session, run 2 | Fable, run 1 | Fable, run 2 |
| --- | --- | --- | --- |
| `/` | 96 | 92 (89, 92, 90, 93, 92) | 92 (92, 93, 93, 91, 92) |
| `/r/sydney-inner-city` | 95 | 93 (88, 91, 93, 93, 93) | 93 (93, 93, 93, 92, 93) |
| `/regions` | 99 | **86** (93, 89, 86, 86, 86) | **88** (88, 90, 93, 86, 88) |
| `/about` | 100 | 100 | 100 |

- Accessibility 100 on every page in every run. The ordinary line's largest paint: 952 to 1,011 ms on the map pages, 482 and 302 ms on the others (bar 2,500).
- **It is the PC, not the build.** Read with Fable's own script straight after, `/regions` on `main`'s build gave 86 (89, 88, 93, 89, 86) and on this build 88. Its blocking time was 426 to 541 ms where the build session read 123 ms.
- **Likely why:** three `tsserver.js` processes on this repository (the language servers Claude Code sessions start) had each held a full processor core for hours. Fable could not stop them: the app refuses. Not shown yet: that stopping them brings the figure back.
- **Ruling 11, read 2026-12-05:** a run made while something else holds the PC's processors is not one of the three.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked with `sha256sum` after the picture fix; unchanged.

## Next session

- Resume prompt for planning: "Read HANDOFF.md in the OzCiv repository. You are the planning session. 6.1d is built and checked on `p6/6.1d-load` (not pushed); re-run `npm run lighthouse` on a quiet PC, then on Renzo's word push it and open its pull request."

## Tier-tagged open items

- **Opus-ready** (low, from the build's review, if Fable wants any):
  - `loadRest` does not check the rest against the first file (count, codes); both come from one build.
  - The rest's timers are not cancelled on unmount (`liveRef` keeps it correct); no SIGTERM handler in `npm run lighthouse`.
- **Still-needs-Fable:**
  - `npm run lighthouse` re-run on a quiet PC. If `/regions` still reads under 90 there, the bar and that page's margin are Fable's to rule on before the pull request.
  - Carried from 6.1c: under `OZCIV_E2E_URL`, what the tests that read `out/` should do (`site-files.spec.ts`, `region-pages.spec.ts`). 6.3 runs the suite that way.
  - **6.2**, the end-to-end audit.
- **Renzo-only:**
  - Stop the three stuck `tsserver.js` processes (or close the idle Claude Code sessions on this repository), so Lighthouse can be read.
  - Delete `C:\RENZOW~1` at the root of the drive: two one-character files Fable wrote to a mistyped path. The app would not let Fable remove them.
  - Push `p6/6.1d-load`, open the pull request, merge.
  - Unchanged: `docs/handoff-archive/2026-12-05-after-6.1a-merge.md`, "Renzo-only", items 2 to 6; and at 6.3's first deploy, confirm the share tags carry the production address.

## Gotchas found this session

- **A Lighthouse reading depends on what else the PC is doing.** Before a run, sample each process's processor time over five seconds and look for a `node.exe` holding a core.
- **`npm run shots` now draws each page afresh.** If it writes changed pictures at the top bar's edges or the panel's dotted rules, Chromium has stopped redrawing when asked for its layers (ruling 12).
- **`next build` type-checks the test files:** for a red build of `main`'s code, move the new tests aside first.
- **Write a patch script with the Write tool, and do not chain a run onto an edit that can fail.** A heredoc edit failed its own check and the next command ran the old script.
