# HANDOFF — 2026-12-10 — tickets L1 and L4 merged; the pass mark is in force

## State now

- **`main` is at `e9bf3c6`** (pull request 86, ticket L4, merged 2026-12-10). CI passed on `main` at that commit ("Site" and "Pipeline"), Vercel's deploy succeeded and https://oz-civ.vercel.app answered 200. Each merge to `main` is a production deploy.
- **Ticket L1 is merged** (pull request 85, `591ea67`, 2026-12-10): `ozciv audit` writes the Grid row of `docs/DATA_AUDIT.md` from the frozen grid and its metrics.
- **Ticket L4 is merged** (pull request 86): `ozciv audit` removes `reports/audit_pass.json` first and writes it last; `ozciv build` writes no site file unless the committed mark says passed with the same thirteen hashes (four tables, nine input files). Finding D1 of `docs/AUDIT.md` is closed.
- **The cost of the pass mark:** after any `ozciv fetch`, or any edit to one of the seven committed files the mark names (`data/curated/spot_values.csv`, the frozen grid, the badges, the yields, and the three curated lists), run `ozciv audit` (about 8 minutes) and commit its mark. Otherwise the build refuses and ruling 6's tests are red in CI.
- **This branch's pull request** (`p6/6.4-l1-l4-merged`, documents only) records both merges in `docs/PHASES.md` (the two rows and headings), `docs/AUDIT.md` (D1 and F3 done), `docs/GLOSSARY.md` (the pass mark's entry) and this file. The push and the pull request are Renzo's word; the merge is his.
- The hand-off the L4 build wrote, with its full verification log and the seven choices it flagged, is `docs/handoff-archive/2026-12-10-l4-built.md`.
- The LinkedIn post went out on 2026-12-07. Renzo has said the X thread is posted; its link and date are not yet in `docs/launch/x-thread.md`.

## Fable's check of L4 (2026-12-10, before the push)

- The diff read against rulings 1 to 5: it matches. `cli.py` and the earlier tests are untouched. The committed mark is ruling 7's fourteen values.
- 657 pipeline tests pass. Run again on the real files: `ozciv audit` exit 0 with the tree clean after (the same mark byte for byte); `ozciv build --out <scratch>` exit 0, nine files equal to `public/data/`.
- Attacks on `passmark.read` and `passmark.check` (bad bytes, a byte-order mark, `null`, `passed` as 1, a mark with only `passed`, an extra key, an empty terrain hash): each behaved as ruled.
- The builder's seven flagged choices: all accepted as mechanical.

## What was not verified

- Row 8 on the real files (the build refusing after an unaudited edit and after a failed audit) rests on the builder's report. Row 8(b)'s line naming the spot value was seen through `audit.run`, not through the `ozciv audit` command.
- The Site checks were not run locally for L4; CI ran them on the pull request and on `main`.
- There is no Python lint, locally or in CI.

## Next session

1. On Renzo's word, push this branch and open its pull request; Renzo merges.
2. Ticket L3's build session (Opus, branch `l3-region-hexes` from `main`), at any time on Renzo's word. It touches no file L1 or L4 touched.
3. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`.
4. When Renzo gives the X thread's link and date, record them in `docs/launch/x-thread.md`.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** ticket L3; the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable (proposed, each needs Renzo's word before a ticket is cut):**
  1. CI: cache the Playwright browsers or raise the Site job's 15-minute limit. The job timed out once on 2026-12-10 on a slow browser install.
  2. A test that exercises the capitals' sort in the Grid row (L1's test passes without the sort, because the metrics file is already in order).
  3. A malformed grid metrics file should fail the audit, not crash it (L1 ruled only on a missing file).
  4. A Python lint gate.
- **Renzo-only:**
  1. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  2. Sending the email to NCEI (the draft is in the shared notes folder, `two-tickets-handover.md`).
  3. The X thread's link and date.
  4. Stale local branches (sessions are not allowed `git branch -D`): `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, `p6/6.4-l4-ruling`, `p6/6.4-l4-fold`, `l1-audit-grid-row`, `l4-pass-mark`, and this branch once merged.
  5. A 4.1 GB copy of the raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). It can be deleted.
  6. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  7. The `/handoff` hook measures against the 1M countdown, so it refuses a hand-off the gauge calls due. The fix is in his config under `~/.claude/`.
  8. Eight retro entries from 2026-12-07 to 2026-12-10 are still "proposed" in `docs/retro.md`.
  9. `tavrell-review`: two uncut tickets, for that project's planning thread.
  10. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Context at hand-off

43% of a 400,000 window (`get_usage`), read before this file was written. The session had been summarised at 51% shortly before.

## Gotchas

- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. A refused build says why and names the keys that differ.
- While a real `ozciv audit` runs (about 8 minutes) the mark is absent, so ruling 6's tests fail if run meanwhile.
- Do not run `ozciv fetch` casually: it rewrites `data/raw/manifest.json`, whose hash the mark holds.
- In a background run's log, keep the whole output of `ozciv audit`: its failure lines come before its last lines.
- The pull request template's first box asks for every check in CONTRIBUTING.md. A pipeline-only ticket that leaves the Site checks out cannot tick it; say so in the body.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. No ruff is installed for `uv run --project scripts`. The Codex review bot is never re-triggered.
