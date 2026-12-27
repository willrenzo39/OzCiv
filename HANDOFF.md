# HANDOFF — 2026-12-27 — the playable game's design is finished and reviewed twice; the throwaway simulation is next, when Renzo starts it

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds ticket L9** (pull request 104). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** with `main` at `2ec0fa2` merged in. Documents only. `db58009` is the last pushed commit; everything after it is local. No pull request.
- **Done, 2026-12-27:** Renzo answered Q1 to Q31 and confirmed `docs/GAME.md`. A Fable session reviewed it (section 11) and Renzo answered its two questions (section 10). A second review on Opus found eight gaps; Renzo approved all eight fixes and they are in (`4200c23`, section 12).
- **In progress:** nothing. Nothing in the design waits on Renzo.
- **NEXT:** the throwaway simulation of GAME.md section 9, outside this repo, when Renzo starts it. No screen before it passes its eight checks.
- Context at hand-off: 56% used (222,803 of 400,000), read from `get_usage`.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\board-measure.cjs`: outside the repo. It builds the 157 places from `public/data/`, applies the sharing rule (GAME.md section 5, rule 3) and prints the figures of the second review. Run it from the repo root with `node`. It is a start for the simulation, not a tested library: it has no turns, money, planner or sea-crossing charge.
- The answers to Q1 to Q31 are the table in GAME.md section 13.
- The hand-off before this one, with the L9 session's test record and the full wording of each answer: `docs/handoff-archive/HANDOFF-2026-12-27-1034.md`.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.

## Decisions and constraints

- **Simulation limits:** throwaway, outside the repo, 100 seeds, the eight checks as written. If a check fails, change the numbers first; if that does not fix it, the rule goes back to Renzo.
- **What it sets:** the list in GAME.md section 10, "For the simulation to set". Start the scarcity figure at 1.
- **Changed from the grill, so do not go back to the old reading:** the score is the average of the 20 turns (R1, was turn 20 only); only newly served places pay income (section 12, fix 2, changes Q15); needs per person follow each supply's total (fix 1).
- **Speed is a constraint:** one sharing evaluation took about 0.6 ms unoptimised. The shortlists in sections 6 and 9 exist because of that; par has 10 seconds in the browser.
- Not proven: how the game plays. Both reviews argued from the rules and measured the board. The second was run by the session that wrote the first draft.
- Pushing, a pull request, merging and any new dependency wait for Renzo.

## Open threads

- **Opus-ready:** the simulation, once Renzo starts it. Also the "Opus-ready, later" list in `docs/AUDIT.md` §10, now without E1 and E2.
- **Still-needs-Fable:** nothing open now. The 2027 Census refresh (PLAN §14) gets its own Fable planning session later; it must also change the game version (GAME.md section 7).
- **Renzo-only:**
  1. Starting the simulation.
  2. Whether to push this branch and open a pull request.
  3. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  4. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed" (twenty-three with L9's, then two more on 2026-12-27); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
- **After the simulation passes:** the game's look, in its own design session.
- **L9, not run:** `npm run perf`, `npm run lighthouse`, `npm run shots` and the Python tests; nothing they measure was meant to change.

## Gotchas

- A planning session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens of tools, prompt, skills and memory), is at half the window before it asks anything. Read only the PLAN sections the task needs.
- `start_session` cannot start a session on a higher model than its own. Start it with a brief that says to wait, switch it with `set_session_model`, check that it is idle, then send the real brief.
- Vitest hides console output here: a throwaway test that measures something writes its result to a file outside the repo.
- `missing` defaults to false in `panel.ts`'s `emptyRow`. A new kind of missing row must set it to true; the all-regions test catches a miss only if the committed data has such a row.
- `FIRST_STAGE` and `REST` in `tests/size-lib.mjs` are a copy of `src/lib/data.ts`'s lists, because plain Node cannot run that file; a unit test fails if they differ.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.

## Resume prompt

> Build the throwaway simulation for OzCiv's playable game. Read HANDOFF.md first, then docs/GAME.md whole. Work in C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim, outside the repo. Report the eight checks of section 9 over 100 seeds, with the numbers you settled on. No screen, no push.
