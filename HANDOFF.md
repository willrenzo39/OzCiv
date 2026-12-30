# HANDOFF — 2026-12-31 — Renzo is playing seed 22 in chat, now at turn 7; par is still undecided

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
  | Average | | | 65.2% | 68.8% |

- **Read a win or a loss with care.** I made every set he chose from, and on turns 4, 5 and 6 he took the first button shown. He has given no reason for any choice, though asked more than once.
- **Now: turn 7 of 20, 28.4 money, nothing bought this turn, 74.5% served, his average 65.2%, par 72.0% (its 20-turn result).** Huon - Bruny Island, Kempsey and Moree - Narrabri come back on turn 8. Broadbeach - Burleigh, Barwon - West and Lower Hunter are disrupted on turns 7 and 8. Warned, disrupted on turns 8 and 9: Hervey Bay, Griffith - Murrumbidgee (West), Coffs Harbour.
- **If he buys nothing,** the share falls to 67.1% on turn 8: Sydney 90% to 71%, Brisbane 100% to 70%, because the link from Queensland's supply is cut at Hervey Bay and at Coffs Harbour.
- **Turn 7 choices, priced** (share on turns 7, 8 and 10 if nothing else is bought; buying nothing gives 74.5, 67.1, 78.1):
  - Hervey Bay detour, 3 (Bundaberg to Maryborough): 74.5, 70.1, 78.1. Brisbane holds 100%.
  - Coffs Harbour detour, 6 (Clarence Valley to Inverell - Tenterfield): 74.5, 66.5, 78.1. Alone it is worse than nothing: Sydney falls to 64%.
  - Both detours, 9: 74.5, 73.9, 78.1. Sydney holds 89%, Brisbane 100%.
  - Join the south-east, 4 (Bendigo to Campaspe, Creswick to Maryborough - Pyrenees): 76.2, 64.7, 79.6.
  - Western Victoria to Sydney, 6 (Maryborough - Pyrenees to Upper Goulburn Valley): 75.7, 68.3, 78.6.
  - Adelaide, 5 (Greater Adelaide to Barossa, Barossa to Lower North): 75.2, 67.7, 78.7. Adelaide 25% to 37%.
  - Perth, 15 (Albany to Esperance): 75.3, 67.9, 78.9. Perth 34% to 44%.
  - Wollongong, 1 (Dapto - Port Kembla to Wollongong): 74.6, 67.1, 78.2. Tablelands, 1 (Cairns - South to Tablelands (East) - Kuranda): 74.8, 67.1, 78.4.
  - Mixes: both detours, the join, Adelaide, Wollongong and Tablelands, 20: 77.6, 77.0, 80.7. Both detours, western Victoria, Adelaide, Wollongong and Tablelands, 22: 76.8, 76.2, 79.7. Both detours, Perth, Wollongong and Tablelands, 26: 75.8, 75.2, 79.4.
- **NEXT: show Renzo turn 7 as above, ask what he buys, buy exactly that, end the turn and show turn 8** in the same form. After the game, what happens to par. No screen before that. `docs/GAME.md` is unchanged; REPORT.md lists the edits to propose.

### What the chat game has shown so far (six turns, one seed)

- Turn 1 was close to mechanical: "most unused supply for the least money" led to the same first routes par bought. Later turns have real trade-offs, because a disruption can cut a network and the ways round it cost money.
- A disruption warned one turn ahead hit the city he had just paid to finish (Brisbane, turns 3 and 4). The long Queensland link was then cut by the warnings of turns 6 and 7, one after the other; each way round was cheap (1 to 9).
- Several networks join more cheaply through a neighbour than straight to a city (North Queensland by Mackay). A screen must make that visible; a list of direct routes hides it.
- **"The effect before paying" (GAME.md section 8) shows this End turn only.** The Queensland routes and both turn 6 detours showed +0.00 when bought, and paid off a turn later. A screen that shows only that figure makes good purchases look useless.
- **Pairs matter.** On turn 7 one detour alone lowers the share and the pair raises it by 6.8 points on turn 8. Pricing one route at a time hides that.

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
  - All of these work on copies, buy nothing and use only disruptions already warned. Buy first, check the log's cost, then `end`.
- The answers to Q1 to Q31 are the table in GAME.md section 13.
- The hand-off before this one is `docs/handoff-archive/HANDOFF-2026-12-31-0708.md`. The one with the L9 session's test record and the full wording of each answer: `docs/handoff-archive/HANDOFF-2026-12-27-1034.md`.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.

- Context at this hand-off: 48% (191K of 400K) just before it was written, from the app's `get_usage`, 2026-12-31.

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
  4. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed" (twenty-three with L9's, then two more on 2026-12-27, one on 2026-12-30 and one on 2026-12-31); `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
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

> Carry on my OzCiv chat game, seed 22, at turn 7. Read HANDOFF.md first. Show me turn 7's priced choices and ask me what to buy, then buy it, end the turn and show me turn 8 the same way. No push.
