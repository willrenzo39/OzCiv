# HANDOFF — 2027-01-01 — The seed 22 chat game is finished: 74.9 against par's 72.0. Par is the next decision

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds ticket L9** (pull request 104). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** with `main` at `2ec0fa2` merged in. Documents only. `db58009` is the last pushed commit; everything after it is local. No pull request.
- **Done, 2026-12-27:** Renzo answered Q1 to Q31 and confirmed `docs/GAME.md`. Two reviews followed (sections 11 and 12); he answered both questions and approved all eight fixes, and they are in (`4200c23`).
- **Done, 2026-12-27: the throwaway simulation.** All eight checks pass on 100 seeds not used for tuning. The closest is check 1: the stronger search beats par on 84, and the limit is 80. Par takes under 1 second a game in Node on this computer; the browser is not tested.
- **The caveat:** it passes only because par's shortlist is cut from 15 hexes to 5. Par's own planner, allowed to see 15, beats that par on 96 of the 100 seeds, by 4.2 points at the median. Seeing longer routes wins; planning ahead adds little.
- **Done, 2027-01-01: Renzo finished one full game, seed 22, in chat.** He had not got into the text version on his own (`games/seed-22-1.jsonl`, 2026-12-30: eight look-ups, no purchase; that game window may still be open, so leave it alone). So a session showed each turn as a table of priced choices, he picked, and the session typed it into the real program. The save is `games-chat/seed-22-1.jsonl`.
- **The result: 74.9 against par's 72.0, a win by 2.9.** The program's score matches the mean of the 20 logged shares (74.906). He was ahead of par on 16 of the 20 turns: every turn from turn 5 on.

  | Turn | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Renzo | 65.7 | 62.0 | 56.3 | 57.2 | 73.6 | 76.1 | 74.5 | 77.0 | 76.9 | 76.3 |
  | Par | 71.1 | 68.4 | 62.8 | 63.5 | 72.9 | 74.4 | 73.6 | 71.2 | 70.1 | 72.8 |

  | Turn | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Renzo | 76.2 | 77.7 | 78.2 | 82.1 | 83.4 | 73.4 | 73.8 | 87.4 | 85.2 | 85.1 |
  | Par | 73.5 | 74.3 | 74.8 | 71.2 | 72.1 | 71.7 | 72.5 | 76.7 | 76.3 | 76.0 |

- **What he bought:** turns 1 to 16 are in the archived hand-off named below. Turn 17: nothing, saving 18.35. Turn 18: the other four Adelaide routes, the Shepparton detour and South Coast (31). Turn 19: ways round Nerang and Latrobe Valley, Lachlan Valley science (6). Turn 20: ways round Mudgeeraba and Snowy Mountains, six Adelaide science steps (20).
- **WAITING ON RENZO: the game's two questions.** He has not answered them, and nobody may answer for him: (1) Did the result feel earned? (2) Was choosing where to invest interesting? They bear on the par decision, so ask them first. To save his exact words, from the simulation's folder in Git Bash: `printf 'r\n<answer 1>\n<answer 2>\n' | OZCIV_GAMES="$(cygpath -w "$PWD/games-chat")" node play.cjs 22`. Each answer is one line. Anything typed there is saved as an answer, `quit` included.
- **NEXT: ask Renzo those two questions, then take him through what happens to par** (next section). No screen before that. `docs/GAME.md` is unchanged; REPORT.md, "Changes to propose for GAME.md", lists the edits to propose.

## The par decision: what this game adds

- **The choices, from REPORT.md:** the checks are met, so par at 5 hexes can stand, with GAME.md saying plainly that longer routes are what the player can see and par cannot. If winning feels automatic: a stronger par (15 hexes) with a different idea of winning, since clear wins over it are rare; or a rule change that rewards planning ahead. That is why his answer to "did it feel earned?" comes first. All are Renzo's.
- **On seed 22, a par that sees further is not much stronger:** 72.0 at 5 hexes, 72.5 at 6, 72.6 at 8, 73.0 at 15. Renzo's 74.9 beats all four. One seed only: over the 100 seeds the gap between 5 and 15 was 4.2 at the median.
- **Long routes were a large part of his game:** 11 of his 60 routes were longer than 5 hexes, for 118 of his 254 route money. Par can never buy those.
- **They spent differently:** Renzo put 254 into routes and 27 into investing (11 steps); par put 142 into routes and 139 into investing.
- **Do not read the win as unaided play.** The sessions made every set he chose from, priced it turns ahead and searched for the ways round. On turns 4 to 6 he took the first button shown, so from turn 7 the choices were numbered, cheapest first, with no buttons. He gave no reason for any choice, though asked more than once. Why he won has not been tested.

### What the chat game showed (20 turns, one seed)

- Turn 1 was close to mechanical: "most unused supply for the least money" led to par's own first routes. Later turns have real trade-offs, because a disruption can cut a network and the ways round it cost money.
- Disruptions hit the city he had just paid to finish (Brisbane, turns 3 and 4) and cut the long Queensland link twice (turns 6 and 7); each way round was cheap (1 to 9).
- Several networks join more cheaply through a neighbour than straight to a city (North Queensland by Mackay). A screen must make that visible; a list of direct routes hides it.
- **"The effect before paying" (GAME.md section 8) shows this End turn only.** Detours and first legs show +0.00 when bought and pay off a turn or two later, so that figure alone makes good purchases look useless.
- **Pairs matter.** On turn 7 one detour alone lowers the share and the pair raises it by 6.8 points on turn 8. On turn 19 the way round Snowy Mountains was worth 0.5 next turn alone and 4.4 with the way round Nerang.
- **Joining networks moves need as well as supply.** The south-east join took Melbourne from 40% to 71% and Sydney from 89% to 69% in one purchase. A screen must show who loses.
- Every share shown on turns 7 to 20 came out as priced for that turn. Further out, new warnings change it: turn 20 was priced at 87.0 on turn 18 and at 77.6 on turn 19 for the same purchases.
- **The ways round have become upkeep (my reading).** From turn 10 a warned disruption threatened a long link to a big city almost every turn, and the way round cost 1 to 6. On turn 19, 1 money was worth 6.6 points. That is hardly a choice.
- **Nothing has to be bought before the turn it works on.** A way round can wait until the disruption is on, at the same price, and waiting shows the next warnings first.
- **Saving for a big link is the other real choice,** and a list cut off at the money in hand hides it: the Tasmania link (38) appeared only on turn 13, when he could first pay for it.
- **The last turns were nearly flat.** On turn 20, once both ways round were bought (5 money), every use of the last 15 money was within 0.06 of a point on the final score. The result was also settled by then: he needed only 27% on turn 20.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: outside the repo. The simulation's result, the numbers, the twelve readings chosen, what was not tested and how to run it again.
- `board-measure.cjs` in the same folder: the second review's script, also outside the repo. It prints that review's figures from `public/data/`; run it from the repo root with `node`. The simulation has its own tested engine, `engine.cjs`.
- **The chat game's scripts** are the `chat-*.cjs` files in that folder; each says on its first line how to call it. They rebuild the saved game and price on copies. `chat-path.cjs` prices a plan with the real money rule; `chat-plans.cjs` searches spreads of purchases over turns (check its winners with `chat-path.cjs`); `chat-last.cjs` and `chat-stack.cjs` are for a last turn. A new chat game needs another seed and the save's name changed in `chat-lib.cjs`, `chat-par.cjs`, `chat-log.cjs` and `chat-check.cjs`.
- **Always set `OZCIV_GAMES` when running `play.cjs` for a chat game.** Without it the program uses `games/`, where Renzo's own game is.
- The answers to Q1 to Q31 are the table in GAME.md section 13.
- Hand-off before this one, with the table of purchases for turns 1 to 16: `docs/handoff-archive/HANDOFF-2027-01-01-1947.md`. The one with the L9 session's test record and the full wording of each answer: `docs/handoff-archive/HANDOFF-2026-12-27-1034.md`.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.
- Context at this hand-off: 50% (198K of 400K), from the app's context gauge, 2027-01-01.

## Decisions and constraints

- **The simulation's numbers** are in its `config.json` and REPORT.md. They are not in GAME.md until Renzo approves them. Run it again if the rules or the figures change: of the shortlist lengths tried with them (4, 5, 6, 8, 15), only 5 passed both check 1 and check 3.
- **Changed from the grill, so do not go back to the old reading:** the score is the average of the 20 turns (R1, was turn 20 only); only newly served places pay income (section 12, fix 2, changes Q15); needs per person follow each supply's total (fix 1).
- Not proven: how the game feels to play unaided. The one finished game was played with a session pricing every choice.
- **If another game is played in chat:** check every option against the disruptions already warned before showing it. Do not name a best option unless he asks. Do not look at later disruptions, and do not open `seeds-why.md` with him.
- Pushing, a pull request, merging and any new dependency wait for Renzo.

## Open threads

- **Opus-ready:** if Renzo wants it before deciding, compare his game with par's in more depth (which purchases made the 2.9 points), allowing for the help he had. Also the "Opus-ready, later" list in `docs/AUDIT.md` §10, now without E1 and E2.
- **Still-needs-Fable:** nothing open now. The 2027 Census refresh (PLAN §14) gets its own Fable planning session later; it must also change the game version (GAME.md section 7).
- **Renzo-only:**
  1. The game's two questions (above).
  2. Par at 5 hexes: accept it, or change par or a rule.
  3. Whether to push this branch and open a pull request.
  4. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  5. One new pull request on GitHub since the last `/triage`; not looked at.
  6. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed" (twenty-three with L9's, then two more on 2026-12-27, one each on 2026-12-30 and 2026-12-31, and four on 2027-01-01); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
- **After the par decision:** the game's look, in its own design session.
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

> My OzCiv chat game is finished: 74.9 against par's 72.0. Read HANDOFF.md first. Ask me the game's two questions and save my answers, then take me through what happens to par. No push.
