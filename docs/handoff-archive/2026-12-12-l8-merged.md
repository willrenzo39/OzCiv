# HANDOFF — 2026-12-12 — ticket L8 merged (pull request 100); its three gaps await Renzo's ruling

## State now

- **`main` is at `b61b1df`**: pull request 100, ticket L8, merged 2026-12-12 09:23 UTC. L1 to L8 are merged. CI on `main` at `b61b1df` succeeded; the planning session reports Vercel's success and a 200 from https://oz-civ.vercel.app.
- **This branch, `p6/6.4-l8-merged`,** cut from `main` at `b61b1df`: one commit, documents only, recording the merge. Not pushed.
- **Fable's check of L8 passed**, with no fault in the build. Three gaps in the ticket are written as proposals under "Later ticket L8" in `docs/PHASES.md`; none is ruled.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-l8-checked.md`; it lists what the check ran.

## The three gaps (proposals, not ruled)

1. **One made-up file still stops the audit with a traceback:** `"capital_city": [1]` raises `IndexError` in `grid_row`. Ruling 8 names `IndexError` among those that must come through, so the build is as ruled.
2. A name added to either `except` passes all 45 tests (`AttributeError`, `IndexError`, `ZeroDivisionError` or `MemoryError` at the read).
3. `OSError` narrowed to `PermissionError` passes all 45, and so does the row's `try` moved up over `check_grid_metrics`.

## What this session ran

- `gh pr view 100`: merged, merge commit `b61b1df`. `gh run list --branch main`: CI at `b61b1df` succeeded.
- `git diff --stat l8-grid-audit-excepts main`: prints nothing, so the branch's work is all in `main`.
- `npx prettier --check` on this session's documents: passed.

## Not run / not verified

- No test, build or audit: this session changed documents only.
- Vercel's status and the site's answer are the planning session's report, not read here.
- The Linux run is done for the two `RecursionError` tests (CI's Pipeline job on `main`). The depths of the check's probe ran on Windows only.
- `ozciv audit` on a malformed grid metrics file is still unexercised.
- A lone surrogate in a capital's name comes back from `grid_audit` as a row that cannot be encoded as UTF-8; whether `audit.run`'s write then fails was not tried.
- The `review` and `renzo-security` skills were not run on L8; the security read was inline.

## Next session

1. Renzo rules on L8's three gaps.
2. If he takes any, a Fable planning session cuts the ticket.
3. On Renzo's word, push `p6/6.4-l8-merged` and open its pull request; Renzo merges.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. A ticket for whichever of L8's three gaps Renzo takes.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit.
- **Renzo-only:**
  1. A ruling on L8's three gaps (`docs/PHASES.md`, "Gaps in the ticket, as proposals", under L8). Gap 1 is the one that leaves a traceback.
  2. The word to push `p6/6.4-l8-merged` and open its pull request; and the merge.
  3. Whether a folder at the grid metrics path should be "missing" (as today) or "malformed". No ruling.
  4. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Untouched.
  5. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove.
  6. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  7. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests`, `p6/6.4-l5-merged`, `p6/6.4-l6-l7-tickets`, `l6-kind-tests`, `l7-grid-row-and-lint`, `p6/6.4-l7-merged`, `p6/6.4-l8-ticket` and `l8-grid-audit-excepts`, all merged.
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
