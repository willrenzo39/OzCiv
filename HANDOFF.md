# HANDOFF — 2026-12-10 — ticket L1 built: `ozciv audit` writes the Grid row

## State now

- **`main` is at `5adaaac`** (pull request 84). The site is live at https://oz-civ.vercel.app; each merge to `main` is a production deploy.
- **This branch, `l1-audit-grid-row`**, cut from `main` at `5adaaac`, holds ticket L1's build in one commit. Not pushed: the push and the pull request wait for Renzo's word.
- Changed: `scripts/ozciv/audit.py` (new `GRID_HEADINGS`, `grid_width_km`, `grid_line`, `grid_row`, `check_grid_metrics`, `grid_audit`; `render` takes `grid_table` and `grid_width_km`; `run` takes `grid_reports_dir`, default `reports/grid/`), new `scripts/tests/test_audit_grid.py`, this file, `docs/retro.md`.
- `ozciv audit` now writes the Grid row itself, so running it no longer removes the hand-written row. Ticket L4 is unblocked once this is merged.

## What was verified, and how (this session, 2026-12-10)

- `reports/grid/28/metrics.json` and `data/frozen/grid.v1.json` last changed 2026-11-28 (`git log`), before the ticket's values were printed on 2026-12-07.
- Tests written first and seen red (ImportError), then green. Acceptance rows 1–4 are tests in `test_audit_grid.py` (row 2: each of the six fields of ruling 5, changed alone, gives one failure naming it). The five earlier `render` calls pass unchanged.
- `uv run --project scripts pytest scripts/tests`: **620 passed** (609 before + 11 new).
- `uv run --project scripts ozciv audit` twice: both exit 0, "pass". After each, `git status` showed only the two code files: **`docs/DATA_AUDIT.md` and every report file unchanged byte for byte** (row 5 holds; second run changed nothing).
- `CONTRIBUTING.md` checks: `npm ci`, `format:check`, `lint`, `typecheck`, `npm test`, `build`, `test:e2e` (452 passed, the rest skipped by design): all exit 0.
- `ozciv fetch` was not run; `data/raw/` was already filled.

## What was not verified

- No ruff on this PC (`uv run ruff` not found), so Python lint/format was not run; CI may run it.
- Not read by a separate reader; Fable checks the build.

## Choices the ticket did not spell out (for Fable's check, not blocking)

1. When ruling 5's check fails, the Grid table gets **no row** (header only), and the failures fail the audit. The ticket says the audit fails but not whether the row is still written.
2. The path width in ruling 4's line reaches `render` through a second new argument, `grid_width_km` (default 28), since `render` does not see the grid. Ruling 3 names only `grid_table`.
3. Width in whole km is `round(hex_width_m / 1000)`; the Hex width cell is `hex_width_m / 1000` printed with `:g` ("28 km").

## Next session

1. Fable checks this build; then Renzo's word to push `l1-audit-grid-row` and open the pull request; Renzo merges.
2. Ticket L4's build session (Opus), after this is merged. It must not run `ozciv fetch` (L4's ruling 7 holds the manifest hash).
3. Ticket L3's build session at any time.
4. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`.
5. When Renzo gives the X thread's link and date, record it in `docs/launch/x-thread.md`.

Later, its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** L4 once this is merged; L3 now; the "Opus-ready, later" list in `docs/AUDIT.md` §10, less D1.
- **Still-needs-Fable:** check this build, including the three choices above. After L4's merge, mark D1 in `docs/AUDIT.md`.
- **Renzo-only:**
  1. The word to push this branch and open its pull request, then the merge.
  2. Whether L4's mark should name `reports/grid/28/metrics.json` (ruled not bound 2026-12-10). The path comes from `run`'s `grid_reports_dir` / `round(hex_width_m / 1000)` / `metrics.json`.
  3. Sending the email to NCEI (draft in the shared notes folder, `two-tickets-handover.md`).
  4. The X thread's link and date.
  5. Stale local branches (`git branch -D` is denied to sessions): `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, `p6/6.4-l4-ruling`, `p6/6.4-l4-fold`, and this branch once merged.
  6. A 4.1 GB copy of the raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`); it can go.
  7. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice: leave them.
  8. The `/handoff` hook measures against the 1M countdown: his config under `~/.claude/`.
  9. `tavrell-review`: two uncut tickets, for that project's planning thread.
  10. Repository monitoring once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

37% of a 400,000 window (`get_usage`, before writing this file).

## Gotchas

- `ozciv audit` is now safe to run in the repository on this branch: it rewrites the Grid row identically.
- No ruff installed for `uv run --project scripts`.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. Python output to a file is held until the script ends. The Codex review bot is never re-triggered.
