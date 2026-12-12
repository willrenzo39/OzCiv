# HANDOFF — 2026-12-12 — ticket L8 built on `l8-grid-audit-excepts`; not pushed, not checked

## State now

- **`main` is at `26f0c75`**: pull request 99, the cut of ticket L8. L1 to L7 are merged.
- **This branch, `l8-grid-audit-excepts`,** cut from `main` at `26f0c75`: one commit, not pushed. It builds ticket L8 (`docs/PHASES.md`, "Later ticket L8").
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l8-cut.md`.

## What the commit changes

- `scripts/ozciv/audit.py`, 2 lines added and 2 removed (ruling 2): the read's `except` is `(OSError, ValueError, RecursionError)`, the row's `(KeyError, TypeError, ValueError, OverflowError)`.
- `scripts/tests/test_audit_grid.py`, 91 lines added and none removed: ruling 4's one line in L1's missing-file test, and under the L8 comment the tests of rulings 3, 6, 7 and 8 with the helpers `_NotTheFiles` and `_raises` of ruling 5.
- `HANDOFF.md`, `docs/handoff-archive/2026-12-12-l8-cut.md`, and one proposed entry in `docs/retro.md`.

## What this session ran

- Red first (row 8): with the tests written and `audit.py` as on `main`, `uv run --project scripts pytest scripts/tests/test_audit_grid.py` gave 4 failed, 41 passed; the four were ruling 3's cases.
- Finish line, after the change:
  - `uv run --project scripts pytest scripts/tests/test_audit_grid.py`: 45 passed.
  - `uv run --project scripts pytest scripts/tests`: 691 passed.
  - `git ls-files --eol scripts/ozciv/audit.py scripts/tests/test_audit_grid.py`: both `i/lf    w/lf`.
- Rows 1 to 7: the twelve faults of the table planted again on the built tests, one at a time, by this session's own script (in its scratchpad, not the repo). Each went red on exactly the tests the table names and no other: 1 → 2 red; 2 → 2; 3 is_file removed → 1; 3 "was not found" → 1; 4 widened → 5; 4 `RuntimeError` → 1; 5 widened → 7; 5 `ArithmeticError` → 1 (`ZeroDivisionError`); 5 `LookupError` → 1 (`IndexError`); 6 → 1; 7 one tuple of six → 5; 7 names swapped → 6. `audit.py` was written back byte for byte after each; afterwards `tr -cd '\r' < scripts/ozciv/audit.py | wc -c` gave 0 and `git status --short` showed only the two files of the build and the untracked root file.
- Row 9: `git diff --numstat main` names the two files (2/2 and 91/0); `git diff --stat main -- reports data public docs/DATA_AUDIT.md` prints nothing; `git hash-object reports/audit_pass.json` prints `feae4b4a6d91c0d5d1f52ea8c8b592d118aff3f8`.
- The build was compared with `l8-prototype.patch` after it was written: the same lines but for the inner function's name in `_raises` (`raise_it` here, `raiser` there).

## Not run / not verified

- `ozciv audit`, `ozciv build`, `ozciv fetch`: not run (ruling 10).
- None of the site's checks (`npm` anything): the change is two Python files. For the pull request body, the ticket's words: "Of the checks in CONTRIBUTING.md, only the pipeline's tests were run locally. `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e` were not: the change is two Python files, which none of them reads. CI runs every one of them on this pull request."
- No run on Linux: CI's Pipeline job is the first run there of the `RecursionError` cases.
- Session rule 5's `review` and `renzo-security` skills were not invoked; the diff was read against the rulings by hand. No input handling changes beyond the two names.
- No independent check of the build yet.

## Next session

1. On Renzo's word, push `l8-grid-audit-excepts` and open its pull request; Renzo merges.
2. A fresh Fable session checks the build against the ticket's rulings, with its own faults.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. The check of L8's build.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. The word to push `l8-grid-audit-excepts` and open its pull request; and the merge.
  2. Whether a folder at the grid metrics path should be "missing" (as today) or "malformed". No ruling; L8 adds no test for it.
  3. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  4. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove.
  5. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  6. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged`, `p6/6.4-l6-l7-tickets`, `l6-kind-tests`, `l7-grid-row-and-lint`, `p6/6.4-l7-merged` and `p6/6.4-l8-ticket`, all merged.
  7. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  8. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  9. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  10. Twenty retro entries are "proposed" in `docs/retro.md`.
  11. `tavrell-review`: two uncut tickets.
  12. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file. Check a change's formatting with `npx prettier --check <files>`; CI runs the whole-tree command.
- Counting carriage returns: in Git Bash here `grep -c $'\r' <file>` prints the file's line count. Use `tr -cd '\r' < <file> | wc -c`, or `git ls-files --eol`.
- A fault script that writes a file back with Python's `write_text` on Windows writes CRLF. Write bytes, or restore with `git restore`, and compare `git hash-object` with the commit's blob.
- Parsing pytest's `-rf` lines: some test ids hold spaces ("lists, never closed"). Match to the end of the line, not to the first space.
- `grid_row` reads the frozen grid too: a `KeyError` from a field missing in the grid, or from a bug in `grid_row`, is reported at run time as a malformed metrics file. The tests on the committed files go red on such a bug.
- A value of the wrong kind that still formats (`land_iou: true`, `NaN` or `1e400`, `districts` as a list) gives a wrong row, not a failure.
- A patch of `Path.read_text` in a test goes inside `monkeypatch.context()` around the one call under test, so pytest's own reads never meet it.
- `src/test/made-up-grid.ts` holds one grid for three test files.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
