# HANDOFF — 2027-01-01 — Renzo is playing seed 22 in chat, now at turn 10; par is still undecided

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
  | Average | | | 68.8% | 69.8% |

- **Read a win or a loss with care.** I made every set he chose from. On turns 4 to 6 he took the first button shown, so from turn 7 the choices are numbered, cheapest first, with no buttons. He has given no reason for any choice, though asked more than once. He has beaten par's share on every turn since turn 5.
- **How his choices arrive:** on turns 7 to 9 he typed them in the session that started this one ("OzCiv chat game seed 22"), which passed on his exact words and did not touch the save.
- **Now: turn 10 of 20, 27.05 money, nothing bought this turn, 76.3% served, his average 68.8%, par 72.0% (its 20-turn result).** The save's last line is a `quit` on turn 10. Disrupted now and back on turn 11: Bourke - Cobar - Coonamble, Heathcote - Castlemaine - Kyneton, Outback - North and East. Disrupted on turns 10 and 11: Tablelands (East) - Kuranda, Gascoyne, Rockhampton. Warned, disrupted on turns 11 and 12: Lithgow - Mudgee, Barwon - West, Baw Baw.
- **Largest places short:** Sydney 60% (production), Melbourne 74% (production), Perth 34% (science), Adelaide 37% (science), Murray and Mallee 64% (science), Grampians 81% (science).
- **If he buys nothing,** turn 11 is 75.1%: Melbourne falls from 74% to 68%, because Baw Baw carries Latrobe Valley's and Wellington's supply.
- **Turn 10 choices, priced** (share on turns 10, 11 and 13 if nothing else is bought; buying nothing gives 76.3, 75.1, 80.7):
  1. Latrobe detour, 3 (Gippsland - South West to Latrobe Valley): 76.3, 76.2, 80.7. Melbourne holds 74% on turn 11.
  2. East Gippsland, 3 (Gippsland - East to Wellington): 76.7, 75.1, 81.1. Gains on turn 11 only with choice 1. Both, 6: 76.7, 76.6, 81.1.
  3. Mildura, 3 (Lower Murray to Mildura): 76.6, 75.4, 81.0. Melbourne 74% to 75%.
  4. South Coast, 4 (Queanbeyan to South Coast): 76.4, 75.3, 80.8. Sydney 60% to 61%.
  5. Gold Coast production, 6 (invest in Mudgeeraba, Robina, Surfers Paradise): 76.6, 75.4, 81.0. Sydney 60% to 62%.
  6. Central Highlands, 9 (Central Highlands (Qld) to Biloela): 77.4, 76.3, 80.7. Sydney 60% to 66% on turns 10 and 11 only, while Rockhampton is out.
  7. Perth link, 15 (Albany to Esperance): 77.1, 76.0, 81.5. Perth 34% to 44%.
  8. Broken Hill link, 15 (Broken Hill and Far West to Mid North): 77.1, 76.0, 81.5. Melbourne 74% to 78%.
  9. Perth link plus four science investments, 26 (two in Wheat Belt - South, one each in Wheat Belt - North and Esperance): 77.8, 76.7, 82.2. Perth 34% to 51%.
  10. Adelaide, 27 (four routes, one investment): 76.2, 75.1, 80.6. Adelaide 37% to 49%, but Melbourne 74% to 70%.
  - Mixes: A = 1, 2, 3, cost 9: 77.0, 76.9, 81.4. B = A and 6, 18: 78.1, 78.1, 81.4. C = B and science in Wheat Belt - South and Murray and Mallee, 22: 78.5, 78.4, 81.7. D = A and 7, 24: 77.8, 77.8, 82.2. E = A and 8, 24: 77.8, 77.7, 82.2. F = 1, 6, 7, 27: 78.2, 78.2, 81.5.
- **NEXT: get Renzo's turn 10 choice** (show the turn as above unless he has already given it), buy exactly that, check it in the log, end the turn and show turn 11 in the same form. After the game, what happens to par. No screen before that. `docs/GAME.md` is unchanged; REPORT.md lists the edits to propose.

### What the chat game has shown so far (nine turns, one seed)

- Turn 1 was close to mechanical: "most unused supply for the least money" led to the same first routes par bought. Later turns have real trade-offs, because a disruption can cut a network and the ways round it cost money.
- A disruption warned one turn ahead hit the city he had just paid to finish (Brisbane, turns 3 and 4). The long Queensland link was then cut by the warnings of turns 6 and 7, one after the other; each way round was cheap (1 to 9).
- Several networks join more cheaply through a neighbour than straight to a city (North Queensland by Mackay). A screen must make that visible; a list of direct routes hides it.
- **"The effect before paying" (GAME.md section 8) shows this End turn only.** The Queensland routes and both turn 6 detours showed +0.00 when bought, and paid off a turn later. A screen that shows only that figure makes good purchases look useless.
- **Pairs matter.** On turn 7 one detour alone lowers the share and the pair raises it by 6.8 points on turn 8. Pricing one route at a time hides that.
- **Detours are cheap insurance.** On turns 7 and 9 both detours cost 9 and 19, showed +0.00 when bought, and the next turn was 6.8 and 6.7 points higher than with nothing bought.
- **Joining networks moves need as well as supply.** The south-east join took Melbourne from 40% to 71% and Sydney from 89% to 69% in one purchase. It also closes off the big Adelaide route set (24 for 100% before the join). A screen must show who loses.
- Every share shown on turns 7 to 9 came out as priced, this turn and the next.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: outside the repo. The simulation's result, the numbers, the twelve readings chosen, what was not tested and how to run it again.
- `board-measure.cjs` in the same folder: the second review's script, also outside the repo. It builds the 157 places from `public/data/`, applies the sharing rule (GAME.md section 5, rule 3) and prints the figures of the second review. Run it from the repo root with `node`. The simulation has its own tested engine, `engine.cjs`.
- **Playing in chat**, all in `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\`:
  - To buy and end a turn, pipe the moves into the real program from that folder in Git Bash: `printf 'r\nroute A to B\ny\nend\nquit\n' | OZCIV_GAMES="$(cygpath -w "$PWD/games-chat")" node play.cjs 22`. `r` resumes; each `route` asks y/n. `end` cannot be undone.
  - `node chat-scan.cjs`: every route up to 10 money, with its points now and on the next three turns.
  - `node chat-price.cjs "Place A > Place B; Place C > Place D"`: a set of routes priced together over four turns.
  - `node chat-cut.cjs "Hervey Bay" "Coffs Harbour"`: who loses next turn if nothing is bought, and the share without each named disruption.
  - `node chat-detour.cjs`: the ways round the disruptions already warned. `node chat-dirs.cjs`: priced sets by direction (Adelaide, Perth, Melbourne, Sydney), investing included. `node chat-par.cjs`: par against him, finished turns only.
  - Added 2027-01-01, tested: `chat-check.cjs` (does the log hold exactly these routes at this cost? run it before `end`), `chat-sets.cjs` (prices sets that include investing), `chat-long.cjs` and `chat-pairs.cjs` (single routes up to the money in hand, and pairs round next turn's disruptions; `chat-scan.cjs` stops at 10 money and missed the 14-money Mackay route), `chat-dir1.cjs <direction>` (one direction of `chat-dirs.cjs`). Run them side by side with `&` and `wait`: under 5 seconds in all. Each file's first line says how to call it.
  - All of these work on copies, buy nothing and use only disruptions already warned. Buy first, check the log's cost, then `end`.
- The answers to Q1 to Q31 are the table in GAME.md section 13.
- The hand-off before this one is `docs/handoff-archive/HANDOFF-2027-01-01-0904.md`. The one with the L9 session's test record and the full wording of each answer: `docs/handoff-archive/HANDOFF-2026-12-27-1034.md`.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.

- Context at this hand-off: 46% (183K of 400K) just before it was written, from the app's `get_usage`, 2027-01-01. One turn of the game costs about 4 to 8 points.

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
  4. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed" (twenty-three with L9's, then two more on 2026-12-27, one each on 2026-12-30, 2026-12-31 and 2027-01-01); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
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

> Carry on my OzCiv chat game, seed 22, at turn 10. Read HANDOFF.md first. Show me turn 10's priced choices and ask me what to buy, then buy it, end the turn and show me turn 11 the same way. No push.
