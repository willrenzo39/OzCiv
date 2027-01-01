# HANDOFF — 2027-01-01 — Renzo is playing seed 22 in chat, now at turn 14; par is still undecided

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
  | Average | | | 71.4% | 71.0% |

- **Read a win or a loss with care.** I made every set he chose from. On turns 4 to 6 he took the first button shown, so from turn 7 the choices are numbered, cheapest first, with no buttons. He has given no reason for any choice, though asked more than once. He has beaten par's share on every turn since turn 5, and his average passed par's on turn 12.
- **How his choices arrive:** on turns 7 to 13 he typed them in the session that started the playing session ("OzCiv chat game seed 22"), which passed on his exact words and did not touch the save.
- **Now: turn 14 of 20, 42.65 money, nothing bought this turn, 77.6% served, his average 71.4%, par 72.0% (its 20-turn result).** The save's last line (123) is a `quit` on turn 14. Disrupted now and back on turn 15: South East Coast, Albury, Heathcote - Castlemaine - Kyneton. Disrupted on turns 14 and 15: Wellington, Loddon - Elmore, Armidale. Warned, disrupted on turns 15 and 16: Geelong, East Pilbara, Noosa.
- **Largest places short:** Sydney 73% (production), Melbourne 67% (production), Perth 34% (science), Adelaide 37% (science), Murray and Mallee 64% (science), Grampians 81% (science).
- **If he buys nothing,** turn 15 is 62.4%: Sydney falls from 73% to 39%, Melbourne from 67% to 46%, Brisbane from 100% to 67%. Noosa causes most of it: without that one disruption it would be 76.1%.
- **Turn 14 choices, priced** (share on turns 14, 15 and 17 if nothing else is bought; buying nothing gives 77.6, 62.4, 81.4). He was shown this list at the end of the session that wrote this note:
  1. Noosa detour, 1 (Nambour to Gympie - Cooloola): 77.6, 75.9, 81.4.
  2. Geelong detour, 3 (Ballarat to Colac - Corangamite): 77.6, 63.1, 81.4. With choice 1, turn 15 is 78.2.
  3. South Coast, 4 (Queanbeyan to South Coast): 77.7, 63.1, 81.6.
  4. Two science investments, 4 (Wheat Belt - South, Murray and Mallee): 78.0, 62.8, 81.7.
  5. Second East Gippsland route, 5 (Gippsland - East to Latrobe Valley): 78.0, 62.6, 81.4. Melbourne 67% to 69% now.
  6. Gold Coast production, 6 (invest in Mudgeeraba, Robina, Surfers Paradise): 77.9, 62.7, 81.7. Sydney 73% to 74%.
  7. Snowy link, 7 (Snowy Mountains to Gippsland - East): 78.0, 63.1, 81.4. Sydney 73% to 75%.
  8. Perth link, 15 (Albany to Esperance): 78.4, 63.3, 82.2. Perth 34% to 44%.
  9. Broken Hill link, 15 (Broken Hill and Far West to Mid North): 78.4, 62.5, 82.2. Melbourne 67% to 71%.
  10. Perth link plus four science investments, 26 (two in Wheat Belt - South, one each in Wheat Belt - North and Esperance): 79.1, 63.9, 82.9. Perth 34% to 51%.
  11. Adelaide, 32 (five routes): 78.4, 62.8, 82.1. Adelaide 37% to 48%.
  12. Arnhem link, 32 (Far North to East Arnhem): 79.6, 62.4, 83.4. Sydney 73% to 82%.
  13. Gascoyne link, 33 (Wheat Belt - North to Gascoyne): 79.5, 64.0, 83.3. Perth 34% to 56%, 52% while East Pilbara is out.
  14. Tasmania link, 38 (Gippsland - South West to Devonport, 37, then Burnie - Ulverstone to Devonport, 1): 82.1, 65.9, 86.2. Melbourne 67% to 89%.
  - Mixes: A = 1+2 (cost 4): 77.6, 78.2, 81.4. B = A+5 (9): 78.0, 78.7, 81.4. C = A+3+4+6 (18): 78.4, 79.0, 82.2. D = C+8 (33): 79.2, 79.8, 83.0. E = C+9 (33): 79.2, 79.8, 83.0. F = A+12 (36): 79.6, 80.0, 83.4. G = A+13 (37): 79.5, 79.8, 83.3. H = A+3+6+10 (40): 79.6, 80.2, 83.4. I = A+3+4+8+9 (42): 79.7, 80.3, 83.5. J = A+14 (42): 82.1, 83.0, 86.2, leaving 0.65.
- **NEXT: get Renzo's turn 14 choice** (show the turn as above unless he has already given it), buy exactly that, check it in the log, end the turn and show turn 15 in the same form. After the game, what happens to par. No screen before that. `docs/GAME.md` is unchanged; REPORT.md lists the edits to propose.

### What the chat game has shown so far (13 turns, one seed)

- Turn 1 was close to mechanical: "most unused supply for the least money" led to the same first routes par bought. Later turns have real trade-offs, because a disruption can cut a network and the ways round it cost money.
- A disruption warned one turn ahead hit the city he had just paid to finish (Brisbane, turns 3 and 4). The long Queensland link was then cut by the warnings of turns 6 and 7, one after the other; each way round was cheap (1 to 9).
- Several networks join more cheaply through a neighbour than straight to a city (North Queensland by Mackay). A screen must make that visible; a list of direct routes hides it.
- **"The effect before paying" (GAME.md section 8) shows this End turn only.** The Queensland routes and both turn 6 detours showed +0.00 when bought, and paid off a turn later. A screen that shows only that figure makes good purchases look useless.
- **Pairs matter.** On turn 7 one detour alone lowers the share and the pair raises it by 6.8 points on turn 8. Pricing one route at a time hides that.
- **Joining networks moves need as well as supply.** The south-east join took Melbourne from 40% to 71% and Sydney from 89% to 69% in one purchase. It also closes off the big Adelaide route set (24 for 100% before the join). A screen must show who loses.
- Every share shown on turns 7 to 13 came out as priced, this turn and the next.
- **The ways round have become upkeep (my reading).** They show +0.00 when bought. From turn 10 a warned disruption threatened a long link to Sydney, Melbourne or Brisbane every turn, and the way round cost 1 to 6. On turn 14, 1 money is worth 13.5 points next turn. That is hardly a choice.
- **Saving for a big link is the other real choice,** and a list cut off at the money in hand hides it: the Tasmania link (38) appeared only on turn 13, when he could first pay for it.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: outside the repo. The simulation's result, the numbers, the twelve readings chosen, what was not tested and how to run it again.
- `board-measure.cjs` in the same folder: the second review's script, also outside the repo. It prints that review's figures from `public/data/`; run it from the repo root with `node`. The simulation has its own tested engine, `engine.cjs`.
- **Playing in chat**, all in `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\`:
  - To buy and end a turn, pipe the moves into the real program from that folder in Git Bash: `printf 'r\nroute A to B\ny\nend\nquit\n' | OZCIV_GAMES="$(cygpath -w "$PWD/games-chat")" node play.cjs 22`. `r` resumes; each `route` asks y/n. `end` cannot be undone.
  - `bash chat-turn.sh`: every search for the current turn at once, trimmed, about 10 seconds: single routes, pairs, ways round the warned disruptions, directions, and who loses next turn if nothing is bought. It names only routes he can pay for.
  - `source ./chat-names.sh`, then `node chat-sets.cjs "J::$DET1;$DET2;$TASMANIA"`: prices named sets, investing included, over four turns. The file holds the standing choices; change its two detours each turn and drop what has been bought.
  - `node chat-cut.cjs "Geelong" "Noosa"`: next turn's share without each named disruption. `node chat-par.cjs`: par against him, finished turns only.
  - `node chat-check.cjs 13 8 "A > B; C > D"`: does the log hold exactly these routes on that turn, at that cost? Run it after buying and before `end`. The other `chat-*.cjs` files say on their first line how to call them.
  - All of these work on copies, buy nothing and use only disruptions already warned. Buy first, check the log's cost, then `end`.
- The answers to Q1 to Q31 are the table in GAME.md section 13.
- The hand-off before this one is `docs/handoff-archive/HANDOFF-2027-01-01-1449.md`. The one with the L9 session's test record and the full wording of each answer: `docs/handoff-archive/HANDOFF-2026-12-27-1034.md`.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.

- Context at this hand-off: 50% (199K of 400K), from the app's `get_usage` and its context gauge, 2027-01-01. One turn of the game costs about 5 to 6 points, and this app's fixed load about 20.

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
  4. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed" (twenty-three with L9's, then two more on 2026-12-27, one each on 2026-12-30 and 2026-12-31, and two on 2027-01-01); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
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

> Carry on my OzCiv chat game, seed 22, at turn 14. Read HANDOFF.md first. Show me turn 14's priced choices and ask me what to buy, then buy it, end the turn and show me turn 15 the same way. No push.
