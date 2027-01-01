# HANDOFF — 2027-01-02 — Ticket G2, the board on screen, is built on its branch and Renzo says the look is right. It needs a review

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, `/play`, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds G1** (pull request 109, `273b823`).
- **The current branch is `p8/g2-board-on-screen`**, cut from that `main`. G2 is committed on it. Not pushed, no pull request.
- **`/play?seed=22&v=1` is a game you can play through by pressing End turn.** Nothing can be bought yet (G3).
- **NOT DONE: no independent review.** The session that built it ran out of room (78% of 400K) and did not review its own work beyond the checks below.
- **NEXT, in a fresh session:** (1) review the branch with `two-axis-review` and `renzo-security`, and fix what it finds; (2) on Renzo's word, push and open the pull request. Then the money change, before G3.

## G2's finish line, as measured on 2027-01-02

| Row | Result |
| --- | --- |
| 1. Doing nothing gives the file's shares | Seeds 22 and 5001 in the built page, every turn and the score (22: 44.1 against par's 72.0). All 30 seeds in a unit test, without the page |
| 2. Struck and warned places are the file's | Same two tests. In the page the report, the list and the map's `data-struck` and `data-warned` are compared with the file. The marks on the canvas itself were checked by eye only |
| 3. Details of all 157 places | In the built page, seed 22, on turn 1 and on turn 5 with six places struck |
| 4. Below 1,280 pixels | The message shows at 1,279 and on the phone, and no board file is loaded |
| 5. Keyboard alone, no pop-up | Search, list, details, back, and all 20 End turns |
| 6. Renzo's look | **Done, 2027-01-02: "The look is right"**, from the screenshots `g2-screens\turn-1.png`, `turn-5.png`, `turn-20.png` in the shared notes folder `C:\Users\RenzoWill\AppData\Roaming\Claude\side-session-notes\local_0ffde87b-59ed-4cfd-bdd4-9e059a2bf81a\` |

Checks: lint, typecheck, format, 630 unit tests, build, size, and the whole browser suite (468 passed, 378 skipped, none failed; not compared with the skips on `main`). After that suite only the dash of a route out of use changed; the build, typecheck and the game's 16 desktop tests were run again.

**The map's first load grew by 2.3 KB, from 179.7 to 182.0 KB (limit 200).** No game code was found in it: of seven strings from the game's files, the only one there, "no 2D canvas", is also in the map's own controller. The likely cause, not proved, is that the build now puts modules the two pages share into separate files. G2 has no row about size, and section 8 only says the game's code stays out.

## How much of the map's drawing was reused

- **As they were:** `camera.ts`, `view.ts`, `hex.ts`, `drawBase`, `drawOverlay`, the zoom buttons.
- **Opened up, with no change meant to what the map draws:** `buildTopology` takes any set of territories; `layOut` and `BaseScene` came out of `scene.ts`; `plate.ts` came out of `names.ts`; `makePlate`, `shift`, `near` and `movedInside` are exported from `src/lib/names.ts`.
- **Not reused:** `controller.ts` and `HexMap.tsx`, which are built around layers, the panel and the address. `BoardController.ts` is a smaller one. It has no pinch zoom and no double-click zoom.

## Key files

- `src/game/look.ts`: `openGame`, `endTurn` (they keep rule 7's order), `lookAt` (everything the screen shows), and how money, shares and levels are written. `engine.ts` gained `isStruck`, `needMet`, `level`, `holdsBack`, `routes`.
- `src/game/board.ts`: the board file now also has each place's state and `placeOf` (the place of each region), and `readBoardFile` refuses a malformed one.
- `src/components/game/`: `PlayPage` (loading, par's worker), `GameBar`, `PlaceColumn`, `BoardView`, `TurnColumn`, `BoardController`, `board-scene.ts` (pure), `draw-board.ts`, `tokens.ts` (the served colours).
- `e2e/play.spec.ts`: rows 1 to 5. `src/game/look.test.ts` and `src/components/game/board-scene.test.ts`: the rest.
- `docs/GAME.md` is the spec, `docs/GAME-TICKETS.md` the order, `docs/GLOSSARY.md` "Game" the words.

## Choices made where the spec is silent, listed for Renzo with the screenshots he approved

- The served colours run from apricot through crimson to plum in ten steps; a struck place is dark and hatched.
- The list is in alphabetical order, because S1 says the page does not rank. Search knows the 157 names only, not the suburbs inside them.
- A small legend sits on the map. The columns lie flush with the window's edges, as the map's panel does, not floating as in the sketch.
- New strikes and warnings get one ring that spreads once as the turn begins ("marked once", S13); none under reduced motion.
- Far out only the capitals are named, plus the place pointed at or picked; closer in, the others appear.
- A place short by a hair reads 99%, never 100%.

## For G3

- The page keeps the `Game` in a ref and draws from `lookAt`. Trying a plan needs a copy of a game: the simulation's `clone`, `save` and `restore` were not ported.
- `TurnColumn` has room under the report for the plan, its effect and the two lists.
- For G4, networks that ignore strikes (the simulation's `net`) are not ported; for G5, sharing does not record who took what.
- The page's words are placeholders until G7.

## Decided by Renzo, 2027-01-02: money in whole twentieths, before G3

Par sometimes holds a hair less than a price it can exactly afford, because income in twentieths is added up as decimals, and skips it. The simulation does the same. Renzo's answer: fix it before G3. The rule and the counts are R8 in `docs/GAME.md`; the work and its finish line are "Before G3" in `docs/GAME-TICKETS.md`.

- **Nothing is changed yet:** `src/game/`, the simulation and the results files still use the old money, and agree with each other.
- **The risk is check 1** (the stronger search beats par on at least 80 of 100 seeds): it passed with 84, and par's purchases will change on some seeds.
- Fable's trial copy of the planner with the new money is in a temporary folder and may be gone; it is quick to write again.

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
- **The spec is silent, and G1 took the plain reading:** an address whose seed is not a whole number from 1 to 9,999 is treated as having no seed.
- **For G6:** an address from another game version opens the same seed and is rewritten to `v=1` without a word.
- **Opus-ready:** G2's review; the money change before G3; the last line of ADR-0016, which is out of date; the "Opus-ready, later" list in `docs/AUDIT.md` §10, without E1 and E2.
- **Renzo-only:** push and pull request for G2; every sentence the player sees, in G7; seeds 23 and 50, in G8; `/triage` (107 js-yaml and 108 ws are open); whether the data-centre research becomes a post. Older carried items are in `docs/handoff-archive/HANDOFF-2027-01-02-g1-merged.md`.
- **Not run for G2:** `npm run perf`, `npm run lighthouse`, `npm run shots` and the Python tests. `perf` is worth a run in the review, because the map's drawing files were touched.

## Gotchas

- Run the browser suite in halves: start `node e2e/serve-out.mjs 4173` yourself, then `npx playwright test --shard=1/2` and `--shard=2/2` with different `--output` folders. It takes under 2 minutes.
- Reading alone put this session at 54%. Do not read `controller.ts`, `tokens.ts`, `view.ts` or DESIGN.md whole again; this file says what was reused.
- The build leaves a copy of the worker's `.ts` source in `out/`, which `tsconfig.json` excludes.
- Vitest hides console output here: a measuring test writes its result to a file outside the repo.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- A squash merge leaves the branch's commits outside `main`. Compare trees to see the work is in.

## Resume prompt

> Review ticket G2 of OzCiv's game on the branch p8/g2-board-on-screen. Read HANDOFF.md first, then G2 in docs/GAME-TICKETS.md. Review the diff against main with two-axis-review and renzo-security, fix what it finds, and run the site's checks. Renzo has approved the look, so a fix that changes it goes back to Renzo. No push without Renzo's word.
