# HANDOFF — 2027-01-02 — Money is counted in whole twentieths, and it is merged. G3, the plan, is next

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, `/play`, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds G1, G2 and the ticket "Before G3"** (pull requests 109, 110 and 111), and the js-yaml and ws security updates (107 and 108).
- **The start-of-session reminder names each open pull request** (112, merged).
- **`p8/early-click-test` mends one browser test.** "The page answers a click while par is being worked out" could click the logo before the stylesheet arrived, and leave `/play`. A late stylesheet gives the same error as `main`'s failed check on 112's merge, so that is its likely cause. The page itself is unchanged, and G3 does not wait for it.
- **`/play?seed=22&v=1` is a game you can play through by pressing End turn.** Nothing can be bought yet.
- **NEXT:** G3 in `docs/GAME-TICKETS.md`, in a fresh session.

## The money change, row by row

1. **The eight checks pass on seeds 5001 to 5100, with the same figures as before.** Check 1 is still 84 of 100 (the limit is 80), median lead 2.7. The old engine was run again first and gave its old results exactly. Par's purchases changed on 17 seeds and its shown score on 1, by 0.1. The stronger search's games did not change: it already allowed for a hair.
2. **`results.json` is made again.** Five of its 30 seeds changed (8, 5008, 5012, 5014, 5016). The repo's engine fails on exactly those five with the old file and agrees on all 30 with the new one. `seed-22-game.json` came out the same, byte for byte.
3. **`par.test.ts`, "R8":** by turn 6 par holds exactly 7 and buys a step that costs 7. On the old money it held 6.9999999999999964 and stopped.
4. **Renzo's seed 22 game replays to 74.9, and par for seed 22 is still 72.0.**
5. **GAME.md's figures are measured again:** section 6 (how often par reaches its final score only on turn 20), section 9, R3, R4 and R6. R5 does not depend on money. R4's ties went from 402 to 401 and its seeds from 32 to 33; R6's seeds from 21 to 22; R3's did not move.

**Nothing on the page looks different.** Over 70 seeds and 2,800 turns, the same purchases gave the same text for money and the same board on both engines. Par's own final score moves by 0.1 on a few seeds.

**Reviewed:** a standards and a spec reviewer, each on its own, found the rows met. They found one new test that passed on the old money too, no test near the edge of what `buy` allows, and two loose sentences in GAME.md; all are fixed, and each new test was seen to fail. The security reviewer could not run (a permission prompt went unanswered), so the building session checked the diff for that itself: no input, dependency, secret or private path.

**Checks:** lint, typecheck, format, 638 unit tests, build, size and the whole browser suite (471 passed, 381 skipped, none failed). Not run: `perf`, `lighthouse`, `shots`, the Python tests. This session ended at about 65% of its context.

## How money works now

- `Game` keeps `held` and `incoming`, whole numbers of twentieths, private. `money` and `income` are read from them, in money, and cannot be set from outside.
- `cost > game.money` is exact: costs are whole numbers, and a whole number over 20 is never rounded past one. `buy` has no allowance any more, so the player and par are held to the same line. **G3's plan needs none either.**
- The simulation does the same in `engine.cjs`. Its old self is in `old-money/` beside it, with the old results. `REPORT.md` there opens with this run.

## How much of the map's drawing was reused

- **As they were:** `camera.ts`, `view.ts`, `hex.ts`, `drawBase`, `drawOverlay`, the zoom buttons.
- **Opened up, with no change meant to what the map draws:** `buildTopology` takes any set of territories; `layOut` and `BaseScene` came out of `scene.ts`; `plate.ts` came out of `names.ts`; `makePlate`, `shift`, `near` and `movedInside` are exported from `src/lib/names.ts`.
- **Not reused:** `controller.ts` and `HexMap.tsx`, which are built around layers, the panel and the address. `BoardController.ts` is a smaller one. It has no pinch zoom and no double-click zoom.

## Key files

- `src/game/look.ts`: `openGame`, `endTurn` (they keep rule 7's order), `lookAt` (everything the screen shows), and how money, shares and levels are written. `engine.ts` gained `isStruck`, `needMet`, `level`, `holdsBack`, `routes`.
- `src/game/board.ts`: the board file now also has each place's state and `placeOf` (the place of each region), and `readBoardFile` refuses a malformed one.
- `src/components/game/`: `PlayPage` (loading, par's worker), `GameBar`, `PlaceColumn`, `BoardView`, `TurnColumn`, `BoardController`, `board-scene.ts` (pure; also where names go), `draw-board.ts`, `tokens.ts` (the served colours).
- `e2e/play.spec.ts`: rows 1 to 5. `src/game/look.test.ts` and `src/components/game/board-scene.test.ts`: the rest.
- `docs/GAME.md` is the spec, `docs/GAME-TICKETS.md` the order, `docs/GLOSSARY.md` "Game" the words.

## Choices made where the spec is silent, listed for Renzo with the screenshots he approved

- The served colours run from apricot through crimson to plum in ten steps; a struck place is dark and hatched.
- The list is in alphabetical order, because S1 says the page does not rank. Search knows the 157 names only, not the suburbs inside them.
- A small legend sits on the map. The columns lie flush with the window's edges, as the map's panel does, not floating as in the sketch.
- New strikes and warnings get one ring that spreads once as the turn begins ("marked once", S13); none under reduced motion.
- Far out only the capitals are named, plus the place pointed at or picked, clear of their labels; closer in, the others appear.
- A place short by a hair reads 99%, never 100%.

## For G3

- The page keeps the `Game` in a ref and draws from `lookAt`. Trying a plan needs a copy of a game: the simulation's `clone`, `save` and `restore` were not ported. A copy must carry `held` and `incoming`.
- `TurnColumn` has room under the report for the plan, its effect and the two lists.
- For G4, networks that ignore strikes (the simulation's `net`) are not ported; for G5, sharing does not record who took what.
- The page's words are placeholders until G7.
- From G3 on, a change to a rule, a number or a figure the game reads needs game version 2.

## Listed after G2's review, not fixed

- The report says "for this turn and the next" on turn 20 too (words are G7's).
- The wordmark leaves the page, and the game with it, until G6 saves games.
- A capital cut by the window's edge can lose its label when the map is moved or zoomed.
- The outline under the pointer waits for the mouse to move after a wheel zoom or a drag.
- Moving the window to a screen of another density leaves the board blurred until it is resized; the map does the same.
- `measureOn`, the canvas sizing and `reducedMotion` repeat small pieces of the map's code.

## Decisions and constraints

- **Run the simulation again if a rule, a number or a figure the game reads changes,** make the test files again, and raise `GAME_VERSION`. In its folder: `node sim.cjs config.json 5001 5100 <file>` (about 3 minutes on 2027-01-02), `rules-measure.cjs`, `sight.cjs`, `shortlists.cjs`, `make-results.cjs`.
- **Seeds 23 and 50 are played unseen by Renzo in G8:** nothing about them in the repo, a test or the chat. Tests over many seeds start at 101.
- **The page prices and never advises** (S1).
- **The simulation stays outside the repo.** Tickets live in `docs/GAME-TICKETS.md`: the repository is public.
- **G5 settles** how a route out of use is drawn (row 3) and the link from a place to its real figures (row 4).
- G4, G5 and G6 each need only G3, but they change the same files: one at a time, in that order.
- Not proven: how the game plays without help, and every screen decision. G8 tests that.
- Pushing, a pull request, merging and any new dependency wait for Renzo.

## Open threads

- **Still-needs-Fable:** the review of each later ticket's pull request; the 2027 Census refresh (PLAN §14), which must also change the game version.
- **The spec is silent, and G1 took the plain reading:** an address whose seed is not a whole number from 1 to 9,999 is treated as having no seed.
- **For G6:** an address from another game version opens the same seed and is rewritten to `v=1` without a word.
- **Opus-ready:** the last line of ADR-0016, which is out of date; the "Opus-ready, later" list in `docs/AUDIT.md` §10, without E1 and E2.
- **Renzo-only:** merging `p8/early-click-test`; every sentence the player sees, in G7; seeds 23 and 50, in G8; whether the data-centre research becomes a post. Older carried items are in `docs/handoff-archive/HANDOFF-2027-01-02-g1-merged.md`.

## Gotchas

- Run the browser suite in halves, with nothing heavy beside it (a map test timed out once while other work ran, and passed alone): start `node e2e/serve-out.mjs 4173` yourself, then `npx playwright test --shard=1/2` and `--shard=2/2` with different `--output` folders. Each half takes under 2 minutes. Stop that server afterwards.
- Do not read `controller.ts`, `tokens.ts`, `view.ts` or DESIGN.md whole again; this file says what was reused.
- `npm run perf` needs port 4174 free.
- In the page, `data-struck` and `data-warned` come from the game, not from what was drawn. `data-s`, `data-cx` and `data-cy` are the view last drawn.
- The build leaves a copy of the worker's `.ts` source in `out/`, which `tsconfig.json` excludes.
- Vitest hides console output here: a measuring test writes its result to a file outside the repo.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- A squash merge leaves the branch's commits outside `main`. Compare trees to see the work is in.

## Resume prompt

> Read HANDOFF.md first. Sync main, then do G3 from docs/GAME-TICKETS.md on its own branch: S2, S3, S5, rules 2 and 6 and R6's line for a changed place, in docs/GAME.md. Nothing for seeds 23 and 50. No push without Renzo's word.
