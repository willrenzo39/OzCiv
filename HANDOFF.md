# HANDOFF — 2026-12-12 — ticket L5 cut (tests for two of L3's gaps); nothing built

## State now

- **`main` is at `57acb53`** (pull request 89, merged: ticket L3 recorded as merged, documents only). Tickets L1 to L4 are all merged (pull requests 85, 79, 88 and 86). Each merge to `main` is a production deploy.
- **Renzo ruled on 2026-12-12** on the three gaps Fable's check found in L3's tests: gaps 1 and 2 are fixed together in one small ticket, and gap 3 (the grep pattern of L3's row 5) is left as it is. The ruling is recorded at the end of ticket L3 in `docs/PHASES.md`.
- **Ticket L5 is cut and Opus-ready**: "Later ticket L5" in `docs/PHASES.md`. It adds four tests to two files, `src/lib/names.test.ts` and `src/lib/topology.test.ts`, and changes no site code, no data and nothing a visitor sees. It is not built.
- **This branch's pull request** (`p6/6.4-l5-ticket`, documents only) holds the ruling, the ticket, its row in the readiness table of `docs/PHASES.md` §2, a retro entry and this file. The push and the pull request are Renzo's word; the merge is his.
- The hand-off before this one is `docs/handoff-archive/2026-12-10-after-l3-merged.md`.

## What ticket L5 rests on (run on 2026-12-12, Windows, `main` at `57acb53`)

- A prototype of the four tests was added to the two test files, run, saved as `l5-prototype.patch` in the shared notes folder, and taken out again. With it: the three nearest test files gave 59 passed (55 without), `npm test` 495 passed in 44 files, `npm run typecheck` passed, and `npx eslint` on the two files printed nothing.
- Faults planted one at a time, each file restored with `git restore`:
  - One hex dropped from the names' list alone: 11169 (Sydney, not on its edge) and 188 (Darwin, not on its edge) each turned L5's row 2 red and nothing else; 120, 153 and 154 (Darwin's edge) turned it red with L3's row 3.
  - Hex 11169 dropped from the note's list alone: L3's row 4 red. So the note gets no new test.
  - The rejected filter in `regionHexes`: L5's rows 3 and 4 red, L3's rows green. The rejected filter in a loop of `buildTopology`'s own: row 4 red alone.
- The figures of the ticket's ruling 7 were printed from the committed JSON by a Node script that reads none of the site's code.

## What was not verified

- No independent read of ticket L5 as the builder. The prototype was written by the session that wrote the rulings.
- Row 1's "it must fail on" (a loop in the test that skips a cell) was not planted; it holds by the row's literals.
- The planted-fault runs were the three nearest test files, not the whole suite.
- `npx prettier --check` was not run on the prototype by that name: the two files were written with `npx prettier --write` before the patch was saved.
- `npm run build`, `npm run test:e2e` and the pipeline's tests were not run: the ticket leaves them to CI and says so.
- Carried: no look at the running site after L3's merge; ruling 3's 0.15 ms a pass was not measured; there is no Python lint.

## Next session

1. On Renzo's word, push this branch and open its pull request; Renzo merges.
2. Build L5 (Opus, effort low). Kickoff: "Read HANDOFF.md, then 'What CI holds tickets L3 and L4 to' and 'Later ticket L5' in docs/PHASES.md. Build L5 on l5-city-hex-tests. Stop before the pull request for Renzo's word." It does not wait for item 1: the ticket is in this branch, so the build reads it here or after the merge.
3. A fresh Fable session checks the build before its push.
4. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`.
5. When Renzo gives the X thread's link and date, record them in `docs/launch/x-thread.md`.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** ticket L5. And the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable (proposed, each needs Renzo's word before a ticket is cut):**
  1. CI: cache the Playwright browsers or raise the Site job's 15-minute limit. The job timed out once on 2026-12-10 on a slow browser install.
  2. A test that exercises the capitals' sort in the Grid row (L1's test passes without the sort, because the metrics file is already in order).
  3. A malformed grid metrics file should fail the audit, not crash it (L1 ruled only on a missing file).
  4. A Python lint gate.
  5. New on 2026-12-12: a test of `kind` put back in `names.ts` or `legendModel.ts`, over the lists `regionHexes` returns, would pass every test, L5's included, because on today's files it drops no cell. Closing it means running the names and the note on a made-up grid. Not in Renzo's ruling, so not in L5.
  6. New on 2026-12-12: in the main checkout on Renzo's PC, `npm run lint` fails (5 errors) on JavaScript inside another session's worktree, `.claude/worktrees/dazzling-shamir-be8c00/scripts/.venv/`. ESLint's ignore list does not name `.claude/`. CI is not affected. A fix is one line of config, which is site tooling and so a ticket.
- **Renzo-only:**
  1. The word to push this branch and open its pull request, and the merge.
  2. `datacentre-layer-datasets-corrected-2026-12-11.md`, an untracked file in the repository's root: `npm run format:check` fails on it in the main checkout. Move it out, or say where it belongs. No session has touched it.
  3. The worktree `.claude/worktrees/dazzling-shamir-be8c00` (branch `claude/dazzling-shamir-be8c00`): keep it or remove it. See item 6 above.
  4. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  5. Sending the email to NCEI (the draft is in the shared notes folder, `two-tickets-handover.md`).
  6. The X thread's link and date.
  7. Stale local branches (sessions are not allowed `git branch -D`): `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, `p6/6.4-l4-ruling`, `p6/6.4-l4-fold`, `l1-audit-grid-row`, `l4-pass-mark`, `p6/6.4-l1-l4-merged`, `l3-region-hexes`, `p6/6.4-l3-merged`, and this branch once merged.
  8. A 4.1 GB copy of the raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). It can be deleted.
  9. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  10. The `/handoff` hook measures against the 1M countdown, so it refuses a hand-off the gauge calls due. The fix is in his config under `~/.claude/`.
  11. Eleven retro entries are still "proposed" in `docs/retro.md` (this session's included).
  12. `tavrell-review`: two uncut tickets, for that project's planning thread.
  13. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

55% of a 400,000 window (`get_usage`), read as this file was written. It was 47% after the session's reading and before its first write. At that first reading 26 points were messages and 21 were tools, skills, memory and the system prompt.

## Gotchas

- In the main checkout, `npm run format:check` and `npm run lint` fail today for the two causes above, neither in the repository. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- `buildNameIndex` gives a city's `x` and `top` and no list of hexes. To see whether a hex reached the names, move it and read `top` (ticket L5, ruling 2).
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. After any `ozciv fetch`, or an edit to one of the seven committed files the mark names, run `ozciv audit` (about 8 minutes) and commit its mark.
- Do not run `ozciv fetch` casually: it rewrites `data/raw/manifest.json`, whose hash the mark holds.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- The pull request template's first box asks for every check in CONTRIBUTING.md. A ticket that leaves some out cannot tick it; the ticket gives the words for the body.
- A squash merge leaves the branch's commit outside `main`. Compare the trees (`git diff --stat <branch> main`) to see that the work is in.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. No ruff is installed for `uv run --project scripts`. The Codex review bot is never re-triggered.
