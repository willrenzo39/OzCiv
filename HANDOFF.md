# HANDOFF — 2026-12-12 — ticket L6 built on `l6-kind-tests`; not pushed

## State now

- **`main` is at `8fd598c`** (pull request 95: tickets L6 and L7 in `docs/PHASES.md`, documents only). The branch `p6/6.4-l6-l7-tickets` named in the last hand-off is merged; its line "not pushed, no pull request" is out of date. This session did not check CI or the deploy on `8fd598c`; the session that started it reports CI passed there.
- **Ticket L6 is built** on `l6-kind-tests`, cut from `main` at `8fd598c`, one commit. Not pushed, no pull request.
- **Ticket L7 is not built** and nothing is in flight for it.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l6-l7-cut.md`.

## What L6 changed

Four files, tests and one test helper; no site code, data or pipeline file:

- `src/test/made-up-grid.ts` (new): `madeUpGrid`, the five cells of ruling 1, the regions and city of ruling 3, typed `as unknown as FirstStage`.
- `src/lib/topology.test.ts`: L5's two tests read `madeUpGrid`, renamed by ruling 4, expect `[[0, 1, 4], [3]]`; the import from `./data` is back to `{ KIND_INSET, KIND_LAND }`. The one edit to an earlier test, as the ticket allows.
- `src/lib/names.test.ts`: one `describe` at the end (ruling 5). Removes no line.
- `src/components/map/legendModel.test.ts`: one `describe` at the end (ruling 6). Removes no line.

Every expected value of rulings 4 to 6 came out of the code on `main` unchanged. The build was written from the rulings; the prototype patch was not applied.

## What this session verified

- **Finish line, all five green** (Vitest 5.1.2, Windows, main checkout):
  - `npx vitest run src/lib/names.test.ts src/lib/topology.test.ts src/components/map/legendModel.test.ts`: 61 passed.
  - `npx prettier --check` on the four files: pass. `npx eslint` on the four files: exit 0. `npm run typecheck`: exit 0.
  - `npm test`: 497 passed in 44 files.
- **Thirteen planted faults, one at a time**, by a script that ran the finish line's first command whole and `git restore`d the source after each:
  - Row 1, in `regionHexes`: drops sea wonders; drops coast-ring cells; keeps land and inset only. Each: rows 1 to 4 red, 57 green.
  - Row 2, `buildTopology` filling `regionHexes` from its own loop: drops sea wonders; keeps land and inset only. Each: row 2 red alone.
  - Row 3, `buildNameIndex`'s loop: skips sea wonders; skips coast-ring cells; keeps land and inset only; first hex only. Each: row 3 red alone.
  - Row 4, `buildNoteCities`: the same four. Each: row 4 red alone.
  - `git status --short` afterwards named only the four ticket files and the untracked root file.
- **Row 5:** `git diff --stat main -- src e2e tests scripts public data` names exactly the four files; `git diff main -- src/lib/names.test.ts src/components/map/legendModel.test.ts` removes no line.

## What it did not run or verify

- Whole-tree `npm run format:check` and `npm run lint` (they fail in this checkout for causes outside the ticket), `npm run build`, `npm run test:e2e`, the pipeline's tests. CI runs them on the pull request. The ticket's note for the pull request body covers this.
- No `review` skill or `renzo-security` pass was run; an inline read of the diff only (tests and a test helper; no input, secret or dependency).
- No independent check against the rulings: that is the Fable check's job.

## Next session

1. On Renzo's word, push `l6-kind-tests` and open its pull request, using the ticket's paragraph "What this finish line leaves out of CONTRIBUTING.md's checks" in the body; Renzo merges.
2. A fresh Fable session checks L6 against the ticket's rulings, not against the prototype patch.
3. Build L7 (Opus, effort low) in its own session, on `l7-grid-row-and-lint`. Kickoff in `docs/PHASES.md`, "Later ticket L7".

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** ticket L7; the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. The check of L6.
  2. One read of L7 as the builder by a session that did not write it, if Renzo wants it before the build.
  3. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. The word to push `l6-kind-tests` and open its pull request, and the merge.
  2. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  3. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove. L7 stops it failing the lint either way.
  4. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  5. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged` and `p6/6.4-l6-l7-tickets`, all merged.
  6. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  7. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  8. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  9. Fifteen retro entries are "proposed" in `docs/retro.md`.
  10. `tavrell-review`: two uncut tickets.
  11. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file, and `npm run lint` fails on the worktree until L7 is merged. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- `src/test/made-up-grid.ts` holds one grid for three test files. A change to it moves the expected values of L5's rows 3 and 4 and L6's rows 3 and 4 together.
- `buildNameIndex` gives a city's `x` and `top` and no list of hexes: a hex lost from the names shows only if it is an extreme. On the made-up grid cell 0, the land hex, is not one.
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
