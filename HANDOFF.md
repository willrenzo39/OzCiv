# HANDOFF — 2026-12-27 — ticket L9 built (Opus): audit findings E1 and E2 closed; session 8.0 (the playable game) open on this branch

## State now

- **`main` holds ticket L9** (pull request 104, branch `l9-missing-and-first-stage`, cut from `main` at `9c0f26a`). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** cut from `main` at `9c0f26a`, with `main` at `2ec0fa2` merged in on 2026-12-27. Session 8.0, the grill for the playable game, has started; its settled and open questions are under "Next session". Documents only. Pushed on 2026-12-27; no pull request yet.
- L9 is not in `docs/PHASES.md`. Its spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.
- **E1:** `panel.ts` sets `missing` (true or false) on every row; `compare.ts` carries it to each side; `MetricRow` and `CompareView` read it and compare no words.
- **E2:** `FIRST_STAGE` and `REST` are in `tests/size-lib.mjs`, and `tests/size.mjs` imports them. They are still a copy of `src/lib/data.ts`'s lists, because plain Node cannot run that file; a unit test fails if they differ.
- The hand-off before this one is `docs/handoff-archive/2026-12-12-after-7.0-datacentre-ruled.md`.

## What the L9 session ran

- A throwaway test (deleted, never committed) rendered `MetricRow` for all 9,860 rows and `CompareBody` for each of the 340 regions against the next, before and after the change: the same sha256, `6b935e2d…e3b5`.
- Seven planted faults, each restored byte for byte: three missing rows set to false, one present row set to true, `compare.ts` always false, `"map"` dropped from `data.ts`'s first stage, `"map"` repeated in `REST`. Each turned its own new test red and no other new test.
- Three review agents on the code commit `4b40e36` (standards, security, spec): no Critical or Warning, no spec gap or mismatch. One comment in `size-lib.mjs` was made clearer.
- On `4b40e36`, in this order, each exit 0: `format:check`, `lint`, `typecheck`, `npm test` (501 passed), `build`, `size` (first load 179.7 KB, first stage 67.5 KB), `test:e2e` (452 passed, 364 skipped). The only code change after that is the comment in `size-lib.mjs`; the rerun on the final commit is printed in the session, not here.

## Not run / not verified

- The reviewers read the code, not the documents written after it.
- Beyond the spec: one more test, in `compare.test.ts`, that each side carries its own panel's field.
- The render hash covers closed rows only: a row's open source note was not rendered. L9 did not touch that code.
- `npm run perf`, `npm run lighthouse`, `npm run shots` and the Python tests: not run; nothing they measure was meant to change.

## Next session

1. Carry on session 8.0 on `p8/8.0-game-grill`: the planning grill for the playable game (PLAN §2.2). It started on 2026-12-12, in the archived session "OzCiv planning: the playable game, first grill".
   - **Settled 2026-12-12:**
     - Q1 player: Renzo.
     - Q2 session: a strategy challenge of 20 to 30 minutes with an end, built so it can run longer or lean towards learning later.
     - Q3 loop: Connect. Invest in regions or link them, with hex distance as the cost.
     - Q4 winning: beat a par score, no computer opponent.
   - **Settled 2026-12-27:**
     - Q5 static: yes. No accounts and no LLM at runtime.
     - Q6 role: a national planner.
     - Q7 what changes between games: a seed.
   - **Next:** no question is waiting on Renzo. The grill goes on from Q8, which is not written yet.

Later, in its own Fable planning session: the 2027 Census refresh (PLAN §14).

## Tier-tagged open items

- **Opus-ready:** the "Opus-ready, later" list in `docs/AUDIT.md` §10, now without E1 and E2.
- **Still-needs-Fable:** nothing open.
- **Renzo-only:**
  1. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  2. Carried from the last hand-off and not re-checked, except where noted: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; twenty-three retro entries "proposed" (counted today, with L9's); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`. The worktree `dazzling-shamir-be8c00` is no longer in `git worktree list`.

## Gotchas

- A planning session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens of tools, prompt, skills and memory), is at half the window before it asks anything. Read only the PLAN sections the task needs.
- Vitest hides console output here: a throwaway test that measures something writes its result to a file outside the repo.
- `missing` defaults to false in `panel.ts`'s `emptyRow`. A new kind of missing row must set it to true; the all-regions test catches a miss only if the committed data has such a row.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.
