# HANDOFF — 2026-12-06 — after session 6.3a-4 (the yields strip, lined up; built, waits for Fable's check)

## State now

- **6.3a-4 is built** on `p6/6.3a-4-yields`, cut from `main` at `a1b4a37`, one commit. Not pushed, no pull request: Fable checks it first, and the push waits for Renzo. The previous hand-off is `docs/handoff-archive/2026-12-06-after-6.3a-2.md`.
- **What changed:**
  - **Ruling 1.** `src/components/panel/Yields.tsx`: each cell's `<button>` gains `flex flex-col`, Fable's measured mechanism. Its content starts at the top under the cell's padding; a shorter caption leaves its spare room underneath. The header comment says so. Nothing else in the component changed (the icon keeps `mx-auto`, the pips their centred row).
  - **Ruling 3.** `docs/DESIGN.md` §5.2: the ruled paragraph, letter for letter, after the numbered list and before the paragraph on a region of under 100 people.
  - **Row 1.** New `e2e/yields-strip.spec.ts`, `describe("6.3a-4 row 1")`, on `/r/sydney-inner-city` and `/r/christmas-island`, both projects.
- No data changed: nothing under `public/data/`, `scripts/`, `data/` or `data/frozen/`. No dependency added. No earlier test edited.

## Rows: red, then green

| Row | Test | Red (before the code) | Green |
| --- | --- | --- | --- |
| 1 | `e2e/yields-strip.spec.ts` "6.3a-4 row 1" (2 regions × 2 projects) | 4 failed on the build of `main`'s component: icon starts differed by 6.03 px (Sydney desktop: 455.08 against 449.05 in Gold and Science) | 4 passed |
| 2 | This hand-off | — | pass (below) |

- Row 1 reads tops only (`getBoundingClientRect().top`), never a size. It keeps the cells whose top is within 0.5 px of the first cell's, asserts at least two, and compares the icon, name, number, pips and the figure's first line among them to within 0.5 px.

## Finish line (shared ruling 1), each exit code

`npm ci` 0 · `format:check` 0 · `lint` 0 · `typecheck` 0 · `test` 0 (483 passed) · `build` 0 · `test:e2e` 0 (412 passed, 328 skipped; was 408, plus row 1's four) · `size` 0 (first stage 67.5 KB) · `perf` 0 (12 passed, 2 skipped) · `shots` 0 (48 passed).

- **Which runs count.** The planning session ran its own check script in three browser engines today from about 09:52 to 10:06:14, while this session's first `test:e2e`, `perf` and `shots` ran (`out/` built 09:59:37). Those runs are **not counted**. `test:e2e`, `size`, `perf` and `shots` were run again from 10:06:57 to 10:12:52 with nothing else in a browser; **those are counted**, with the results above. Both rounds gave the same exit codes and the same seven pictures.
- After the review, row 1's test was wrapped in `describe("6.3a-4 row 1")` and given a guard on an empty strip; `format:check`, `lint`, `typecheck` then exit 0 and row 1 alone passed 4 of 4. The full `test:e2e` was not re-run after that change of wrapper only.
- Two `tsserver.js` processes (33004, 61520) were running at the start; their processor use was not sampled. `perf` passed in both rounds.

## Row 2: pictures changed by `npm run shots`

Seven, each opened and each showing the yields strip, lined up:

- `reports/panel/1024x768-sydney.png`
- `reports/panel/1440x900-picking.png`
- `reports/panel/1440x900-sydney.png`
- `reports/panel/390x844-sydney-half.png`
- `reports/renderer/1024x768-sydney.png`
- `reports/renderer/1440x900-sydney.png`
- `reports/renderer/390x844-sydney.png`

No other picture changed.

## Review (the `review` skill, three sub-agents, on the diff)

- **Security:** no Critical, no Warning.
- **Spec:** no gap, no mismatch. DESIGN paragraph letter for letter and placed as ruled.
  - **Fixed:** the test titles did not equal `6.3a-4 row 1`; now a `describe` of that exact name.
- **Quality:** no Critical.
  - **Fixed (Warning):** an empty strip threw a TypeError at `cells[0]`; now an assertion on the cell count.
  - **Left (Warning):** the test reads a cell's parts by child order; a change to the cell's markup fails with NaN starts, not a named cell. Fine for a row tied to this component.
  - **Left (Warning):** a name that wrapped to two lines in a wider font would move that cell's later parts; the six names are single words today, and 6.1a's font rows stay green.
  - **Left (Warning, for Fable's check):** `flex` on a `<button>` in older Safari; Fable already measured it in WebKit, Firefox and Chromium, and the three-engine compare is Fable's.
  - **Info:** the readiness wait duplicates `openMap`'s logic, as `visitor-told.spec.ts` does.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

Checked with `sha256sum` on 2026-12-06 after the finish line. They equal the previous hand-off's.

## Next session

- Fable checks `p6/6.3a-4-yields` with its own script (every box in the strip against `main`, three engines).
- On Renzo's word, push and open the pull request; Renzo merges.
- Then **6.3a-3** (Opus, effort medium; needs `data/raw/`, so this PC), from `main` after the merge.

## Tier-tagged open items

- **Still-needs-Fable:** the check of 6.3a-4; later, of 6.3a-3. No product question from this build.
- **Opus-ready:** 6.3a-3. The "Opus-ready, later" list in `docs/AUDIT.md` §10 is unchanged.
- **Renzo-only:** the push and merge of this branch; the iPad check in 6.3 part d (with total canvas memory); everything carried in the archived hand-off's Renzo-only list, unchanged.

## Gate status (Phase 6)

| Check | Result | Evidence |
| --- | --- | --- |
| 6.3a-1, 6.3a-2 merged | Pass | `main` at `a1b4a37` (pull requests 62, 63) |
| 6.3a-4 | **Built; row 1 green; waits for Fable's check** | This branch; the finish line above |
| 6.3a-3 | Not built | |
| 6.3 parts b, c, d; 6.4 | Not run | |

## What was not verified

- Row 1 runs in Chromium only (both projects); other engines are Fable's check.
- A real iPad; the real host.

## Gotchas found this session

- **Python's text mode on Windows writes CRLF.** An inline edit turned `Yields.tsx` to CRLF; fixed with `sed -i 's/\r$//'`. Use `newline=''` or the Edit tool.
- **Two sessions in browsers at once skew timing runs.** Check the shared notes folder, or ask, before `perf`.
