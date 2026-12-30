# HANDOFF — 2026-12-30 — Renzo is playing seed 22 in chat, now at turn 3; par is still undecided

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds ticket L9** (pull request 104). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** with `main` at `2ec0fa2` merged in. Documents only. `db58009` is the last pushed commit; everything after it is local. No pull request.
- **Done, 2026-12-27:** Renzo answered Q1 to Q31 and confirmed `docs/GAME.md`. A Fable session reviewed it (section 11) and Renzo answered its two questions (section 10). A second review on Opus found eight gaps; Renzo approved all eight fixes and they are in (`4200c23`, section 12).
- **Done, 2026-12-27: the throwaway simulation.** All eight checks pass on 100 seeds not used for tuning. The closest is check 1: the stronger search beats par on 84, and the limit is 80. Par takes under 1 second a game in Node on this computer; the browser is not tested.
- **The caveat:** it passes only because par's shortlist is cut from 15 hexes to 5. Par's own planner, allowed to see 15, beats that par on 96 of the 100 seeds, by 4.2 points at the median. Seeing longer routes wins; planning ahead adds little.
- **Done, 2026-12-27: a text version to play,** which Renzo chose before deciding about par. It is `play.cjs` in the simulation's folder; REPORT.md, "Playing it", has the commands.
- **2026-12-30: he did not get into the text version on his own.** His only log, `games/seed-22-1.jsonl`, has eight look-ups on turn 1, no purchase and no ended turn. He typed the brackets from the help text (`near Cairns [supply]`). His game window may still be open: leave it alone.
- **2026-12-30: he chose to play seed 22 in chat,** saved apart in `games-chat/`. The session shows each turn as a few priced choices, he picks one, and the session types it into the real program. Played so far:
  - Turn 1: he asked for my move and took it, four routes for 8 (Geelong and Swan Hill to Melbourne; Canberra and Wagga to Sydney). Then he chose Brisbane from five priced directions: five routes for 13. Ended at 65.7%.
  - Turn 2: he chose the Sydney detour (Shoalhaven to Snowy Mountains, 6) from four choices. Ended at 62.0%.
  - He has given no reason for a choice yet, though asked. His choices came from sets I made, so a win or a loss against par says little about his own play.
- **Now: turn 3 of 20, 39.7 money, nothing bought this turn, 44.9% served, average 63.8%, par 72.0% (its 20-turn result).** Greater Brisbane, Creswick and Moira are disrupted on turns 3 and 4; Southern Highlands, Queanbeyan and Kempsey come back on turn 4; Baw Baw, Warrnambool and Lower Hunter are warned, disrupted on turns 4 and 5.
- Par on the same seed ended turns 1 and 2 at 71.1% and 68.4%, an average of 69.7% against his 63.8%.
- **Turn 3 choices, priced** (share on turns 3, 4 and 6 if nothing else is bought; buying nothing gives 44.9, 45.7, 65.7):
  - Brisbane's supply to Sydney by Upper Hunter to Greater Sydney, 8: 49.8, 50.2, 66.4. Brisbane settles near 74%.
  - The same through Newcastle, 6 (Lake Macquarie - East to Greater Sydney, Lower Hunter to Maitland): 51.7, 46.7, 67.3. Lower Hunter's disruption cuts it on turns 4 and 5. Brisbane settles near 84%.
  - Melbourne's detour, 4 (Heathcote to Greater Melbourne): 47.9, 49.2, 65.7.
  - New supply, 13 (Gippsland - South West to Greater Melbourne, Dubbo to Orange, Upper Goulburn to Shepparton): 46.6, 47.4, 69.2.
  - Upper Hunter, Melbourne's detour, new supply and Lake Macquarie together, 30: 56.3, 57.2, 70.9.
- **NEXT: buy Renzo's turn 3 choice, end the turn and show him turn 4** in the same form. Then what happens to par. No screen before that. `docs/GAME.md` is unchanged; REPORT.md lists the edits to propose.

### What the chat game has shown so far (two turns, one seed)

- Turn 1 was close to mechanical: "most unused supply for the least money" led to the same first routes par bought. Turns 2 and 3 have real trade-offs, because a disruption can cut a network and the ways round it cost money.
- A disruption warned one turn ahead hit the city he had just paid to finish (Brisbane, turns 3 and 4).
- Several networks join more cheaply through a neighbour than straight to a city. A screen must make that visible; a list of direct routes hides it.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: outside the repo. The simulation's result, the numbers, the twelve readings chosen, what was not tested and how to run it again.
- `board-measure.cjs` in the same folder: the second review's script, also outside the repo. It builds the 157 places from `public/data/`, applies the sharing rule (GAME.md section 5, rule 3) and prints the figures of the second review. Run it from the repo root with `node`. The simulation has its own tested engine, `engine.cjs`.
- **Playing in chat**, all in `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\`:
  - To buy and end a turn, pipe the moves into the real program from that folder in Git Bash: `printf 'r\nroute A to B\ny\nend\nquit\n' | OZCIV_GAMES="$(cygpath -w "$PWD/games-chat")" node play.cjs 22`. `r` resumes; each `route` asks y/n. `end` cannot be undone.
  - `node chat-scan.cjs`: every route up to 10 money, with its points now and on the next three turns.
  - `node chat-price.cjs "Place A > Place B; Place C > Place D"`: a set of routes priced together. Both work on copies and use only disruptions already warned.
- The answers to Q1 to Q31 are the table in GAME.md section 13.
- The hand-off before this one, with the L9 session's test record and the full wording of each answer: `docs/handoff-archive/HANDOFF-2026-12-27-1034.md`.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.

- Context at this hand-off: 50% (198K of 400K), from the session's context gauge on 2026-12-30.

## Decisions and constraints

- **The simulation's numbers** are in its `config.json` and REPORT.md. They are not in GAME.md until Renzo approves them. Run it again if the rules or the figures change: of the shortlist lengths tried with them (4, 5, 6, 8, 15), only 5 passed both check 1 and check 3.
- **Changed from the grill, so do not go back to the old reading:** the score is the average of the 20 turns (R1, was turn 20 only); only newly served places pay income (section 12, fix 2, changes Q15); needs per person follow each supply's total (fix 1).
- Not proven: how the game feels to play. No person has finished a game.
- **In the chat game:** check every option against the disruptions already warned before showing it (turn 1's Sydney routes were recommended without that, and Queanbeyan cut them off next turn). Do not name a best option unless he asks. Do not look at later disruptions, and do not open `seeds-why.md` with him.
- Pushing, a pull request, merging and any new dependency wait for Renzo.

## Open threads

- **Opus-ready:** carry on the chat game; afterwards compare it with par's, allowing for the help he had. Also the "Opus-ready, later" list in `docs/AUDIT.md` §10, now without E1 and E2.
- **Still-needs-Fable:** nothing open now. The 2027 Census refresh (PLAN §14) gets its own Fable planning session later; it must also change the game version (GAME.md section 7).
- **Renzo-only:**
  1. Finish the chat game, or stop it when he has seen enough. Then par at 5 hexes: accept it, or change par or a rule.
  2. Whether to push this branch and open a pull request.
  3. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  4. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed" (twenty-three with L9's, then two more on 2026-12-27 and one on 2026-12-30); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
- **After that decision:** the game's look, in its own design session.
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

> Carry on my OzCiv chat game, seed 22, at turn 3. Read HANDOFF.md first. My turn 3 choice is: ______. Buy it, end the turn and show me turn 4 the same way. No push.
