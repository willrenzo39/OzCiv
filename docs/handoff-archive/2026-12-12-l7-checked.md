# HANDOFF — 2026-12-12 — ticket L7 built and checked on `l7-grid-row-and-lint`; the check passed; not pushed

## State now

- **`main` is at `6f19f69`**: pull request 96, ticket L6, merged 2026-12-12.
- **Ticket L7 is built and checked** on `l7-grid-row-and-lint`, cut from `main` at `6f19f69`: the build is `1394aa7` (Opus); the check's documents are the commit after it (Fable). Not pushed, no pull request.
- **Verdict: passed.** No fault in the build. Four gaps in the ticket, written as proposals under the ticket in `docs/PHASES.md`; none is acted on.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l7-built.md`.

## What the check ran (this session, on `1394aa7`)

- **The diff against rulings 1 to 9:** as ruled. Three files and the documents; the message word for word; the fields compared before the row; no test line removed; nothing under `reports`, `data`, `public` or in `docs/DATA_AUDIT.md`; no carriage return in the seven changed files; `reports/audit_pass.json` has `main`'s blob.
- **Finish line, all green:** `pytest scripts/tests/test_audit_grid.py` 28 passed; `pytest scripts/tests` 674 passed; `npx prettier --check eslint.config.mjs` clean; `npm run lint` exit 0 with the worktree there; row 6's `node -e` printed `true`, `false`, `false`.
- **The site side, which the builder left out:** `npm run typecheck` exit 0; `npm test` 497 passed in 44 files; `npm run build` exit 0; `npm run test:e2e` 452 passed, 364 skipped.
- **The ticket's eight faults**, planted by this check's own script, the file restored with `git restore` and its blob compared after each: each red on the tests the ticket names, on no other, for the reason it gives.
- **Twenty-two faults of the check's own** in `audit.py`: eighteen red, four green. The four green are gaps 2, 3 (two faults) and 4 below.
- **`grid_audit` on seventeen more files** in a temporary folder outside the repository: fifteen give a failure or a wrong row as the ticket says; two stop with a traceback (gap 1).
- **The ESLint entry:** `.claude/hooks/triage-reminder.mjs` is still linted (`isPathIgnored` false, and `npx eslint` on it exits 0); any path under `.claude/worktrees/` is ignored; a `.claude/worktrees` folder that is not at the root is not.
- **`audit.py` read inline for security:** the message holds the path, the exception's name and the interpreter's words (a position, a byte, a key's name), never the file's text.

## The four gaps (proposals; Renzo rules, then Fable cuts or leaves)

1. Two malformed files still give a traceback: an integer of hundreds of digits (`OverflowError`) and JSON nested too deep (`RecursionError`). The build is as ruling 3 has it.
2. L1's missing-file test asserts only the path. With L7's `OSError` arm, removing the `is_file` check now passes every test and turns "is missing" into "is malformed (FileNotFoundError: …)". One assertion would close it.
3. No test holds "no other exception is caught": either `except` widened to `Exception` passes all 28.
4. The read's `OSError` arm has no case.

## What the check did not run

- `ozciv audit`, on the repository's files or on a copy: the whole run on a malformed file (exit 1, header alone, failed mark) is still unexercised. `ozciv build`, `ozciv fetch`.
- Whole-tree `npm run format:check` (fails here on the untracked root file).
- The `review` and `renzo-security` skills.
- CI: nothing is pushed. The Vercel deploy of `6f19f69` was not looked at.

## Next session

1. On Renzo's word, push `l7-grid-row-and-lint` and open its pull request with the ticket's "leaves out" paragraph in the body. This check ran the four commands that paragraph says were not run locally, so the body can say so. Renzo merges.
2. After the merge, a documents-only change: L7's row and heading in `docs/PHASES.md`.
3. If Renzo takes any of the four gaps, a Fable planning session cuts the ticket.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. A ticket for whichever of the four gaps Renzo takes.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. The word to push `l7-grid-row-and-lint` and open its pull request; and the merge.
  2. A ruling on the four gaps above.
  3. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  4. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove. With L7 merged it no longer fails the lint.
  5. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  6. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged`, `p6/6.4-l6-l7-tickets` and `l6-kind-tests`, all merged.
  7. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  8. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  9. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  10. Eighteen retro entries are "proposed" in `docs/retro.md`.
  11. `tavrell-review`: two uncut tickets.
  12. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file. Until L7 is merged, `npm run lint` on `main` fails on the worktree. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- Counting carriage returns: in Git Bash here `grep -c $'\r' <file>` prints the file's line count, whatever its line endings. Use `tr -cd '\r' < <file> | wc -c`, or `git ls-files --eol`.
- A fault script that writes a file back with Python's `write_text` on Windows writes CRLF. Write bytes, restore with `git restore`, and compare `git hash-object` with the commit's blob.
- `grid_row` reads the frozen grid too: a `KeyError` from a field missing in the grid, or from a bug in `grid_row`, is reported at run time as a malformed metrics file. The tests on the committed files go red on such a bug.
- A value of the wrong kind that still formats (`land_iou: true` or `NaN`, `districts` as a list) gives a wrong row, not a failure; it shows only as a changed line in `git diff docs/DATA_AUDIT.md`.
- `src/test/made-up-grid.ts` holds one grid for three test files. A change to it moves the expected values of L5's rows 3 and 4 and L6's rows 3 and 4 together.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
