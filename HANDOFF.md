# HANDOFF — 2027-01-01 (evening) — The game's look is settled and written into GAME.md. Cutting the build into tickets is next

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds ticket L9** (pull request 104). Tickets L1 to L9 are merged; no ticket is open.
- **The current branch is `p8/8.0-game-grill`,** with `main` at `2ec0fa2` merged in. Documents only. `db58009` is the last pushed commit; everything after it is local. No pull request. Renzo has said no push.
- **Done earlier:** the rules (Q1 to Q31, R1 to R3), two reviews, the simulation (all eight checks pass), one full chat game on seed 22 (74.9 against par's 72.0), par kept at 5 hexes.
- **Done, 2027-01-01, the design session for the look:** Renzo answered 18 questions, one at a time. Seventeen are S1 to S17 in GAME.md section 13, with what was turned down; the reasons are in section 8 (S8's in section 6). The eighteenth approved the sketch's arrangement. Renzo was shown the exact edits and said yes before they were made: GAME.md's status line and sections 6, 8, 10, 11 and 13, and three glossary words (plan, goal, way round). No rule, number or par changed.
- **NEXT: turn GAME.md into tickets for the build.** The three still-needs-Fable rules below come first, because the engine needs them. No game code exists in the repo. Renzo has not yet asked for the build to start.

## The look in short (GAME.md section 8 is the spec)

- The page prices whatever the player points at and never advises. Left column: places and details. Middle: map. Right column: the plan, its effect, losses first, End turn.
- Purchases sit in a plan that End turn builds and pays for. The effect is shown for this End turn and the next; both are exact.
- The main view colours only what needs the player. **This replaced shading every place by its served level,** which the sketch showed to be almost one colour: on 21 seeds a median of 12 of 157 places were short on turn 1, and 5 or 6 by turns 5 and 10.
- **Six details the session filled in, listed to Renzo with the edits and approved with them:** the 1,280 pixel minimum width; one saved game per seed; the rules panel opening by itself in a browser's first game; the plan never costing more than the money in hand; each way round worked out as if that place alone were struck; "Canberra" in place of the data's "Australian Capital Territory".
- **The sketch is rough and partly out of date:** it has the dropped all-green colouring, and no goal and no "who takes it first" line.
- **Not proven:** how the game plays without help, and every screen decision here. They rest on one chat game, measurements and one still picture; nobody has used a screen.

## Measured in this session, from the simulation's engine

- Seeds 101 to 121, opening boards, the five largest capitals and the eight networks cheapest to join from each: going through a neighbour was cheaper in 528 of 840, by 6 at the median.
- Same seeds, par's games: doing nothing would have cost a point or more next turn on 257 of 399 turns (64%). That includes the struck places' own people.
- Same seeds: par's running average first reached its own final score only on turn 20 in 14 of 21. In Renzo's seed 22 game the running average passed par's final on turn 14 and par's average at the same turn on turn 12.
- The measuring scripts were throwaway and are not kept.

## Key files and commands

- `docs/GAME.md`: the spec for the game. Read it whole. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: outside the repo. The simulation's result, the twelve readings chosen, what was not tested and how to run it again. Its "Changes to propose" are now made. The tested engine is `engine.cjs` there.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-look\`: outside the repo. `sketch.png` is the sketch Renzo saw (seed 7, turn 8, real numbers); `node sketch.cjs` writes `sketch.html` again.
- To play as text, in PowerShell: `node C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\play.cjs 23` (any whole number is a seed; 23 and 50 were suggested). Renzo's own unfinished seed 22 game is in `games/`; leave it alone.
- **The chat game's scripts** are the `chat-*.cjs` files in that folder; each says on its first line how to call it. A new chat game needs another seed and the save's name changed in `chat-lib.cjs`, `chat-par.cjs`, `chat-log.cjs` and `chat-check.cjs`. **Always set `OZCIV_GAMES` when running `play.cjs` for a chat game,** or it uses `games/`.
- Hand-off before this one, with what the chat game showed and what the par decision rests on: `docs/handoff-archive/HANDOFF-2027-01-01-2155.md`. Older ones are beside it.
- L9's spec is outside the repo: `C:\Users\RenzoWill\Documents\spikes\OzCiv-L9-spec.md`.
- Context at this hand-off: 50% (198K of 400K), from the session's context gauge, 2027-01-01.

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

> OzCiv's game rules, numbers and look are settled in docs/GAME.md. Read HANDOFF.md first, then docs/GAME.md whole. Settle the three still-needs-Fable rules with me, then propose how to cut the build into tickets. Build nothing until I approve the tickets. No push.
