# HANDOFF — 2026-12-12 — ticket L8's build checked by Fable: passed; not pushed

## State now

- **`main` is at `26f0c75`**: pull request 99, the cut of ticket L8. L1 to L7 are merged.
- **This branch, `l8-grid-audit-excepts`,** cut from `main` at `26f0c75`: two commits, not pushed. `333b9b7` builds ticket L8 (Opus); the one on top records this check (documents only).
- **The check's verdict: passed.** No fault in the build. Three gaps in the ticket are written as proposals under "Later ticket L8" in `docs/PHASES.md`; none is ruled.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l8-built.md`.

## What the check found

- The build is the rulings, line for line: two exception names in `scripts/ozciv/audit.py`, 91 added lines in `scripts/tests/test_audit_grid.py`.
- **One made-up file still stops the audit with a traceback:** `"capital_city": [1]` raises `IndexError` in `grid_row`. Ruling 8 names `IndexError` among those that must come through, so the build is as ruled; whether to catch it is gap 1.
- Five planted faults pass all 45 tests (gaps 2 and 3): a name added to either `except` (`AttributeError`, `IndexError`, `ZeroDivisionError` or `MemoryError` at the read; `MemoryError` or `NotImplementedError` at the row); `OSError` narrowed to `PermissionError`; the row's `try` moved up over `check_grid_metrics`; and `is_file` replaced by `exists`, which the ticket already says.
- The two new failures hold the path, the exception's name and the interpreter's fixed words, never the file's text.

## What this session ran

- `uv run --project scripts pytest scripts/tests/test_audit_grid.py`: 45 passed. `uv run --project scripts pytest scripts/tests`: 691 passed. Python 3.12.10, Windows.
- `git ls-files --eol` on the two files: both `i/lf    w/lf`. `git diff main -- scripts/tests/test_audit_grid.py` removes no line. `git diff --stat main -- reports data public docs/DATA_AUDIT.md` prints nothing. `git hash-object reports/audit_pass.json`: `feae4b4a6d91c0d5d1f52ea8c8b592d118aff3f8`.
- `l8_check_faults.py` (shared notes folder): the ticket's thirteen faults, each red on exactly the tests the table names; seventeen more, twelve red and five green. `audit.py` restored byte for byte after each: `git hash-object` gives the commit's blob, 0 carriage returns in both files.
- `l8_check_probe.py` (same folder): `grid_audit` on made-up files in a temporary folder, about 5,400 calls. The results are in the ticket's "Check of the build".

## Not run / not verified

- `ozciv audit`, `ozciv build`, `ozciv fetch` (ruling 10). The whole audit on a malformed file is still unexercised.
- Any `npm` check. `npx prettier --check` on this check's four documents passed; CI's whole-tree `format:check` has not read them.
- Anything on Linux: CI's Pipeline job is the first run there of the `RecursionError` cases.
- The `review` and `renzo-security` skills; the security read was inline.
- A lone surrogate in a capital's name comes back from `grid_audit` as a row that cannot be encoded as UTF-8; whether `audit.run`'s write then fails was not tried.
- For the pull request body, the ticket's words under "What this finish line leaves out" still apply.

## Next session

1. On Renzo's word, push `l8-grid-audit-excepts` and open its pull request; Renzo merges.
2. Renzo rules on the three gaps. Any that is taken is cut as a ticket in a Fable planning session.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. A ticket for whichever of L8's three gaps Renzo takes.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. The word to push `l8-grid-audit-excepts` and open its pull request; and the merge.
  2. A ruling on L8's three gaps (`docs/PHASES.md`, "Gaps in the ticket, as proposals", under L8). Gap 1 is the one that leaves a traceback.
  3. Whether a folder at the grid metrics path should be "missing" (as today) or "malformed". No ruling.
  4. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  5. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove.
  6. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  7. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged`, `p6/6.4-l6-l7-tickets`, `l6-kind-tests`, `l7-grid-row-and-lint`, `p6/6.4-l7-merged` and `p6/6.4-l8-ticket`, all merged.
  8. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  9. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  10. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  11. Twenty-one retro entries are "proposed" in `docs/retro.md`.
  12. `tavrell-review`: two uncut tickets.
  13. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file. Check a change's formatting with `npx prettier --check <files>`; CI runs the whole-tree command.
- Counting carriage returns: in Git Bash here `grep -c $'\r' <file>` prints the file's line count. Use `tr -cd '\r' < <file> | wc -c`, or `git ls-files --eol`.
- A fault script that writes a file back with Python's `write_text` on Windows writes CRLF. Write bytes, or restore with `git restore`, and compare `git hash-object` with the commit's blob.
- Red test ids: read them from pytest's `--junitxml` file. Some ids hold spaces ("lists, never closed"), which breaks a parse of the `-rf` lines.
- `grid_row` reads the frozen grid too: a `KeyError` from a field missing in the grid, or from a bug in `grid_row`, is reported at run time as a malformed metrics file. The tests on the committed files go red on such a bug.
- A value of the wrong kind that still formats (`land_iou: true`, `NaN` or `1e400`, `districts` as a list) gives a wrong row, not a failure. `check_grid_metrics` prints a mismatched value whole.
- A patch of `Path.read_text` in a test goes inside `monkeypatch.context()` around the one call under test, so pytest's own reads never meet it.
- `src/test/made-up-grid.ts` holds one grid for three test files.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
