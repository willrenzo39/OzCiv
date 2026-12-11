# HANDOFF — 2026-12-10 — ticket L3 merged; tickets L1 to L4 are all in

## State now

- **`main` is at `bbc759f`** (pull request 88, ticket L3, merged 2026-12-10). Read on 2026-12-10 after the merge: the CI run on `main` at that commit succeeded and https://oz-civ.vercel.app answered 200. Each merge to `main` is a production deploy.
- **Tickets L1, L2, L3 and L4 are all merged** (pull requests 85, 79, 88 and 86). No ticket is cut and unbuilt.
- **Ticket L3:** `regionHexes(data)` in `src/lib/topology.ts` is the one place a region's hexes are worked out, with one filter (the cell has a region). `buildTopology`, `buildNameIndex` and `buildNoteCities` call it. No visible change. Finding E3 of `docs/AUDIT.md` is closed.
- **The cost of the pass mark** (ticket L4): after any `ozciv fetch`, or any edit to one of the seven committed files the mark names (`data/curated/spot_values.csv`, the frozen grid, the badges, the yields, and the three curated lists), run `ozciv audit` (about 8 minutes) and commit its mark. Otherwise the build refuses and ruling 6's tests are red in CI.
- **This branch's pull request** (`p6/6.4-l3-merged`, documents only) records the merge in `docs/PHASES.md` (L3's row and heading, and three gaps in its tests at the end of the ticket), `docs/AUDIT.md` (E3 done; proposal 3's bullet), `docs/retro.md` and this file. The push and the pull request are Renzo's word; the merge is his.
- The hand-off the L3 build wrote, with its verification log and its five choices, is `docs/handoff-archive/2026-12-10-l3-built.md`.
- The LinkedIn post went out on 2026-12-07. Renzo has said the X thread is posted; its link and date are not yet in `docs/launch/x-thread.md`.

## Fable's check of L3 (2026-12-10, before the push, Windows)

- The diff read against rulings 1 to 4: it matches. Six files under `src`, no other; no earlier test has a removed line.
- The finish line run again, each command exit 0: the six-file vitest (80 tests), `format:check`, `lint`, `typecheck`, `npm test` (491 tests, 44 files), `build`, `test:e2e` (452 passed, 364 skipped), `size` (first stage 67.5 KB of 500).
- A script that reads the committed JSON and none of the site's code gave every figure of the ticket: the 340 lists, the same under both filters; 11,333; 234; the sha256; ruling 4's table.
- A scratch test with `main`'s three files beside the branch's: the whole name index, the note's cities and the topology were equal on the committed site files.
- Ten planted faults, each restored: rows 1 to 4 each went red on the faults they can catch. The builder's five choices: all accepted as mechanical.
- The full report is `l3-check-by-fable.md` in the shared notes folder.

## What was not verified

- No look at the running site and no pixel comparison, before or after the merge. "No visible change" rests on the comparison above and the e2e suite.
- Ruling 3's 0.15 ms a pass was not measured.
- The pipeline's tests were not run locally for L3 (no file they read changed); CI ran them.
- That rows 1 and 2 were red before the function existed rests on the builder's report (`main` had no `regionHexes` export then).
- There is no Python lint, locally or in CI.

## Next session

1. On Renzo's word, push this branch and open its pull request; Renzo merges.
2. ~~When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`.~~ Done: sent and answered on 2026-12-11; recorded in ADR 0011, "NCEI's answer".
3. When Renzo gives the X thread's link and date, record them in `docs/launch/x-thread.md`.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable (proposed, each needs Renzo's word before a ticket is cut):**
  1. CI: cache the Playwright browsers or raise the Site job's 15-minute limit. The job timed out once on 2026-12-10 on a slow browser install.
  2. A test that exercises the capitals' sort in the Grid row (L1's test passes without the sort, because the metrics file is already in order).
  3. A malformed grid metrics file should fail the audit, not crash it (L1 ruled only on a missing file).
  4. A Python lint gate.
  5. L3's row 3 cannot see a missing hex that is not on a city's edge; Darwin's four hexes are held by that row alone. A test that counts each city's hexes in the names would close it.
  6. L3's row 2 cannot tell the two filters apart on today's files. A small made-up grid with a coast-ring cell that has a region would.
  7. L3's row 5 greps for `hexes\.region\[`; a loop written with a destructured `region[id]` would pass it.

  Items 5 to 7 are set out at the end of ticket L3 in `docs/PHASES.md`.
- **Renzo-only:**
  1. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  2. ~~Sending the email to NCEI (the draft is in the shared notes folder, `two-tickets-handover.md`).~~ Done: sent and answered on 2026-12-11.
  3. The X thread's link and date.
  4. Stale local branches (sessions are not allowed `git branch -D`): `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, `p6/6.4-l4-ruling`, `p6/6.4-l4-fold`, `l1-audit-grid-row`, `l4-pass-mark`, `p6/6.4-l1-l4-merged`, `l3-region-hexes`, and this branch once merged.
  5. A 4.1 GB copy of the raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). It can be deleted.
  6. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  7. The `/handoff` hook measures against the 1M countdown, so it refuses a hand-off the gauge calls due. The fix is in his config under `~/.claude/`.
  8. Ten retro entries are still "proposed" in `docs/retro.md` (this pass's included).
  9. `tavrell-review`: two uncut tickets, for that project's planning thread.
  10. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

47% of a 400,000 window (`get_usage`), read before this file was written.

## Gotchas

- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. A refused build says why and names the keys that differ.
- While a real `ozciv audit` runs (about 8 minutes) the mark is absent, so ruling 6's tests fail if run meanwhile.
- Do not run `ozciv fetch` casually: it rewrites `data/raw/manifest.json`, whose hash the mark holds.
- In a background run's log, keep the whole output of `ozciv audit`: its failure lines come before its last lines.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- The pull request template's first box asks for every check in CONTRIBUTING.md. A ticket that leaves the Site checks or the pipeline's tests out cannot tick it; say so in the body.
- A squash merge leaves the ticket's branch commit outside `main`: `git merge-base --is-ancestor` says no. Compare the trees (`git diff --stat <branch> main`) to see that the work is in.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. No ruff is installed for `uv run --project scripts`. The Codex review bot is never re-triggered.
