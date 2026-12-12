# HANDOFF — 2026-12-12 — ticket L6 built and checked on `l6-kind-tests`; not pushed

## State now

- **`main` is at `8fd598c`** (pull request 95). This session did not check CI or the deploy there.
- **Ticket L6 is built and checked** on `l6-kind-tests`, cut from `main` at `8fd598c`: the build is `5f31302` (Opus), the check is the commit after it (Fable, documents only). The check passed: no fault in the build, no new gap in the ticket. Not pushed, no pull request.
- **Ticket L7 is not built** and nothing is in flight for it.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l6-built.md`.

## What L6 changed

Four files, tests and one test helper; no site code, data or pipeline file:

- `src/test/made-up-grid.ts` (new): `madeUpGrid`, five cells, two regions, one city.
- `src/lib/topology.test.ts`: L5's two tests read `madeUpGrid`, renamed, expect `[[0, 1, 4], [3]]`.
- `src/lib/names.test.ts` and `src/components/map/legendModel.test.ts`: one `describe` at the end of each.

## What the check verified (Fable, this session)

The full record is "Fable's check of the build" at the end of "Later ticket L6" in `docs/PHASES.md`.

- **The diff against rulings 1 to 6**, and row 5's two commands: four files, no removed line in `names.test.ts` or `legendModel.test.ts`.
- **Finish line, run again, all green:** 61 tests in the three files; `npx prettier --check` and `npx eslint` on the four files; `npm run typecheck`; `npm test` 497 in 44 files.
- **`npm run build`** exit 0, then **`npm run test:e2e`** 452 passed, 364 skipped.
- **The ticket's thirteen faults**, planted one at a time by a script of this session's own: each red on the rows the ticket names and on no other test, with ruling 7's values received.
- **Eleven more faults.** Eight red. Three green and explained: an inset hex dropped in the names, and in the note (the ticket's "What the rows cannot see" names it; no city holds an inset region, counted from the JSON), and the names reading hexes in descending order (not a fault).
- `git status --short` after the faults, the build and the e2e run: only the untracked root file.

## What it did not run or verify

- The pipeline's tests; whole-tree `npm run lint` and `npm run format:check` (they fail in this checkout for causes outside the ticket). CI runs them on the pull request.
- The `review` and `renzo-security` skills: the diff was read inline (tests and a test helper; no input, secret or dependency).
- CI and the deploy on `main`.
- Context at the hand-off: 46% of the 400K window, read with `get_usage`.

## Next session

1. On Renzo's word, push `l6-kind-tests` and open its pull request, using the ticket's paragraph "What this finish line leaves out of CONTRIBUTING.md's checks" in the body (the check did run `npm run build` and `npm run test:e2e` locally; the body can say so); Renzo merges.
2. After the merge, a short documents-only change: L6's row and heading in `docs/PHASES.md` say "not merged".
3. Build L7 (Opus, effort low) in its own session, on `l7-grid-row-and-lint`. Kickoff in `docs/PHASES.md`, "Later ticket L7".

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** ticket L7; the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. One read of L7 as the builder by a session that did not write it, if Renzo wants it before the build.
  2. The check of L7, once built.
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
  9. Sixteen retro entries are "proposed" in `docs/retro.md`.
  10. `tavrell-review`: two uncut tickets.
  11. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file, and `npm run lint` fails on the worktree until L7 is merged. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- `src/test/made-up-grid.ts` holds one grid for three test files. A change to it moves the expected values of L5's rows 3 and 4 and L6's rows 3 and 4 together.
- `buildNameIndex` gives a city's `x` and `top` and no list of hexes: a hex lost from the names shows only if it is an extreme. On the made-up grid cell 0, the land hex, is not one.
- The made-up grid's inset region is in no city, as on the committed files: an inset hex dropped by the names or the note alone is seen by no test.
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first. The full run took 2.4 minutes here.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
