# HANDOFF — 2027-01-02 — G3, part 1 is committed: the plan's logic. Part 2, the page, is next

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, `/play`, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` is `6c09e5f`** and holds G1, G2 and the money change (pull requests 109 to 111), and 112 and 113. No pull request is open.
- **Branch `p8/g3-the-plan`, in the worktree `.claude/worktrees/g3-the-plan-cde91f`, one code commit, not pushed.** It holds `src/game/plan.ts`, `Game.copy()` and their tests. Nothing on `/play` uses them yet, so the page is unchanged.
- **Checks on that commit:** typecheck, lint, format, 664 unit tests. Each new test was seen to fail when the line it guards was broken. Not run, because the page did not change: build, size, the browser suite.
- **Why it stopped:** the context was at 60% (`get_usage`), nearly all of it reading. Renzo's line is 50%.
- **NEXT:** G3 part 2, the page, on the same branch, as set out under "G3, part 2". All five "Done when" rows ask for the page, so none is met yet; their rules are tested underneath.

## G3, part 1: what is there

- `plan.ts`: a `Plan` is a list of actions kept beside the game. `lookAtPlan(game, plan)` gives `items` with costs, `total`, `left`, `now` and `next` (share before and after; `next` is null on turn 20), `losses` and `gains`. It takes at most 4 ms, so it can run on every click. It throws if the plan costs more than the money in hand.
- `offerOf(board, look, planLook, action)`: what one more action would cost, and `open`, `built`, `planned`, `top` or `too dear`. It needs no game, so it can be called while rendering. A second step on one game yield is priced on top of the first.
- `endTurnWith(game, plan)` builds, pays and begins the next turn. With an empty plan it is `endTurn`.
- **Row 4's figures are the next End turn's.** On turn 7 both routes read +0.0 at this End turn. At the next: Bundaberg to Maryborough alone +3.1, Clarence Valley to Inverell - Tenterfield alone -0.5, the two +6.8.

## Question for Renzo

**Which End turn do the two lists (S5) and the map's up and down marks measure?** GAME.md does not say. The approved sketch measures this End turn, so `lookAtPlan` does too. But then the detour on turn 7 lowers the next share by 0.5 and nobody is listed as losing. The choices: this End turn (as built); the next; or both, each under its own heading. Build the page on his answer.

## G3, part 2: the page

Read only: this file; the G3 ticket; S2, S3, S5 and S11 in GAME.md section 8; `src/game/plan.ts`; in `src/components/game/`, `PlayPage`, `TurnColumn`, `PlaceColumn`, `draw-board.ts`, the class in `BoardController.ts` down to `describe`, and `BoardView`'s `Legend`; and in `e2e/play.spec.ts` the helpers at the top, the 157 places test and the keyboard test.

These are this session's suggestions, not rulings:

- **State:** `PlayPage` keeps the plan beside `look` and works out `planLook` in the handlers, because the game is in a ref. End turn calls `endTurnWith` and empties the plan.
- **Pricing a route:** with a place picked, a click on another place on the map, or a pick from a "Join to another place" search in the details, shows the direct route, its price and "Add to plan". The names in the report and in the two lists keep opening details. There must be a way from the second place to its own details.
- **Investing:** an "Add" button by each supply. The 157 places test reads the text of each `[data-supply]`, and takes the first button in the details as the way back, so keep the new button outside that element.
- **Right column, in this order (S11):** report, plan (cost of each, total of the money in hand, a way to take each out), effect, who loses, who gains, End turn. The losing list is always open if anyone loses. The existing tests find the button by the exact name "End turn".
- **Map:** a planned route needs its own line, told from a built one and one out of use without colour. The up and down marks must not look like the warned triangle: arrows with a stem, say. Both go in the legend. `describe()` writes what is drawn to data attributes, for the tests.
- **Tests:** rows 1 and 2 through the page (par on seed 22 and Renzo's game), with the purchases entered in one `page.evaluate` as the 157 places test does, and at least one route by real clicks on the map and one turn by keyboard. Row 3 reads the "next" figure on every turn of both. Wait for `data-ready` before any click.
- **Then:** every check in the ticket's brief (format, lint, typecheck, unit, build, `npm run size`, browser suite in halves), a look at 1,280 pixels and wider, screenshots to Renzo, `two-axis-review` with a security pass, this file and the ticket's status line, a commit, and ask Renzo before any push.

## How money works now

- `Game` keeps `held` and `incoming`, whole numbers of twentieths, private. `money` and `income` are read from them, in money, and cannot be set from outside.
- `Game.copy()` carries both.
- `cost > game.money` is exact: costs are whole numbers, and a whole number over 20 is never rounded past one. `buy` has no allowance any more, so the player and par are held to the same line. The plan needs none either.
- The simulation does the same in `engine.cjs`. Its old self is in `old-money/` beside it, with the old results. `REPORT.md` there opens with this run.

## How much of the map's drawing was reused

- **As they were:** `camera.ts`, `view.ts`, `hex.ts`, `drawBase`, `drawOverlay`, the zoom buttons.
- **Opened up, with no change meant to what the map draws:** `buildTopology` takes any set of territories; `layOut` and `BaseScene` came out of `scene.ts`; `plate.ts` came out of `names.ts`; `makePlate`, `shift`, `near` and `movedInside` are exported from `src/lib/names.ts`.
- **Not reused:** `controller.ts` and `HexMap.tsx`, which are built around layers, the panel and the address. `BoardController.ts` is a smaller one. It has no pinch zoom and no double-click zoom.

## Key files

- `src/game/look.ts`: `openGame`, `endTurn` (they keep rule 7's order), `lookAt` (everything the screen shows), and how money, shares and levels are written. `engine.ts` gained `isStruck`, `needMet`, `level`, `holdsBack`, `routes`.
- `src/game/plan.ts`: see "G3, part 1". `LEAST_PEOPLE` (R6) moved from `par.ts` to `numbers.ts`, for both.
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

## For later tickets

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
- **Renzo-only:** the question above; every sentence the player sees, in G7; seeds 23 and 50, in G8; whether the data-centre research becomes a post. The money change row by row is in `docs/handoff-archive/HANDOFF-2027-01-02-2112.md`. Older carried items are in `docs/handoff-archive/HANDOFF-2027-01-02-g1-merged.md`.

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

> Read HANDOFF.md first. Work in the worktree `.claude/worktrees/g3-the-plan-cde91f` on branch `p8/g3-the-plan`. Build G3 part 2, the page, as HANDOFF.md sets it out, reading only the files it names. Ask me its one question if I have not answered it. Nothing for seeds 23 and 50. No push without my word.
