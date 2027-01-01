# HANDOFF — 2027-01-01 — Par stays at 5 hexes and the game's numbers are in GAME.md. The game's look is next

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds ticket L9** (pull request 104). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** with `main` at `2ec0fa2` merged in. Documents only. `db58009` is the last pushed commit; everything after it is local. No pull request.
- **Done, 2026-12-27:** Renzo answered Q1 to Q31 and confirmed `docs/GAME.md`; two reviews followed (sections 11 and 12). The throwaway simulation then passed all eight checks on 100 seeds not used for tuning.
- **Done, 2027-01-01: Renzo finished one full game, seed 22, in chat:** 74.9 against par's 72.0, a win by 2.9. A session showed each turn as a table of priced choices, Renzo picked, and the session typed it into the real program. The save is `games-chat/seed-22-1.jsonl` in the simulation's folder.
- **Done, 2027-01-01: the game's two questions are answered and saved word for word.** Did the result feel earned? "Yes it did". Was choosing where to invest interesting? "choosing where to invest was interesting". The score in the save is unchanged.
- **Decided by Renzo, 2027-01-01: par stays at 5 hexes.** The reason, as recommended and accepted: the report says to change par or a rule only if winning feels automatic, and the win felt earned. Turned down: a par that sees 15 hexes; a new rule that rewards planning ahead. It is R3 in GAME.md section 10, with a note to look again once Renzo has played a few games without help.
- **Done, 2027-01-01: twelve edits to `docs/GAME.md`,** shown to Renzo first and approved: the numbers (section 5), par's 5 hexes and its time limit (section 6), the stronger search and the simulation's result (section 9), R3 (sections 10 and 13), and what the simulation measured (sections 11 and 12).
- **NEXT: the game's look, in its own design session** (GAME.md section 10, "Later"). The simulation has passed, so nothing blocks it. No screen is built before it.

## What the par decision rests on

- Over the 100 seeds, the stronger search beats par by a point or more on 84. The same planner seeing 15 hexes beats par on 96, by 4.2 at the median. Both were played or recounted again on 2027-01-01 and match REPORT.md.
- On seed 22 par scores 72.0 at 5 hexes, 72.5 at 6, 72.6 at 8 and 73.0 at 15. Renzo's 74.9 beats all four.
- 11 of Renzo's 60 routes were longer than 5 hexes, for 118 of 254 route money. Investing took 27, in 11 steps.
- **Do not read the win as unaided play.** It is one seed, and the sessions priced every choice and searched for the ways round. Why Renzo won has not been tested.

## What the chat game showed, for the design session (20 turns, one seed)

- Turn 1 was close to mechanical: "most unused supply for the least money" led to par's own first routes. Later turns have real trade-offs, because a disruption can cut a network and the ways round it cost money.
- Several networks join more cheaply through a neighbour than straight to a city (North Queensland by Mackay). A screen must make that visible; a list of direct routes hides it.
- **"The effect before paying" (GAME.md section 8) shows this End turn only.** Detours and first legs show +0.00 when bought and pay off a turn or two later, so that figure alone makes good purchases look useless.
- **Pairs matter.** On turn 7 one detour alone lowers the share and the pair raises it by 6.8 points on turn 8.
- **Joining networks moves need as well as supply.** The south-east join took Melbourne from 40% to 71% and Sydney from 89% to 69% in one purchase. A screen must show who loses.
- Shares priced for the current turn came out as priced. Further out, new warnings change them: turn 20 was priced at 87.0 on turn 18 and at 77.6 on turn 19 for the same purchases.
- **The ways round have become upkeep (a session's reading).** From turn 10 a warned disruption threatened a long link to a big city almost every turn, and the way round cost 1 to 6. That is hardly a choice.
- **Nothing has to be bought before the turn it works on.** A way round can wait until the disruption is on, at the same price, and waiting shows the next warnings first.
- **Saving for a big link is the other real choice,** and a list cut off at the money in hand hides it: the Tasmania link (38) appeared only on turn 13, when it could first be paid for.
- **The last turns were nearly flat.** On turn 20 every use of the last 15 money was within 0.06 of a point on the final score.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: outside the repo. The simulation's result, the twelve readings chosen, what was not tested and how to run it again. Its "Changes to propose" are now made. The tested engine is `engine.cjs` there.
- To play as text, in PowerShell: `node C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\play.cjs 23` (any whole number is a seed; 23 and 50 were suggested). Renzo's own unfinished seed 22 game is in `games/`; leave it alone.
- **The chat game's scripts** are the `chat-*.cjs` files in that folder; each says on its first line how to call it. A new chat game needs another seed and the save's name changed in `chat-lib.cjs`, `chat-par.cjs`, `chat-log.cjs` and `chat-check.cjs`. **Always set `OZCIV_GAMES` when running `play.cjs` for a chat game,** or it uses `games/`.
- Hand-off before this one, with the turn-by-turn shares and the last purchases: `docs/handoff-archive/HANDOFF-2027-01-01-2136.md`. Purchases for turns 1 to 16: `HANDOFF-2027-01-01-1947.md` there. The L9 session's test record: `HANDOFF-2026-12-27-1034.md` there.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.
- Context at this hand-off: 41% (162K of 400K), from the app's usage tool, 2027-01-01.

## Decisions and constraints

- **Run the simulation again if a rule, a number or a figure the game reads changes.** Of the shortlist lengths tried (4, 5, 6, 8, 15), only 5 passes both check 1 and check 3.
- **Changed from the grill, so do not go back to the old reading:** the score is the average of the 20 turns (R1, was turn 20 only); only newly served places pay income (section 12, fix 2, changes Q15); needs per person follow each supply's total (fix 1).
- Not proven: how the game feels to play unaided; par's time in the browser (under 1 second a game in Node).
- **If another game is played in chat:** check every option against the disruptions already warned before showing it. Do not name a best option unless Renzo asks. Do not look at later disruptions, and do not open `seeds-why.md` with Renzo.
- Pushing, a pull request, merging and any new dependency wait for Renzo.

## Open threads

- **Still-needs-Fable, before the game's engine is built:** three small rules the simulation had to choose and GAME.md does not say (REPORT.md, "Readings I had to choose"):
  1. Par's last tie (reading 7): when ratio, cost and lowest place code all tie, the simulation takes an investing step before a route.
  2. The cheapest network (reading 5): the simulation counts the sea charge in it, and its ties go to the lower place codes. This decides the starting routes.
  3. Rounding (reading 11): par treats a gain under a thousandth of a person as none.
- **Still-needs-Fable, later:** the 2027 Census refresh (PLAN §14) gets its own planning session; it must also change the game version (GAME.md section 7).
- **For the design session to ask Renzo:** whether the page tells the player that par cannot see routes longer than 5 hexes. GAME.md now says it in the spec; section 8's list for the rules panel does not include it.
- **Opus-ready:** compare Renzo's seed 22 game with par's in more depth, if Renzo wants it. The last line of ADR-0016 ("The numbers are for the simulation to set") is out of date. Also the "Opus-ready, later" list in `docs/AUDIT.md` §10, now without E1 and E2.
- **Renzo-only:**
  1. Whether to push this branch and open a pull request.
  2. Whether to play a few games without help (seeds 23 and 50), which is what R3 waits for.
  3. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  4. One new pull request on GitHub since the last `/triage`; not looked at.
  5. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the 32 retro entries still "proposed"; `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
- **L9, not run:** `npm run perf`, `npm run lighthouse`, `npm run shots` and the Python tests; nothing they measure was meant to change.

## Gotchas

- A planning session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens of tools, prompt, skills and memory), is at half the window before it asks anything. Read only the PLAN sections the task needs.
- `start_session` cannot start a session on a higher model than its own. Start it with a brief that says to wait, switch it with `set_session_model`, check that it is idle, then send the real brief.
- Playing 100 games with par at 15 hexes takes over 110 seconds in one process and 30 seconds in eight. Split by seed.
- Vitest hides console output here: a throwaway test that measures something writes its result to a file outside the repo.
- `missing` defaults to false in `panel.ts`'s `emptyRow`. A new kind of missing row must set it to true; the all-regions test catches a miss only if the committed data has such a row.
- `FIRST_STAGE` and `REST` in `tests/size-lib.mjs` are a copy of `src/lib/data.ts`'s lists, because plain Node cannot run that file; a unit test fails if they differ.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.

## Resume prompt

> OzCiv's game rules and numbers are settled and par stays at 5 hexes. Read HANDOFF.md first, then docs/GAME.md whole. Start the design session for the game's look: interview me before drawing anything. No push.
