# HANDOFF — 2026-12-10 — ticket L3 built (the hexes of each region, from one function)

## State now

- **`main` is at `feb829e`** (pull request 87, documents only). Tickets L1, L2 and L4 are merged.
- **Ticket L3 is built** on `l3-region-hexes`, cut from `main` at `feb829e`, in one commit. This branch's pull request waits for Fable's check and then Renzo's word; Renzo merges. Each merge to `main` is a production deploy.
- The previous hand-off (after L1 and L4 merged) is `docs/handoff-archive/2026-12-10-after-l1-l4-merged.md`.

## What was built

- `src/lib/topology.ts` exports `regionHexes(data: FirstStage): number[][]` (ruling 1): for each region, by region index, its hex ids ascending, with one filter, `hexes.region[id] >= 0` and no test of `kind` (ruling 2).
- `buildTopology` fills `Topology.regionHexes` from it; `buildNameIndex` (`src/lib/names.ts`) and `buildNoteCities` (`src/components/map/legendModel.ts`) call it in place of their own loops (ruling 3). Their now-unused `KIND_LAND` and `KIND_INSET` imports are gone. No signature changed.
- Tests added (no earlier test edited): rows 1 and 2 in `src/lib/topology.test.ts`, row 3 in `src/lib/names.test.ts`, row 4 in `src/components/map/legendModel.test.ts`, all on the committed site files through `siteData()`.

## What was verified, and how

- **Red first.** Before the code, `npx vitest run` on the three test files: `topology.test.ts` failed with `TypeError: regionHexes is not a function`; the other two files passed (41 tests), so rows 3 and 4 were green against `main`'s code with ruling 4's figures as written.
- **Planted faults** (each in `regionHexes`, restored after; `cmp` against a copy said restored):
  - drop each list's last id: rows 3 and 4 went red (and earlier tests: Sydney's label, row 5's boundary);
  - land hexes only: row 1 went red (and two earlier boundary tests); 3 failed of 55;
  - lists reversed: row 1 red (run alone with `-t "ticket L3"`), rows 3 and 4 red;
  - topology filled by another rule (`buildTopology` dropping each list's first id): row 2 red.
- **Row 5.** `git grep -nE "hexes\.region\[" -- src/lib/names.ts src/components/map/legendModel.ts` prints nothing. `git grep -n "regionHexes(data)" -- …` prints one line in each of the three files (topology.ts:102, names.ts:87, legendModel.ts:210). The same first pattern on `11fea65` prints the four lines the ticket names (names.ts 89, 90; legendModel.ts 217, 218).
- **Row 6.** `git diff --stat main -- src e2e tests` names exactly the six files.
- **Finish line**, run in one background script, each exit 0: the six-file vitest (6 files, 80 tests); `npm run format:check`; `npm run lint`; `npm run typecheck`; `npm test` (44 files, 491 tests); `npm run build`; `npm run test:e2e` (452 passed, 364 skipped, which are the project's phone/desktop splits); `npm run size` (first stage 67.5 KB gzipped, limit 500 KB). The full log is `C:\Users\RENZOW~1\AppData\Local\Temp\claude\s\899406286935\scratchpad\finish.log` (scratchpad: may be cleared).
- **Review.** An inline adversarial read of the diff: no import cycle (`topology.ts` imports only `data` and `hex`); the destructured names still used; no input surface, so the security pass found nothing to check. No findings. The `review` skill's two sub-agents were not run (effort-low ticket, 25 lines of code); Fable's check stands in for it.

## What was not verified

- No visual check of the running site; "no visible change" rests on rows 3 and 4 and the e2e suite passing.
- The four-passes-at-load timing of ruling 3 was not measured.
- The pipeline's tests were not run (the ticket leaves them out; no file under `scripts/` changed).
- CI has not run on this branch.

## Choices the ticket did not spell out (all mechanical)

1. The local in `names.ts` and `legendModel.ts` is named `hexesOf` (in `names.ts` it was `regionHexes`, which would now shadow the import).
2. `regionHexes` is declared after `buildTopology` in `topology.ts`, with a doc comment citing PLAN §7.
3. Row 1's test locates regions with `regionIndexOf(topo, code)`; row 3 finds each city by `shortName`, since `cities` is sorted by population.
4. Row 4 compares the `toFixed(2)` of the sums as strings, as the ticket's figures are written.
5. The `import { regionHexes }` line sits after `./hex` in `names.ts` and after `tokens` in `legendModel.ts`; prettier passed.

## Next session

1. Fable checks this build (the diff against rulings 1 to 4, the finish line again if wanted).
2. On Renzo's word, push this branch and open its pull request. The template's first box can be ticked: every Site check of CONTRIBUTING.md was run; the pipeline's tests were not, and the ticket says why.
3. When Renzo has sent the email to NCEI, record the date in `docs/decisions/0011-data-licence-rule.md`.
4. When Renzo gives the X thread's link and date, record them in `docs/launch/x-thread.md`.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:** none from this build. Carried (proposed, each needs Renzo's word before a ticket is cut):
  1. CI: cache the Playwright browsers or raise the Site job's 15-minute limit.
  2. A test that exercises the capitals' sort in the Grid row.
  3. A malformed grid metrics file should fail the audit, not crash it.
  4. A Python lint gate.
  5. Recording L3 as built/merged in `docs/PHASES.md` (its heading still says "not started"); left for the documents pass after merge.
- **Renzo-only** (carried):
  1. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  2. Sending the email to NCEI (the draft is in the shared notes folder, `two-tickets-handover.md`).
  3. The X thread's link and date.
  4. Stale local branches (sessions are not allowed `git branch -D`): `p3/3.3-remote-country-sentence`, `p3/3.3d-receipts`, `p6/6.4-linkedin-posted`, `p6/6.4-retro-rules-in-force`, `p6/6.4-retro-rules-second-pass`, `p6/6.4-section-d-chores`, `l2-tests-no-network`, `p6/6.4-l2-merged`, `p6/6.4-rulings-2026-12-09`, `p6/6.4-two-tickets`, `p6/6.4-l4-ruling`, `p6/6.4-l4-fold`, `l1-audit-grid-row`, `l4-pass-mark`, `p6/6.4-l1-l4-merged`, and this branch once merged.
  5. A 4.1 GB copy of the raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). It can be deleted.
  6. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  7. The `/handoff` hook measures against the 1M countdown, so it refuses a hand-off the gauge calls due. The fix is in his config under `~/.claude/`.
  8. Nine retro entries from 2026-12-07 to 2026-12-10 are still "proposed" in `docs/retro.md` (this build's included).
  9. `tavrell-review`: two uncut tickets, for that project's planning thread.
  10. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; this ticket touched none of the files the mark names.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- Carried: `npm run format:check` does not read `docs/`, `HANDOFF.md`, `scripts/` or `reports/`. No ruff is installed for `uv run --project scripts`. The Codex review bot is never re-triggered.
