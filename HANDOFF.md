# HANDOFF — 2027-01-02 — G3 is built, reviewed and in pull request 114; Renzo merges it

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, `/play`, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` is `6c09e5f`** and holds G1, G2 and the money change (pull requests 109 to 111), and 112 and 113. Pull request 114 (G3) is open.
- **Branch `p8/g3-the-plan-page`, in the worktree `.claude/worktrees/g3-the-plan-page-876160`, is pull request 114.** It carries the whole of G3: part 1 (the plan's logic) and part 2 (the page). `p8/g3-the-plan` holds part 1 only and is not needed any more.
- **All five "Done when" rows are met through the page**, in `e2e/play-plan.spec.ts`. The review checked each against the ticket.
- **Reviewed 2027-01-02 on both axes, with a security pass** (clean). What it found is fixed, or listed under "Listed after G3's review".
- **Checks after the fixes:** typecheck, lint, format, build, size, 668 unit tests, and the whole browser suite in halves (483 passed). After that only the keyboard test in `e2e/play-plan.spec.ts` changed, and that file was run again (12 passed).
- **NEXT:** Renzo goes through "G3: for Renzo to judge" and merges 114. Then G4, on a new branch from `main`; split `PlaceColumn.tsx` first.

## What the review fixed

- **After turn 20, "Add to plan" took the whole page down,** and the result with it, if money was left. `offerOf` now says `over`, and the buttons can do nothing. Par's and Renzo's seed 22 games end with too little money to show it.
- **A double click** took two things out of the plan, ended two turns (since G2), or put a route in and took it out again (23 of the 81 routes on offer from one place). `isSecondClick` in `clicks.ts` stops all three. Steps do not use it: two quick clicks there are two steps.
- **The "Add to plan" buttons** now carry their price for a screen reader, and their names begin with the words shown.
- **Three checks that could not fail,** or passed for another reason, were made real: the money after taking something out, the routes out of use after a route to a struck place, and a title that claimed more than its test.

## The board that drew nothing: no cause found

In 2 of about 65 page loads during the build, the board was on the page but `data-ready` was not set in 5 seconds. The review found no race. `show` and the resize observer each ask for a frame, and the pending frame is cleared before anything else runs.

- 100 loads with frames and resize callbacks held back at random, the window narrow at first, or resized during the load: every one drew.
- 248 loads beside 1,410 full-screen screenshots: every one drew, by the fourth frame, in 661 ms at most.

So it is not explained, and nothing was changed for it. If a test fails on `data-ready`, first see what else is using the processor, then read the page's errors and its count of frames.

## G3: what is there

- `plan.ts`: a `Plan` is a list of actions kept beside the game. `lookAtPlan(game, plan)` gives `items` with costs, `total`, `left`, `now` and `next`. Each of the two is the share before and after, with `losses` and `gains`; `next` is null on turn 20. It takes 1.5 ms at the median and 6.5 ms at most, so it runs on every click. It throws if the plan costs more than the money in hand.
- `marksOf(planLook)` is what the map draws: planned routes, places with a step, places down and up.
- `offerOf(board, look, planLook, action)`: what one more action would cost, and `open`, `built`, `planned`, `top`, `too dear` or `over`. A second step on one game yield is priced on top of the first.
- `PlayPage` keeps the game and the plan in refs, and what was read off them in state. `onAdd` asks `offerOf` again, because a button that can do nothing can still be pressed.
- `PlaceColumn`: "Join to another place" (a search, or a click on the map) and "Add to plan" under each supply. A click on a second place prices the route; the first again, or the sea, puts it away. Names in the report and the lists open details.
- `PlanPart.tsx`: the plan, the two shares, then the two pairs of lists.
- `TurnColumn`: what goes into the plan scrolls the plan to the top; a new turn scrolls back to the report. Without it the effect is below the edge at 720 pixels high.
- The map: a planned route is hollow; a step is a square with a plus; down is a dark arrow, up a pale one. Marks at one place stand side by side. `data-planned`, `data-steps`, `data-down` and `data-up` say what is drawn.

## G3: for Renzo to judge

- On turn 7 the page says one detour alone is "67.1% to 66.5%, down 0.6". Unrounded it is 0.5. R9 says a change is the difference of the two shares shown. The pair reads "up 6.8", as GAME.md has it. Bundaberg to Maryborough alone reads "up 3.0" (3.1 unrounded).
- Screenshots of turn 7 and of the plan that makes the most places lose, at three window sizes, are outside the repo; the session that built G3 has them. They are from before the review, which changed no drawing.
- The legend has ten rows now, so it lies in two columns along the bottom.
- At 1,280 by 720 a short plan, the effect and all four lists fit. With a long plan (turn 8 of his game, six routes) the next End turn's lists need a scroll; the effect and End turn do not.
- The gaining lists can be closed and the losing ones cannot.
- A mark can cover part of a capital's label at 1,280 pixels (Brisbane, Canberra on turn 7). G2's marks did this too; the plan adds more of them.
- After turn 20 the buttons stay, greyed, with "The game is over." They could go instead.
- The right column scrolls itself: to the plan when something goes in or out, to the report on a new turn. The map moves to a second place picked from the search if it is off the edge.
- After the first step on a game yield the line above the button grows and can push the button down, so a quick second click misses.
- A place can read "47% to 47%" in a list: one person or more moved, and levels are whole percents.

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
- `src/game/plan.ts`: see "G3: what is there". `LEAST_PEOPLE` (R6) is in `numbers.ts`, for par and the plan.
- `src/game/board.ts`: the board file now also has each place's state and `placeOf` (the place of each region), and `readBoardFile` refuses a malformed one.
- `src/components/game/`: `PlayPage` (loading, par's worker), `GameBar`, `PlaceColumn`, `BoardView`, `TurnColumn`, `BoardController`, `board-scene.ts` (pure; also where names go), `draw-board.ts`, `tokens.ts` (the served colours).
- `e2e/play.spec.ts`: G2's rows 1 to 5. `e2e/play-plan.spec.ts`: G3's, with `enter`, which puts a turn's purchases in through the page. `e2e/play-helpers.ts` is shared by both. `src/game/look.test.ts` and `src/components/game/board-scene.test.ts`: the rest.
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

## Listed after G3's review, not fixed

- `PlaceColumn.tsx` is about 440 lines; the standard is 300. Move `List` and `matching` to their own file before G4 adds to it. It is a plain move, left out to keep the fixes easy to read.
- A screen reader is not told the new total or share when something goes into the plan. What to say, and when, is G7's (Q29).
- `GAME.md` S2 and the ticket say "detour", which the glossary avoids. The tests no longer do; the spec is Renzo's to change.
- `play-plan.spec.ts` repeats a few lines of `src/test/game-results.ts`, which imports Vitest and so cannot be used in the browser tests.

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
- **Renzo-only:** "G3: for Renzo to judge"; every sentence the player sees, in G7; seeds 23 and 50, in G8; whether the data-centre research becomes a post. The money change row by row is in `docs/handoff-archive/HANDOFF-2027-01-02-2112.md`. Older carried items are in `docs/handoff-archive/HANDOFF-2027-01-02-g1-merged.md`.

## Gotchas

- Unit tests that play whole games take under a second alone but time out at 5 seconds when the machine is busy (a Blender render on 13 cores did it). Run `npx vitest run --maxWorkers=3` instead of raising the limit.
- Run the browser suite in halves, with nothing heavy beside it (a map test timed out once while other work ran, and passed alone): start `node e2e/serve-out.mjs 4173` yourself, then `npx playwright test --shard=1/2` and `--shard=2/2` with different `--output` folders. Each half takes under 2 minutes. Stop that server afterwards.
- Do not read `controller.ts`, `tokens.ts`, `view.ts` or DESIGN.md whole again; this file says what was reused.
- `npm run perf` needs port 4174 free.
- In the page, `data-struck` and `data-warned` come from the game, not from what was drawn. `data-s`, `data-cx` and `data-cy` are the view last drawn.
- The build leaves a copy of the worker's `.ts` source in `out/`, which `tsconfig.json` excludes.
- Vitest hides console output here: a measuring test writes its result to a file outside the repo.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- A squash merge leaves the branch's commits outside `main`. Compare trees to see the work is in.

## Resume prompt

> Read HANDOFF.md first. Work in the worktree `.claude/worktrees/g3-the-plan-page-876160` on branch `p8/g3-the-plan-page`. G3 is in pull request 114. If it is merged, start G4 on a new branch from `main`; if not, go through "G3: for Renzo to judge" with me. Nothing for seeds 23 and 50. Ask me before any push or pull request.
