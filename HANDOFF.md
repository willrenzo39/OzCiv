# HANDOFF — 2027-01-02 — Ticket G2, the board on screen, is built, reviewed and in pull request 110. It waits for Renzo to merge it

## Goal

OzCiv is a static hex-grid map of Australia with sourced public statistics for each region. The map (version 1) is built. The next thing is a playable game on its own page, `/play`, designed in `docs/GAME.md`: a national planner joins places so that more Australians have their needs met, over 20 turns, against a par score. Its player is Renzo.

## Status

- **`main` holds G1** (pull request 109, `273b823`).
- **The current branch is `p8/g2-board-on-screen`**, cut from that `main`. G2, its review and the fixes (`b62061a`) are committed on it and pushed: pull request 110, opened on Renzo's word.
- **`/play?seed=22&v=1` is a game you can play through by pressing End turn.** Nothing can be bought yet (G3).
- **NEXT:** Renzo merges pull request 110. Then the money change ("Before G3" below), in a fresh session.

## G2's review, 2027-01-02

Three independent reviewers (standards, security, spec) read the diff against `main`. Rows 1 to 6 of the ticket hold.

**Fixed, each now with a test.** The tests for the view jump, the lost focus and the landmass were seen to fail on the old code:

- Picking a place on the map threw the view to the hex the place is measured from, when that was off the map. Now only a pick from the list or the report moves the view.
- A pick in the middle of a zoom step was lost.
- A picked place's name stuck to the map's edge after the place had left it. The name of a place pointed at or picked hid under the capitals' labels for about four places in ten (estimated text widths); it now takes the nearest clear spot, at most about 65 px away.
- Going back to a search that leaves the place out lost the keyboard focus.
- Row 2's test could pass with the marks missing or the report's groups swapped. It now checks names under each heading, tags by row, routes out of use by number, and the marks' pixels.
- The board file is refused if a place has no landmass. Two older cases of that test were refused for the wrong reason.

**The approved look did not change:** turns 1, 5 and 20 are pixel for pixel the screenshots Renzo approved. **The map did not change:** all its canvases are the same as `main`'s, pixel for pixel, in 57 views (nine layers, six zoom steps, a pick and two regions; two desktop densities and a phone).

**Security:** nothing exploitable. No dependency, header or policy changed.

**The map's first load, 179.7 to 182.0 KB, is explained and left alone.** On `main` the build merges all of the map's own code into one module. The game now uses 14 of those files too (camera, drawing, colours, hexes, names, tokens and so on), so the build puts them in a file both pages load. Split modules need joining code (5.7 KB more before compression, about 1.8 KB after), and two files compress a little worse than one (about 0.5 KB). None of it is game code. There is no simple fix short of copying the files, and 18 KB of room is left.

**Checks on the fixed branch:** lint, typecheck, format, 635 unit tests, build, size, the whole browser suite (471 passed, 381 skipped, none failed) and `npm run perf` (12 passed, 2 skipped). Not run: `lighthouse`, `shots`, the Python tests.

## Open questions from the review, for Renzo

1. **Routes out of use look solid when they are short.** At the opening zoom a one-hex route is a single dash, and the struck mark covers its end. The spec wants them told apart by line. A shorter dash was tried and barely helps. Recommended: settle it in G5, whose row 3 tests exactly this.
2. **The report's change is rounded from the exact shares.** On 66 of 200 turns (seeds 22 and 1 to 9) it does not match the difference of the two shown shares: 44.7% then 44.8% reads "no change". The spec is silent. Recommended: the difference of the shown figures, as section 6 does for the win.
3. **No ticket owns S12's last line,** "A link leads to the place's real figures on the map." Recommended: G5, with the rest of the place's details.

**Listed, not fixed:**

- The report says "for this turn and the next" on turn 20 too (words are G7's).
- The wordmark leaves the page, and the game with it, until G6 saves games.
- A capital cut by the window's edge can lose its label when the map is moved or zoomed.
- The outline under the pointer waits for the mouse to move after a wheel zoom or a drag.
- Moving the window to a screen of another density leaves the board blurred until it is resized; the map does the same.
- `measureOn`, the canvas sizing and `reducedMotion` repeat small pieces of the map's code.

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
- **Opus-ready:** the money change before G3; the last line of ADR-0016, which is out of date; the "Opus-ready, later" list in `docs/AUDIT.md` §10, without E1 and E2.
- **Renzo-only:** merging pull request 110; the three questions above; every sentence the player sees, in G7; seeds 23 and 50, in G8; `/triage` (107 js-yaml and 108 ws are open); whether the data-centre research becomes a post. Older carried items are in `docs/handoff-archive/HANDOFF-2027-01-02-g1-merged.md`.

## Gotchas

- Run the browser suite in halves: start `node e2e/serve-out.mjs 4173` yourself, then `npx playwright test --shard=1/2` and `--shard=2/2` with different `--output` folders. Each half takes under 2 minutes. Stop that server afterwards.
- Do not read `controller.ts`, `tokens.ts`, `view.ts` or DESIGN.md whole again; this file says what was reused.
- `npm run perf` needs port 4174 free.
- In the page, `data-struck` and `data-warned` come from the game, not from what was drawn. `data-s`, `data-cx` and `data-cy` are the view last drawn.
- The build leaves a copy of the worker's `.ts` source in `out/`, which `tsconfig.json` excludes.
- Vitest hides console output here: a measuring test writes its result to a file outside the repo.
- `ozciv build` refuses to write unless `reports/audit_pass.json` matches the data. Do not run `ozciv fetch` casually.
- A squash merge leaves the branch's commits outside `main`. Compare trees to see the work is in.

## Resume prompt

> Read HANDOFF.md first. If G2 is merged, sync main and do "Before G3. Money in whole twentieths" from docs/GAME-TICKETS.md on its own branch: the rule and the counts are R8 in docs/GAME.md. Run the simulation again and make the test files again as the ticket says. Nothing for seeds 23 and 50. No push without Renzo's word. If pull request 110 is not merged, ask Renzo about it. Ask Renzo the three open questions either way.
