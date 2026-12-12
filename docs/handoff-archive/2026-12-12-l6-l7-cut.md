# HANDOFF — 2026-12-12 — tickets L6 and L7 cut; nothing built, nothing in flight

## State now

- **`main` is at `3523d83`** (pull request 94, merged 2026-12-12: the record of L5's merge). `gh run list` on 2026-12-12 shows CI passed on `main` at that commit. The planning session reports that the Vercel deploy succeeded and that https://oz-civ.vercel.app returns 200; this session did not check either. Each merge to `main` is a production deploy.
- **Tickets L1 to L5 are merged.** The branch `p6/6.4-l5-merged` was pushed and merged as pull request 94; the last hand-off's line that it was not pushed is out of date.
- **Renzo ruled on the seven still-needs-Fable proposals on 2026-12-12**, word for word: "I'll go with your recommendation". Proposals 5 and 7 are ticket L6; 2, 3 and 6 are ticket L7; 4 (a Python lint gate) is left for now; 1 (CI's Playwright browsers and the Site job's limit) is left, because the planning session read the last eight Site jobs on `main` at 8 to 9.5 minutes each, against a limit of 15. The table is in `docs/PHASES.md`, above ticket L6.
- **This branch, `p6/6.4-l6-l7-tickets`**, cut from `main`, holds the two tickets: documents only. Not pushed, no pull request.
- No ticket is built or in flight. The hand-off before this one is `docs/handoff-archive/2026-12-12-l5-merged.md`; Fable's check of L5 is in `docs/handoff-archive/2026-12-12-l5-checked.md`.

## The two tickets (both Opus-ready, both in `docs/PHASES.md`)

- **L6 — a test of `kind` put back goes red, at the function and at its two callers.** L5's made-up grid moves to a new test helper, `src/test/made-up-grid.ts`, and gains a fifth cell, a sea wonder that has a region. L5's two tests in `topology.test.ts` read it; `names.test.ts` and `legendModel.test.ts` each get one test on it. Tests and one helper; no site code. Branch `l6-kind-tests`.
- **L7 — the Grid row's sort has a test, a malformed grid metrics file fails the audit, and the lint skips other sessions' worktrees.** Three files: `scripts/ozciv/audit.py` (`grid_audit` only), `scripts/tests/test_audit_grid.py`, `eslint.config.mjs`. Branch `l7-grid-row-and-lint`.
- They share no file, so either can be built first, each in its own session.
- **A ruling that narrows a proposal:** L7's ESLint entry is `.claude/worktrees/**`, not `.claude/`. `.claude/hooks/triage-reminder.mjs` is a committed file that ESLint reads and passes today, and `.claude/**` would stop that.
- **The pass mark is not disturbed by L7.** `reports/audit_pass.json` holds no hash of `audit.py`, of a test, of `eslint.config.mjs` or of `reports/grid/28/metrics.json`. The builder runs no `ozciv audit`; nothing has to be rerun.
- **A glossary line was added:** "Sea wonder", in PLAN §7's sense. The tickets use the word and the glossary did not have it.

## What this session verified, and what it did not

- **Verified, by prototypes written into the tree and taken out again** (the tree was clean of them before the commit):
  - L6: 61 tests in the three nearest files and 497 in all (59 and 495 on `main`); `npx prettier --check`, `npx eslint` and `npm run typecheck` pass; thirteen planted faults, each red on the row meant to catch it.
  - L7: 28 tests in `test_audit_grid.py` and 674 pipeline tests (11 and 657 on `main`); seven planted faults, each red; with the new tests on `main`'s `audit.py`, 15 fail and 13 pass; `npm run lint` goes from 5 errors to exit 0 in the main checkout; `git diff --stat main -- reports data public docs/DATA_AUDIT.md` printed nothing with the prototype in place.
  - Both patches pass `git apply --check` on `main` at `3523d83`. They are `l6-prototype.patch` and `l7-prototype.patch` in the shared notes folder, `C:\Users\RenzoWill\AppData\Roaming\Claude\side-session-notes\local_8e27c7c5-9d3e-4776-8c1a-77269ad5f3e4`.
- **Not verified:**
  - The Site job's timings (8 to 9.5 minutes), the Vercel deploy and the live site's 200: the planning session's reports.
  - `ozciv audit` was not run, on the real files or on a malformed metrics file. That a malformed file ends in exit 1, a header with no row and a failed mark rests on reading `audit.run`.
  - `npm run build` and `npm run test:e2e` were not run on either prototype.
  - No independent read of either ticket as the builder. The prototypes were written by the session that wrote the rulings.
- **Context:** this session read 64% of its 400K window (`get_usage`) before writing this hand-off, past the 50% line. The tickets were written before that reading; this file and the retro entry after it.

## Next session

1. On Renzo's word, push `p6/6.4-l6-l7-tickets` and open its pull request (documents only); Renzo merges.
2. Build L6 (Opus, effort low). Kickoff: "Read HANDOFF.md, then 'What CI holds tickets L3 and L4 to' and 'Later ticket L6' in docs/PHASES.md. Build L6 on l6-kind-tests. Stop before the pull request for Renzo's word."
3. Build L7 (Opus, effort low), in its own session. Kickoff: "Read HANDOFF.md, then 'What CI holds tickets L3 and L4 to' and 'Later ticket L7' in docs/PHASES.md. Build L7 on l7-grid-row-and-lint, tests first. Stop before the pull request for Renzo's word."
4. A fresh Fable session checks each build against the ticket's rulings, not against the prototype patch.

Items 2 and 3 do not wait for item 1: the tickets are in this branch, so a build reads them here or after the merge.

Later, in its own Fable planning session: the playable game (PLAN §2.2) and the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** tickets L6 and L7; the "Opus-ready, later" list in `docs/AUDIT.md` §10.
- **Still-needs-Fable:**
  1. One read of L6 and L7 as the builder, by a session that did not write them, if Renzo wants it before the builds. Neither ticket has had one.
  2. Left by Renzo's ruling, not open: a Python lint gate; CI's Playwright browsers and the Site job's limit (look again if the Site job nears 15 minutes).
- **Renzo-only:**
  1. The word to push `p6/6.4-l6-l7-tickets` and open its pull request, and the merge.
  2. `datacentre-layer-datasets-corrected-2026-12-11.md`, untracked in the root, fails `npm run format:check`. Move it or say where it belongs. Untouched.
  3. The worktree `.claude/worktrees/dazzling-shamir-be8c00`: keep or remove. L7 stops it failing the lint either way.
  4. A ruling he can still overturn: `reports/grid/28/metrics.json` is not bound by the pass mark.
  5. Stale local branches (listed in `docs/handoff-archive/2026-12-12-l5-cut.md`), plus `p6/6.4-l5-ticket`, `l5-city-hex-tests` and `p6/6.4-l5-merged`, all merged.
  6. A 4.1 GB copy of raw files in an old planning scratchpad (`...\Temp\claude\s\533306691579\scratchpad\out\raw_mod`). Deletable.
  7. The two old commits holding the home-network address and account path (AUDIT C3). Fable's advice is to leave them.
  8. The `/handoff` hook measures against the 1M countdown; the fix is in his `~/.claude/` config.
  9. Fourteen retro entries are "proposed" in `docs/retro.md`.
  10. `tavrell-review`: two uncut tickets.
  11. Repository monitoring, once traffic passes the trigger in `docs/MAINTAINING.md`.

## Gotchas

- In the main checkout, `npm run format:check` fails on the untracked root file, and `npm run lint` fails on the worktree until L7 is merged. Check a change with `npx prettier --check <files>` and `npx eslint <files>`; CI runs the whole-tree commands.
- ESLint reads dot-folders: `.claude/hooks/triage-reminder.mjs` is linted. `scripts/**` in its ignore list matches at the root only, not inside a worktree.
- `buildNameIndex` gives a city's `x` and `top` and no list of hexes: a hex lost from the names shows only if it is an extreme, or if it is moved (L5 ruling 2; L6 ruling 2).
- `siteData()` returns one shared object per test file. A test that needs changed data copies it.
- Every region in a city has exactly one hex on the committed files, so a fault that loses a region's second hex shows only on the made-up grid.
- `audit.run` removes the pass mark first and writes it last: a run that stops on an error leaves none.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data; after any `ozciv fetch` or an edit to a file the mark names, run `ozciv audit` (about 8 minutes) and commit its mark. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
