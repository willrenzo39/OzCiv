# HANDOFF — 2027-01-01 (late) — The game's tickets are approved. G1, the engine and par, is next

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds ticket L9** (pull request 104). Tickets L1 to L9 are merged.
- **The current branch is `p8/8.0-game-grill`.** Documents only. `db58009` is the last pushed commit; everything after it is local. No pull request. Renzo has said no push.
- **Done earlier:** the rules (Q1 to Q31, R1 to R3), two reviews, the simulation (all eight checks pass), one full chat game on seed 22 (74.9 against par's 72.0), par kept at 5 hexes, the game's look (S1 to S17).
- **Done in this session (Fable), 2027-01-01:**
  - The three rules the simulation had chosen by itself are settled with Renzo: R4 (par's ties), R5 (the cheapest network) and R6 (rounding), in GAME.md sections 6, 7, 8, 10 and 13.
  - The build is cut into eight tickets, G1 to G8, in `docs/GAME-TICKETS.md`. **Renzo approved all eight as written.**
  - Two more answers came with the approval (R7): the address is `/play?seed=22&v=1`, and a bare `/play` picks a random seed from 1 to 9,999.
- **NEXT: build G1** ("Par for a seed, in the browser") in a fresh session on Opus. No game code exists in the repo. The "G1 brief" below is what that session needs beyond the ticket.
- Context at this hand-off: 50% (200K of 400K), from the session's context gauge.

## G1 brief

Read `docs/GAME-TICKETS.md` (G1) and GAME.md sections 3 to 7 and 10. The ticket's "Done when" list is the finish line.

- **The source to port** is outside the repo, in `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\`: `board.cjs` (the board), `engine.cjs` (the rules, the seed's draws, the fast sharing code) and the first 23 lines of `players.cjs` (par). Keep the behaviour exactly: the generator (`rng`, `stream`), the order of the draws, the order places are taken in, and the small allowances (`EPS`, the tie allowance in `better`). The rest of `players.cjs` is the simulation's other players and is not ported.
- **The one difference from the simulation:** par counts a gain only when it is one person or more (R6). The simulation's line is a thousandth of a person. The two gave the same par on every seed checked (22, 1 to 150, 5001 to 5100), so the results file still matches.
- **The results file** is made once by a small script run against `engine.cjs`; put the script in the spike folder and commit only the file it writes, with a note beside it saying how it was made. Seeds: 22, 1 to 9, 5001 to 5020. **Not 23 or 50:** Renzo plays those unseen in G8, so nothing about them goes into the repo, a test or the chat.
- **Renzo's seed 22 game** is `games-chat/seed-22-1.jsonl` in the spike folder: 71 `buy` lines with place codes, and a `finish` line with the 20 shares (score 74.906) and par's (71.995). Copy what the test needs into the repo's test files; do not change the log.
- **The board file** is written at build time from `public/data/` by a static route, as `src/app/data/first.v1.json/route.ts` does. Do not change the Python pipeline or anything in `data/frozen/`.
- **The worker** is new to this repo. Read the Next.js 16 guide in `node_modules/next/dist/docs/` for workers under `output: "export"` with Turbopack before writing it.
- **If par cannot show within 10 seconds, or the page freezes,** stop and write it into this file for Renzo (GAME.md section 6). Do not shorten par's shortlist.
- **Branch:** `p8/g1-engine-and-par`, cut from the tip of `p8/8.0-game-grill`, because GAME.md and the tickets are not on `main` yet. See Renzo-only, item 1.
- Before calling it ready: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`, `npm run test:e2e`, `npm run size`; then a two-axis review and a security pass.

## Measured in this session

With a throwaway copy of par's planner that matched the simulation's scores on all 100 reporting seeds (5001 to 5100). The scripts were not kept.

- Par made 10,954 purchases. A step never tied with a route on ratio, cost and place code. Two routes tied that way in 402 purchases; giving the tie to the higher other end moves par's shown score on 32 seeds, by up to 1.1 points.
- The cheapest network is the same 156 routes (722 hexes) with or without the sea charge. With ties to the higher codes, 43 routes differ. Its one sea crossing, Gippsland - South West to West Coast (11 hexes), starts built in 733 of seeds 1 to 1,000, and not in seed 22.
- Sharing leaves 36,097 false gains of at most 0.0000000075 of a person; counting them moves par's shown score on 21 seeds. The smallest gain par bought was 145.5 people.

## Key files and commands

- `docs/GAME.md`: the spec for the game. `docs/GAME-TICKETS.md`: the order of the build and each ticket's finish line. `docs/PLAN.md` stays the spec for the map.
- `docs/decisions/0016-playable-game.md`: why, and what was turned down. `docs/GLOSSARY.md`, "Game": the words.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\REPORT.md`: the simulation's result, its twelve readings, and how to run it again (`sh test.sh`, 4 seconds; `node sim.cjs config.json 5001 5100 final.json`, 43 seconds). `final.json` holds every reporting game's result.
- `C:\Users\RenzoWill\Documents\spikes\ozciv-game-look\sketch.png`: the rough sketch of the page (seed 7, turn 8). It is partly out of date: it has the dropped all-green colouring, and no goal and no "who takes it first" line.
- To play as text, in PowerShell: `node C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\play.cjs 23`. Renzo's own unfinished seed 22 game is in `games/`; leave it alone.
- Site checks: `npm run test`, `npm run build` then `npm run test:e2e`, `npm run size`. Pipeline: `uv run --project scripts ozciv <cmd>`.
- Hand-offs before this one: `docs/handoff-archive/`. The newest, `HANDOFF-2027-01-01-2224.md`, has the look in short and what the design session measured.

## Decisions and constraints

- **Run the simulation again if a rule, a number or a figure the game reads changes,** and make G1's results file again. Of the shortlist lengths tried (4, 5, 6, 8, 15), only 5 passes both check 1 and check 3.
- **Do not go back to the old readings:** the score is the average of the 20 turns (R1); only newly served places pay income (section 12, fix 2); needs per person follow each supply's total (fix 1); par's ties, the cheapest network and rounding are R4 to R6.
- **The page prices and never advises** (S1). It does not rank purchases or name a best one.
- **The simulation stays outside the repo.** G1's results file is the tie between it and the repo's engine.
- **Tickets live in `docs/GAME-TICKETS.md`,** not as GitHub issues: the repository is public.
- G4, G5 and G6 each need only G3, but they change the same files: one at a time, in that order.
- Not proven: how the game plays without help, and every screen decision. They rest on one chat game, measurements and one still picture. G8 is where that is tested.
- **If another game is played in chat:** check every option against the disruptions already warned before showing it. Do not name a best option unless Renzo asks. Do not look at later disruptions, and do not open `seeds-why.md` with Renzo.
- Pushing, a pull request, merging and any new dependency wait for Renzo.

## Open threads

- **Still-needs-Fable, later:** the 2027 Census refresh (PLAN §14) gets its own planning session; it must also change the game version (GAME.md section 7). Review of each G ticket's pull request before Renzo is told it is ready.
- **Opus-ready:** G1. Also: compare Renzo's seed 22 game with par's in more depth, if Renzo wants it; the last line of ADR-0016 ("The numbers are for the simulation to set") is out of date; the "Opus-ready, later" list in `docs/AUDIT.md` §10, now without E1 and E2.
- **Renzo-only:**
  1. Whether to push `p8/8.0-game-grill` and merge it before G1's pull request. If it is not merged first, G1's pull request will carry these documents too.
  2. Screenshots to look at when G2 ends; every sentence the player sees, in G7; seeds 23 and 50 without help, in G8.
  3. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  4. One new pull request on GitHub since the last `/triage`; not looked at.
  5. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed"; `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
- **L9, not run:** `npm run perf`, `npm run lighthouse`, `npm run shots` and the Python tests; nothing they measure was meant to change.

## Gotchas

- A session that reads PLAN, GLOSSARY and PHASES §1 whole, on top of this app's fixed load (about 67K tokens), is at half the window before it asks anything. Read only the sections the task needs. This session read HANDOFF, GAME.md and the simulation's three source files whole and reached 50% after the tickets.
- How much of the map's drawing code the game can reuse is not examined: only the exports of `scene.ts`, `draw.ts` and `camera.ts` were read. `controller.ts` (1,421 lines) and `HexMap.tsx` (948) are built around the map's layers. That is G2's risk.
- `regions.v1.json` is 1.1 MB, which is why the game gets its own small board file.
- Playwright runs two projects, desktop and phone. On the phone the game page only says it needs a bigger screen.
- `start_session` cannot start a session on a higher model than its own. Start it with a brief that says to wait, switch it with `set_session_model`, check that it is idle, then send the real brief.
- A check over many seeds: split by seed across processes. 100 games of par take about 35 seconds in one process.
- Vitest hides console output here: a throwaway test that measures something writes its result to a file outside the repo.
- `FIRST_STAGE` and `REST` in `tests/size-lib.mjs` are a copy of `src/lib/data.ts`'s lists; a unit test fails if they differ.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `npm run test:e2e` serves the built `out/`: run `npm run build` first.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.

## Resume prompt

> Build ticket G1 of OzCiv's game. Read HANDOFF.md first (its "G1 brief"), then G1 in docs/GAME-TICKETS.md and GAME.md sections 3 to 7 and 10. Cut the branch p8/g1-engine-and-par from p8/8.0-game-grill. Stop at G1's finish line; no push.
