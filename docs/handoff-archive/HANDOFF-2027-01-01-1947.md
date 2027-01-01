# HANDOFF — 2027-01-01 — Renzo is playing seed 22 in chat, now at turn 17; par is still undecided

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds ticket L9** (pull request 104). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** with `main` at `2ec0fa2` merged in. Documents only. `db58009` is the last pushed commit; everything after it is local. No pull request.
- **Done, 2026-12-27:** Renzo answered Q1 to Q31 and confirmed `docs/GAME.md`. Two reviews followed (sections 11 and 12); he answered both questions and approved all eight fixes, and they are in (`4200c23`).
- **Done, 2026-12-27: the throwaway simulation.** All eight checks pass on 100 seeds not used for tuning. The closest is check 1: the stronger search beats par on 84, and the limit is 80. Par takes under 1 second a game in Node on this computer; the browser is not tested.
- **The caveat:** it passes only because par's shortlist is cut from 15 hexes to 5. Par's own planner, allowed to see 15, beats that par on 96 of the 100 seeds, by 4.2 points at the median. Seeing longer routes wins; planning ahead adds little.
- **Done, 2026-12-27: a text version to play,** which Renzo chose before deciding about par. It is `play.cjs` in the simulation's folder; REPORT.md, "Playing it", has the commands.
- **2026-12-30: he did not get into it on his own** (`games/seed-22-1.jsonl`: eight look-ups, no purchase; he typed the brackets from the help text). His game window may still be open: leave it alone.
- **2026-12-30: he chose to play seed 22 in chat,** saved apart in `games-chat/`. The session shows each turn as a table of priced choices, he picks, and the session types it into the real program. Played so far (share served at the end of each turn):

  | Turn | He bought | Cost | Share | Par's share |
  |---|---|---|---|---|
  | 1 | My four routes, then Brisbane's five | 21 | 65.7% | 71.1% |
  | 2 | Sydney detour (Shoalhaven to Snowy Mountains) | 6 | 62.0% | 68.4% |
  | 3 | All four sets offered, seven routes | 31 | 56.3% | 62.8% |
  | 4 | Queensland supply (Gladstone to Bundaberg, Rockhampton to Biloela) | 10 | 57.2% | 63.5% |
  | 5 | North Queensland (Mackay to Rockhampton, Whitsunday to Mackay) | 15 | 73.6% | 72.9% |
  | 6 | Two detours (Richmond Valley - Hinterland to Mudgeeraba, Geelong to Ballarat) | 4 | 76.1% | 74.4% |
  | 7 | Both detours (Bundaberg to Maryborough, Clarence Valley to Inverell - Tenterfield) | 9 | 74.5% | 73.6% |
  | 8 | Wollongong, Tablelands, the south-east join, small Adelaide: six routes | 11 | 77.0% | 71.2% |
  | 9 | Both detours (Biloela to Gladstone, Gladstone to Mackay) | 19 | 76.9% | 70.1% |
  | 10 | Latrobe detour (Gippsland - South West to Latrobe Valley) | 3 | 76.3% | 72.8% |
  | 11 | Four detours (Moira, Upper Murray, Southern Highlands, Cairns) | 13 | 76.2% | 73.5% |
  | 12 | Albury detour, East Gippsland, Mildura | 11 | 77.7% | 74.3% |
  | 13 | Both detours (Armidale, Swan Hill) | 8 | 78.2% | 74.8% |
  | 14 | Both detours (Noosa, Geelong) and the Tasmania link: four routes | 42 | 82.1% | 71.2% |
  | 15 | Surf Coast detour, two science investments | 6 | 83.4% | 72.1% |
  | 16 | Adelaide join (Mildura to Murray and Mallee), Noosa detour, Perth science | 15 | 73.4% | 71.7% |
  | Average | | | 72.9% | 71.1% |

- **Read a win or a loss with care.** I made every set he chose from. On turns 4 to 6 he took the first button shown, so from turn 7 the choices are numbered, cheapest first, with no buttons. He has given no reason for any choice, though asked more than once. He has beaten par's share on every turn since turn 5, and his average passed par's on turn 12.
- **How his choices arrive:** on turns 7 to 16 he typed them in the session that started the playing session ("OzCiv chat game seed 22"), which passed on his exact words and did not touch the save. Its messages also carry its own arithmetic to check; say if it is wrong.
- **Now: turn 17 of 20, 18.35 money, nothing bought this turn, 73.8% served, his average 72.9%, par 72.0% (its 20-turn result).** The save's last line (149) is a `quit` on turn 17. He finishes above par if his last four turns average more than 68.3%. Back this turn: Geelong, East Pilbara, Noosa. Out, back on turn 18: Greater Melbourne, Gippsland - South West, Darling Downs (West). Out on turns 17 and 18: Alice Springs, Caloundra, Kempsey. Warned, out on turns 18 and 19: Gascoyne, Burnett, Shepparton.
- **Only Perth is short** (40%, science). Sydney falls from 100% to 68% on turn 18, mainly because Melbourne comes back; the priced choices and plans lift it to 72% at most.
- **If he buys nothing:** 84.1% on turn 18, 85.7% on turn 19, 87.8% on turn 20; final average 74.9. Only Perth purchases raise turn 17; everything else works from turn 18 and costs the same then.
- **Turn 17 choices, priced** (turns 17, 18, 20, then the final average, if nothing else is bought and no new warning comes). He was shown this list at the end of the session that wrote this note:
  1. Shepparton detour, 3 (Heathcote - Castlemaine - Kyneton to Upper Goulburn Valley): 73.8, 84.6, 87.8, 74.94.
  2. South Coast, 4 (Queanbeyan to South Coast): 73.8, 84.6, 87.9, 74.94.
  3. Lower North to Mid North, 4: 73.8, 84.4, 88.5, 74.96.
  4. Perth science, 4 (Wheat Belt - South, one step; a second adds nothing): 74.0, 84.2, 87.9, 74.93.
  5. Gold Coast production, 6 (Mudgeeraba, Robina, Surfers Paradise): 73.8, 84.4, 88.1, 74.94.
  6. Choice 3 plus Mid North to Eyre Peninsula and South West, 11: 73.8, 85.1, 89.2, 75.07.
  7. Choice 3 plus Mid North to Outback - North and East, 13: 73.8, 85.4, 89.5, 75.11.
  8. Perth link, 15 (Albany to Esperance): 74.6, 84.9, 88.6, 75.06. Perth 40% to 49%.
  9. Perth link plus science in Esperance, 18: 74.8, 85.1, 88.8, 75.10. Perth 51%.
  - Mixes: A = 1+2 (7): 73.8, 85.2, 87.9, 74.98. B = 1+2+3 (11): 73.8, 85.5, 88.7, 75.08. C = 1+2+3+4 (15): 74.0, 85.6, 88.9, 75.11. D = 1+7 (16): 73.8, 85.9, 89.5, 75.17. E = 1+2+6 (18): 73.8, 86.2, 89.3, 75.17. F = 1+8 (18): 74.6, 85.5, 88.6, 75.11.
  - Plans over several turns: P1, the other four Adelaide routes (24) on turn 18, money 31.7, 7.7 spare: 73.8, 86.3, 90.3, 75.25. P2, P1 plus choices 1 and 2 on turn 18 (31, 0.7 spare): 73.8, 87.4, 90.4, 75.35. P3, P1 plus choice 1, then the Perth link on turn 19: 73.8, 86.9, 91.1, 75.39. P4, Perth link now, choices 1 and 7 on turn 18, the last two Adelaide routes on turn 19: 74.6, 86.8, 91.1, 75.42. P5, P1, then the Arnhem link (32) on turn 20: 73.8, 86.3, 92.2, 75.35. The Arnhem link on turn 18 is 0.3 short.
- **NEXT: get Renzo's turn 17 choice** (show the turn as above unless he has already given it), buy exactly that, check it in the log, end the turn and show turn 18 in the same form. After turn 20, what happens to par. No screen before that. `docs/GAME.md` is unchanged; REPORT.md lists the edits to propose.

### What the chat game has shown so far (16 turns, one seed)

- Turn 1 was close to mechanical: "most unused supply for the least money" led to par's own first routes. Later turns have real trade-offs, because a disruption can cut a network and the ways round it cost money.
- Disruptions hit the city he had just paid to finish (Brisbane, turns 3 and 4) and cut the long Queensland link twice (turns 6 and 7); each way round was cheap (1 to 9).
- Several networks join more cheaply through a neighbour than straight to a city (North Queensland by Mackay). A screen must make that visible; a list of direct routes hides it.
- **"The effect before paying" (GAME.md section 8) shows this End turn only.** Detours and first legs show +0.00 when bought and pay off a turn or two later, so that figure alone makes good purchases look useless.
- **Pairs matter.** On turn 7 one detour alone lowers the share and the pair raises it by 6.8 points on turn 8. Pricing one route at a time hides that.
- **Joining networks moves need as well as supply.** The south-east join took Melbourne from 40% to 71% and Sydney from 89% to 69% in one purchase. A screen must show who loses.
- Every share shown on turns 7 to 16 came out as priced, this turn and the next. Further out, new warnings change it: turn 18 was priced at 86.6 on turn 16 and at 84.1 on turn 17.
- **The ways round have become upkeep (my reading).** From turn 10 a warned disruption threatened a long link to a big city almost every turn, and the way round cost 1 to 6. On turn 14, 1 money was worth 13.5 points next turn. That is hardly a choice.
- **Nothing has to be bought before the turn it works on.** Purchases count at End turn, so a way round can wait until the disruption is on, at the same price. Waiting also shows the next warnings first.
- **Saving for a big link is the other real choice,** and a list cut off at the money in hand hides it: the Tasmania link (38) appeared only on turn 13, when he could first pay for it. From turn 15 the list also names links above the money in hand.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: outside the repo. The simulation's result, the numbers, the twelve readings chosen, what was not tested and how to run it again.
- `board-measure.cjs` in the same folder: the second review's script, also outside the repo. It prints that review's figures from `public/data/`; run it from the repo root with `node`. The simulation has its own tested engine, `engine.cjs`.
- **Playing in chat**, all in `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\`:
  - To buy and end a turn, pipe the moves into the real program from that folder in Git Bash: `printf 'r\nroute A to B\ny\nend\nquit\n' | OZCIV_GAMES="$(cygpath -w "$PWD/games-chat")" node play.cjs 22`. `r` resumes; each `route` asks y/n. `end` cannot be undone.
  - `bash chat-turn.sh`: every search for the current turn at once, trimmed, about 10 seconds: single routes, pairs, ways round the warned disruptions, directions, and who loses next turn if nothing is bought. It names only routes he can pay for.
  - `source ./chat-names.sh`, then `node chat-sets.cjs "B::$DET1; $SOUTHCOAST; $LN"`: prices named sets, investing included, over four turns. The file holds the standing choices; change its detour each turn and drop what has been bought.
  - `node chat-path.cjs "P2::/$ADELAIDE4; $DET1; $SOUTHCOAST"`: a plan over turns (`/` separates them) with the real money rule and the final average. `node chat-big.cjs 50`: links above the money in hand. `node chat-round.cjs 1 6 "A > B"`: cheap routes that raise the share that many turns ahead, on top of a set.
  - `node chat-cut.cjs "Geelong" "Noosa"`: next turn's share without each named disruption. `node chat-par.cjs`: par against him, finished turns only.
  - `node chat-log.cjs 17`: what the log holds as bought on that turn, with the total. Run it after buying and before `end`. (`chat-check.cjs` compares routes only.) The other `chat-*.cjs` files say on their first line how to call them. Run separate pricing calls at the same time with `&` and `wait`.
  - All of these work on copies, buy nothing and use only disruptions already warned. Buy first, check the log's cost, then `end`.
- The answers to Q1 to Q31 are the table in GAME.md section 13.
- The hand-off before this one is `docs/handoff-archive/HANDOFF-2027-01-01-1513.md`. The one with the L9 session's test record and the full wording of each answer: `docs/handoff-archive/HANDOFF-2026-12-27-1034.md`.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.

- Context at this hand-off: 51% (203K of 400K), from the app's `get_usage`, 2027-01-01. One turn of the game costs about 7 points, and this app's fixed load about 20.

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
  4. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed" (twenty-three with L9's, then two more on 2026-12-27, one each on 2026-12-30 and 2026-12-31, and three on 2027-01-01); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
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

> Carry on my OzCiv chat game, seed 22, at turn 17. Read HANDOFF.md first. Show me turn 17's priced choices and ask me what to buy, then buy it, end the turn and show me turn 18 the same way. No push.
