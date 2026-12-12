# HANDOFF — 2026-12-12 — L6 merged and live; ticket L7 built on `l7-grid-row-and-lint`, not checked, not pushed

## State now

- **`main` is at `6f19f69`**: pull request 96, ticket L6, merged 2026-12-12. CI on `main` at that commit: success (read with `gh run list` this session). The planning session saw the Vercel deploy succeed and the site return 200; this session did not check the deploy.
- **Ticket L7 is built** on `l7-grid-row-and-lint`, cut from `main` at `6f19f69`, one commit (Opus). Not checked by Fable, not pushed, no pull request.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l6-checked.md`.

## What L7 changed

Three files, as ruling 1 names them:

- `scripts/ozciv/audit.py`: `grid_audit` reads and parses the metrics file in a `try` (`OSError`, `ValueError`), checks the value is a `dict`, compares ruling 5's six fields first, then builds the row in a `try` (`KeyError`, `TypeError`, `ValueError`). Each way in returns no rows and one failure from the new helper `_malformed`: `grid metrics: {path} is malformed ({detail}), so the Grid table has no row`.
- `scripts/tests/test_audit_grid.py`: 17 tests added at the end (rows 1 to 4: one sort test, ten plus five parametrised cases, one order test); no earlier line removed.
- `eslint.config.mjs`: `.claude/worktrees/**` at the end of `globalIgnores`, under ruling 8's comment.

## What the build ran (this session)

- **Red first (row 5):** with the tests written and `audit.py` as on `main`, 15 failed and 13 passed.
- **Finish line, all green:** `pytest scripts/tests/test_audit_grid.py` 28 passed; `pytest scripts/tests` 674 passed in 20 s; `npx prettier --check eslint.config.mjs` clean; `npm run lint` exit 0 with the worktree `dazzling-shamir-be8c00` there; row 6's `node -e` printed `true`, `false`, `false`.
- **Planted faults, one at a time, file restored after each** (script outside the repo, in this session's scratchpad), each run on the 28 tests:
  - Row 1, `sorted` taken out: only the sort test red.
  - Row 2, row built outside a `try`: the ten cases red. `KeyError` alone caught: the four `ValueError`/`TypeError` cases red.
  - Row 3, file read outside a `try`: "empty", "cut short", "not UTF-8" red. No object check: "a list", "null" red.
  - Row 4, row tried before the fields: only the order test red.
  - Row 6, no entry: `false`, `false`, `false` and `npm run lint` exit 1. `.claude/**` in its place: second line `true`.
- **Row 7:** `git diff --stat main` names the three files (before the documents); `git diff --stat main -- reports data public docs/DATA_AUDIT.md` prints nothing; the test file's diff removes no line. Every `{fixed}` of ruling 7 matched on Python 3.12.10, so nothing was widened.

## What it did not run or verify

- `ozciv audit`, `ozciv build`, `ozciv fetch` (ruling 9). The whole run on a malformed file (exit 1, header alone, failed mark) is not exercised; the rows hold what `grid_audit` returns.
- `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, whole-tree `npm run format:check`: the ticket's paragraph "What this finish line leaves out of CONTRIBUTING.md's checks" covers them for the pull request body.
- The `review` and `renzo-security` skills: the diff was read inline against rulings 1 to 9 (a local file read, no secret, no dependency, no new input).
- The Vercel deploy of `6f19f69`.

## Next session

1. Fable checks L7 on `l7-grid-row-and-lint` (ruling-by-ruling diff, its own fault script).
2. On Renzo's word, push the branch and open its pull request with the ticket's "leaves out" paragraph in the body; Renzo merges.
3. After the merge, a documents-only change: L7's row and heading in `docs/PHASES.md`.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. The check of L7.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. The word to push `l7-grid-row-and-lint` and open its pull request, after the check; and the merge.
  2. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  3. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove. With L7 merged it no longer fails the lint.
  4. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  5. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged`, `p6/6.4-l6-l7-tickets` and `l6-kind-tests`, all merged.
  6. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  7. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  8. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  9. Seventeen retro entries are "proposed" in `docs/retro.md`.
  10. `tavrell-review`: two uncut tickets.
  11. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file. Until L7 is merged, `npm run lint` on `main` fails on the worktree. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- A fault script that writes a file back with Python's `write_text` on Windows writes CRLF. Restore with `write_bytes` or `newline=""`, then check `grep -c $'\r'` is 0.
- `grid_row` reads the frozen grid too: a `KeyError` from a field missing in the grid would be reported as a malformed metrics file (the ticket's "What the rows cannot see").
- A value of the wrong kind that still formats (`land_iou: true`) gives a wrong row, not a failure; it shows only as a changed line in `git diff docs/DATA_AUDIT.md`.
- `src/test/made-up-grid.ts` holds one grid for three test files. A change to it moves the expected values of L5's rows 3 and 4 and L6's rows 3 and 4 together.
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
