# HANDOFF — 2027-01-02 — Ticket G1 is built and in its pull request. G2, the board on screen, is next

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds the game's documents** (pull request 106) and a lint-tool update (105), both merged on 2027-01-02.
- **The current branch is `p8/g1-engine-and-par`**, on top of that `main`, pushed, with its own pull request. All checks were run again after the move.
- **G1 is built and meets its six "Done when" rows** (below). `/play?seed=22&v=1` shows the seed, the starting share (46.7%) and par (72.0). There is no board on the page yet, and nothing links to it.
- **NEXT:** Renzo merges G1's pull request (Fable has reviewed it: ready, with one rule question, below). Then G2 in a fresh session on Opus; the "G2 brief" is what it needs beyond the ticket.
- Context at this hand-off: about 90% of 400K. Start the next work in a fresh session.

## G1's finish line, as measured on 2027-01-01

| Row | Result |
| --- | --- |
| 1. Same as the simulation | All 30 seeds: the same starting routes, disruptions and par purchases, and shares within 0.0000000005 |
| 2. Renzo's seed 22 game | Replays to 74.9 against par's 72.0 |
| 3. The board's facts | 157 places, 31.2%, 117 places, 156 routes, 722 hexes, the one sea crossing; also 435 pairs within 5 hexes |
| 4. R4, R5, R6 | Each has hand-made boards. Seven breaks of those rules, made on purpose, were each caught |
| 5. Par in the built site | On this desktop, in headless Chromium: par shown 0.6 to 0.7 s after the page opens (three runs), longest pause of the page 76 ms, clicks answered within 2 ms. With par moved onto the page's own thread the test fails, as it should |
| 6. Size, dependencies, network | The map's first load is identical to before (179.7 KB); no dependency changed; no new code makes a network call at build time (by reading) |

Reviews: a quality review, a security pass, an audit against the spec, and Fable's review of the pull request. The quality review played 40 more seeds at random beside the simulation (18,493 gains, 5,414 purchases) and found no difference. Fable wrote the rules again from GAME.md and compared them with the engine in 1,838 positions: no place differed. **One thing does differ from GAME.md, in the simulation too: rounding in par's money, the rule question below.**

## Key files and commands

- `src/game/`: `numbers.ts` (the numbers and `GAME_VERSION`), `board.ts` (the 157 places), `seed.ts` (starting routes, disruptions, the cheapest network), `engine.ts` (`Game`: the rules), `par.ts`, `par.worker.ts`, `address.ts`.
- `src/game/testdata/`: the simulation's results and Renzo's seed 22 game; its README says how to make them again. `src/test/game-results.ts` checks against them; `src/test/made-up-board.ts` makes small boards.
- `src/app/play/page.tsx` and `src/components/game/PlayPage.tsx`: the page. `src/app/data/game.v1.json/route.ts`: the board file, 23 KB, written at build time.
- `docs/GAME.md`: the spec. `docs/GAME-TICKETS.md`: the order of the build. `docs/GLOSSARY.md`, "Game": the words.
- The simulation: `C:\Users\RenzoWill\Documents\spikes\ozciv-game-sim\` (`make-results.cjs` writes the test files).
- Site checks: `npm run test`, `npm run build` then `npm run test:e2e` (3 minutes), `npm run size`. Pipeline: `uv run --project scripts ozciv <cmd>`.
- Hand-offs before this one: `docs/handoff-archive/`. `HANDOFF-2027-01-01-2225.md` has what the rules session measured.

## G2 brief

Read G2 in `docs/GAME-TICKETS.md` and GAME.md section 8.

- **The risk is the drawing code.** How much of the map's can be reused is not examined: only the exports of `scene.ts`, `draw.ts` and `camera.ts` have been read. `controller.ts` (1,421 lines) and `HexMap.tsx` (948) are built around the map's layers. Look at that first. The sketch is `spikes\ozciv-game-look\sketch.png`, partly out of date.
- **What `Game` gives:** `served(place)`, `isFullyServed(place)`, `share()`, `shares`, `score()`, `money`, `income`, `turn`, `disruptions`, `cost(action)`, `gain(action)`, `buy(action)`, `beginTurn()`, `endTurn()`. A place is an index in code order.
- **What it does not give yet:** each place's game yields, need met by supply, who is struck, and its network are private. G2 needs them read-only.
- **`Game` does not guard the order of a turn:** `score()` is NaN before the first End turn, `buy` works before turn 1, and `beginTurn` goes past turn 20. The screen must keep to rule 7's order.
- **G3 will need a copy of a game to try things on.** The simulation's `clone`, `save` and `restore` were left out because G1 had no use for them.
- **Par's worker answers with the final score only.** G2 needs par's average at the same turn, so it must also send par's 20 shares. Par's moves are never sent.
- **Do not print `money` as it is:** it can be 2.9999999999999964 (the rule question below).
- **Two failures leave the page waiting with no message:** in `PlayPage.tsx`, a board file that loads but is malformed, and a browser that refuses to make the worker. Neither was seen; give both a message.
- **Later tickets also need:** for G4, networks that ignore strikes (the simulation's `net`, not ported); for G5, sharing that records who took what.
- The page's words are placeholders until G7.

## Rule question for Renzo, before G3: money that is a hair short

Income is a count of Gold levels times 0.05, and adding such amounts leaves rounding error. On seed 8, turn 18, par holds 2.9999999999999964 where the rules say 3, and skips a 3-cost step that would serve 27,887 more people. The simulation does the same, so the results files agree with it. `Game.buy` allows a billionth, so from G3 the player could buy what par could not, and GAME.md section 6 says "the same rules". R6 does not cover it.

Fable's count, on seeds 101 to 300: 47 seeds have such a skip, par's purchases differ on 29, and par's shown score moves by 0.1 on 6. On the 30 recorded seeds no shown par moves.

- **Recommended (Fable, and Opus agrees):** count money in whole twentieths in both engines, run the simulation's checks again and make the results files again. Do it before anyone plays for a score: afterwards it needs a new game version.
- **Or:** keep it, and write it into R6 as one of the simulation's allowances.

## Decisions and constraints

- **Run the simulation again if a rule, a number or a figure the game reads changes,** make the test files again, and raise `GAME_VERSION`.
- **Seeds 23 and 50 are played unseen by Renzo in G8:** nothing about them in the repo, a test or the chat. Tests over many seeds start at 101.
- **The page prices and never advises** (S1).
- **The simulation stays outside the repo.** Tickets live in `docs/GAME-TICKETS.md`: the repository is public.
- G4, G5 and G6 each need only G3, but they change the same files: one at a time, in that order.
- Not proven: how the game plays without help, and every screen decision. G8 tests that.
- Pushing, a pull request, merging and any new dependency wait for Renzo.

## Open threads

- **Still-needs-Fable:** the review of each later ticket's pull request; the 2027 Census refresh (PLAN §14), which must also change the game version.
- **The spec is silent, and G1 took the plain reading:** an address whose seed is not a whole number from 1 to 9,999 is treated as having no seed, so a random one is picked. R7 gives that range only for a bare `/play`.
- **For G6:** an address from another game version opens the same seed and is rewritten to `v=1` without a word. There is no older version yet; saying that the game has changed is G6's row 3.
- **Opus-ready:** G2. Also: the last line of ADR-0016 ("The numbers are for the simulation to set") is out of date; the "Opus-ready, later" list in `docs/AUDIT.md` §10, without E1 and E2.
- **Renzo-only:**
  1. Merge G1's pull request; then the rule question above, before G3.
  2. Screenshots when G2 ends; every sentence the player sees, in G7; seeds 23 and 50, in G8.
  3. Whether the data-centre research becomes a post. Nothing was drafted or posted.
  4. `/triage` has not been run since pull request 105 was opened; 105 itself is merged.
  5. Carried and not re-checked: whether a folder at the grid metrics path is "missing" or "malformed"; the 4.1 GB raw copy in an old scratchpad; AUDIT C3's two old commits; the `/handoff` hook's 1M countdown; the retro entries still "proposed"; `tavrell-review`'s two uncut tickets; repository monitoring past the trigger in `docs/MAINTAINING.md`.
- **Not run for G1:** `npm run perf`, `npm run lighthouse`, `npm run shots` and the Python tests; nothing they measure was meant to change.

## Gotchas

- The build leaves a copy of the worker's `.ts` source in `out/`, so `out` is now excluded in `tsconfig.json`; without that, `npm run typecheck` fails after any build.
- PLAN, GLOSSARY and PHASES §1 read whole put a session at half its window before it starts. Read only the sections the task needs. This session passed 50% on reading alone: the simulation's source, `data.ts` and whole Next guides were the largest.
- Playwright runs two projects, desktop and phone.
- Vitest hides console output here: a throwaway test that measures something writes its result to a file outside the repo.
- `FIRST_STAGE` and `REST` in `tests/size-lib.mjs` are a copy of `src/lib/data.ts`'s lists; a unit test fails if they differ.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- `start_session` cannot start a session on a higher model than its own: start it waiting, switch it with `set_session_model`, then send the brief.
- A squash merge leaves the branch's commit outside `main`. Compare trees (`git diff --stat <branch> main`) to see the work is in.

## Resume prompt

> Build ticket G2 of OzCiv's game. Read HANDOFF.md first (its "G2 brief"), then G2 in docs/GAME-TICKETS.md and GAME.md section 8. Cut the branch p8/g2-board-on-screen from main once G1's pull request is merged. Stop at G2's finish line; no push.
