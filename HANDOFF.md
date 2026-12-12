# HANDOFF — 2026-12-12 — ticket L8 is cut (L7's four gaps); not built

## State now

- **`main` is at `c5a8f26`**: pull request 98, the record of L7's merge. L1 to L7 are all merged.
- **This branch, `p6/6.4-l8-ticket`,** cut from `main` at `c5a8f26`: documents only, one commit, not pushed. It cuts ticket L8 in `docs/PHASES.md`.
- **Ticket L8 is Opus-ready and not built.** Renzo was asked on 2026-12-12 whether to cut one ticket covering all four gaps of L7 and answered "Yes, cut it".
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l7-merged.md`.

## What L8 rules (the ticket is the spec; this is a summary)

- **Gap 1, the one change of code:** `RecursionError` joins the read's `except` in `grid_audit`, `OverflowError` joins the row's. Four cases.
- **Gap 2:** one line added to L1's missing-file test: the whole message, and that it is the only failure.
- **Gap 3:** twelve cases, five at the read and seven at the row, in which another exception is made to come through `grid_audit`.
- **Gap 4:** `Path.read_text` patched to raise `PermissionError`; the whole message asserted.
- Two files: `scripts/ozciv/audit.py` (two lines) and `scripts/tests/test_audit_grid.py`. 45 tests in the file (28 on `main`), 691 in the pipeline's suite (674).

## What this session ran

- A prototype of the two lines and the tests, in the working tree, then taken out again with `git restore`: the two files have the blobs they have on `main`.
- `uv run --project scripts pytest scripts/tests/test_audit_grid.py`: 45 passed. `uv run --project scripts pytest scripts/tests`: 691 passed.
- Thirteen faults planted one at a time by `l8-faults.py`, each red on the tests the ticket's table names and on no other; and one that stays green (`is_file` replaced by `exists`), written under "What the rows cannot see".
- Two probes of `grid_audit` on made-up files in a temporary folder: 308 digits formats and 309 raise `OverflowError`; a file parses at 2,996 deep and raises `RecursionError` from about 3,000.
- `git apply --check` on the saved patch: passed. `reports/audit_pass.json` has the blob it has on `main` (`feae4b4a…`).
- The patch and the fault script are `l8-prototype.patch` and `l8-faults.py` in the shared notes folder the ticket names.

## Not verified

- No run on Linux. CI's Pipeline job is the first run there of the two `RecursionError` cases.
- No independent read of the ticket as the builder.
- `ozciv audit` has not been run since L7, on the repository's files or on a copy. `ozciv build` and `ozciv fetch` were not run.
- None of the site's checks was run (`npm` anything): the branch changes documents only.
- The live site was not opened.

## Next session

1. On Renzo's word, push `p6/6.4-l8-ticket` and open its pull request (documents only); Renzo merges.
2. An Opus session builds L8 on `l8-grid-audit-excepts`, cut from `main` once this branch is merged. Kickoff is in the ticket.
3. A fresh Fable session checks the build.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** ticket L8. The "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. The check of L8's build.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. The word to push `p6/6.4-l8-ticket` and open its pull request; and the merge.
  2. Whether a folder at the grid metrics path should be "missing" (as today) or "malformed". No ruling; L8 adds no test for it.
  3. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  4. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove.
  5. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  6. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged`, `p6/6.4-l6-l7-tickets`, `l6-kind-tests`, `l7-grid-row-and-lint` and `p6/6.4-l7-merged`, all merged.
  7. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  8. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  9. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  10. Nineteen retro entries are "proposed" in `docs/retro.md`.
  11. `tavrell-review`: two uncut tickets.
  12. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file. Check a change's formatting with `npx prettier --check <files>`; CI runs the whole-tree command.
- Counting carriage returns: in Git Bash here `grep -c $'\r' <file>` prints the file's line count. Use `tr -cd '\r' < <file> | wc -c`, or `git ls-files --eol`.
- A fault script that writes a file back with Python's `write_text` on Windows writes CRLF. Write bytes, or restore with `git restore`, and compare `git hash-object` with the commit's blob.
- `grid_row` reads the frozen grid too: a `KeyError` from a field missing in the grid, or from a bug in `grid_row`, is reported at run time as a malformed metrics file. The tests on the committed files go red on such a bug.
- A value of the wrong kind that still formats (`land_iou: true`, `NaN` or `1e400`, `districts` as a list) gives a wrong row, not a failure.
- A patch of `Path.read_text` in a test goes inside `monkeypatch.context()` around the one call under test, so pytest's own reads never meet it.
- `src/test/made-up-grid.ts` holds one grid for three test files.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
