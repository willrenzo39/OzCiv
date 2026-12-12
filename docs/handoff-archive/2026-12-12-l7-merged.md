# HANDOFF — 2026-12-12 — L7 merged and live; its four gaps await Renzo's ruling; no ticket is open

## State now

- **`main` is at `c192e3f`**: pull request 97, ticket L7, merged 2026-12-12 04:56 UTC. Read with `gh` this session: the pull request is merged at that commit and CI on `main` at it is success. The planning session saw the Vercel deploy succeed and the site return 200; this session did not check the deploy.
- **This branch, `p6/6.4-l7-merged`,** cut from `main` at `c192e3f`, records the merge: documents only, one commit, not pushed.
- **No ticket is open.** L1 to L7 are all merged.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l7-checked.md`: what Fable's check of L7 ran, fault by fault.

## What L7 put on `main`

- `scripts/ozciv/audit.py`: a grid metrics file that is there but cannot be used is one failure of the audit, `grid metrics: {path} is malformed ({detail}), so the Grid table has no row`, where it was a traceback.
- `scripts/tests/test_audit_grid.py`: 17 tests added (28 in the file, 674 in the pipeline's suite).
- `eslint.config.mjs`: `.claude/worktrees/**` is ignored; `.claude/hooks/` is still linted.
- The pass mark, the data, the reports and the site files did not change.

## The four gaps in ticket L7 (proposals; in `docs/PHASES.md` under the ticket)

1. Two malformed files still give a traceback: an integer of hundreds of digits (`OverflowError`) and JSON nested too deep (`RecursionError`). The build is as ruling 3 has it.
2. L1's missing-file test asserts only the path. With L7's `OSError` arm, removing the `is_file` check passes every test and turns "is missing" into "is malformed (FileNotFoundError: …)". One assertion would close it.
3. No test holds "no other exception is caught": either `except` widened to `Exception` passes all 28.
4. The read's `OSError` arm has no case.

## Not verified

- `ozciv audit` has not been run since L7, on the repository's files or on a copy: the whole run on a malformed file (exit 1, header alone, failed mark) is unexercised.
- The live site was not opened by this session.

## Next session

1. Renzo rules on the four gaps: take or leave each.
2. If he takes any, a Fable planning session cuts the ticket.
3. On Renzo's word, push `p6/6.4-l7-merged` and open its pull request (documents only); Renzo merges.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. A ticket for whichever of the four gaps Renzo takes.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. The word to push `p6/6.4-l7-merged` and open its pull request; and the merge.
  2. A ruling on L7's four gaps above.
  3. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  4. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove. It no longer fails the lint.
  5. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  6. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged`, `p6/6.4-l6-l7-tickets`, `l6-kind-tests` and `l7-grid-row-and-lint`, all merged.
  7. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  8. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  9. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  10. Eighteen retro entries are "proposed" in `docs/retro.md`.
  11. `tavrell-review`: two uncut tickets.
  12. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file. Check a change's formatting with `npx prettier --check <files>`; CI runs the whole-tree command.
- Counting carriage returns: in Git Bash here `grep -c $'\r' <file>` prints the file's line count, whatever its line endings. Use `tr -cd '\r' < <file> | wc -c`, or `git ls-files --eol`.
- A fault script that writes a file back with Python's `write_text` on Windows writes CRLF. Write bytes, restore with `git restore`, and compare `git hash-object` with the commit's blob.
- `grid_row` reads the frozen grid too: a `KeyError` from a field missing in the grid, or from a bug in `grid_row`, is reported at run time as a malformed metrics file. The tests on the committed files go red on such a bug.
- A value of the wrong kind that still formats (`land_iou: true` or `NaN`, `districts` as a list) gives a wrong row, not a failure; it shows only as a changed line in `git diff docs/DATA_AUDIT.md`.
- `src/test/made-up-grid.ts` holds one grid for three test files. A change to it moves the expected values of L5's rows 3 and 4 and L6's rows 3 and 4 together.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
