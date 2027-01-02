# OzCiv game: the build, cut into tickets

**Status: approved by Renzo, 2027-01-01, all eight tickets as written. G1 is merged (pull request 109); G2 is merged (pull request 110); Renzo approved its look on 2027-01-02. The money change that Renzo added before G3 is merged (pull request 111). G3 is part built, 2027-01-02: the plan's logic is on `p8/g3-the-plan`, the page is not started.**

[GAME.md](GAME.md) is the spec; this file only says in what order it gets built and how each piece is proved. Each ticket is sized for one build session on Opus, on its own branch (`p8/g1-...`), and ends in a pull request that Renzo merges. A ticket that finds the spec wrong or silent stops and writes the question into `HANDOFF.md`.

## The order

```
G1 engine and par  ->  G2 the board on screen  ->  money in twentieths  ->  G3 the plan
                                     G3 the plan  ->  G4 finding routes
                                                  ->  G5 reading the board
                                                  ->  G6 saving and the end
                                                    then G7 words, access, way in  ->  G8 Renzo plays
```

G4, G5 and G6 each need only G3, but they change the same files, so they are built one at a time, in that order.

**Why G1 has almost no screen.** The three things most likely to go wrong are that the repo's engine plays differently from the tested simulation, that par takes too long or freezes the page in a browser, and that the map's drawing code does not stretch to the game. G1 settles the first two with exact answers before any screen depends on them. G2 settles the third.

## G1. Par for a seed, in the browser

- **Type:** build alone. **Needs:** nothing.
- **Covers:** GAME.md sections 3 to 7, R4 to R6, and the time limit in section 6.
- **What it does:** the rules as plain TypeScript in `src/game/`, with no screen code in it: the board (157 places from the site's own data), supply and need, routes, sharing, served, money, investing, the order of a turn, disruptions, the score, the seed's starting routes and disruption list, and par's planner. A small board file is written when the site is built, from `public/data/`, the way `first.v1.json` already is; nothing in `data/frozen/` and no pipeline code changes. Par runs in a worker. A bare `/play` page reads the seed and game version from the address and shows the starting share and par.
- **Done when:**
  1. A results file made once from the simulation's `engine.cjs` is committed. For 30 seeds (22, 1 to 9, 5001 to 5020; not 23 or 50, which Renzo plays unseen in G8) it holds the starting routes, the disruption list, par's purchases and 20 shares, and the 20 shares of doing nothing. The repo's engine gives the same routes, disruptions and purchases exactly, and the same shares to nine decimal places.
  2. Renzo's finished seed 22 game, replayed purchase by purchase from its log, gives the shares it recorded (74.9), against par's 72.0.
  3. The board's known facts hold: 157 places; 31.2% and 117 places fully served on an empty board; a cheapest network of 156 routes and 722 hexes whose one sea crossing is Gippsland - South West to West Coast.
  4. R4, R5 and R6 each have a test on a hand-made board.
  5. In the built site, par for seed 22 shows as 72.0 within 10 seconds on Renzo's desktop, and the page answers a click while par is being worked out. If it cannot, the ticket stops and goes back to Renzo (section 6).
  6. The map's first load is no bigger (`npm run size`), there is no new dependency, and the build makes no network call.
- **Not in it:** the map, buying anything, saving.

## G2. The board on screen, and twenty turns of doing nothing

- **Type:** build alone, then Renzo looks at it. **Needs:** G1.
- **Covers:** section 8: the layout (S11), the main view's colours (S10, S17), End turn (S13), par on screen (S8), the look (S15), the 1,280 pixel minimum; rule 7's order of a turn.
- **What it does:** the three columns and the top bar. The map, drawn with the map's own hex, camera and colour code, each capital as one place, built routes as lines, struck and warned places and routes out of use told apart by shape and line. The list of 157 places with search; picking one shows its served level, what holds it back, and for each supply the need met, the game yield and the cost of raising it. End turn, the short report, the running average beside par's at the same turn, and a plain result after turn 20.
- **Done when:**
  1. Pressing End turn 20 times on a seed from the results file shows that file's do-nothing share on every turn and its score at the end.
  2. The places marked struck and warned on each turn are the file's.
  3. The details of all 157 places agree with the engine.
  4. Below 1,280 pixels, the phone included, the page says the game needs a bigger screen.
  5. The list, a place's details and End turn all work by keyboard alone, and End turn opens no pop-up.
  6. Renzo has seen screenshots of turns 1, 5 and 20 and said the look is right, or said what to change.
- **Not in it:** buying anything, the three supply views, saving.

## Before G3. Money in whole twentieths

- **Type:** build alone. **Needs:** G1. It changes no screen, so it may also come before G2.
- **Covers:** R8; rule 5.
- **What it does:** the simulation and `src/game/` both count money in whole twentieths. The simulation's eight checks run again, and the results files are made again.
- **Done when:**
  1. The eight checks in GAME.md section 9 pass on the same 100 seeds. Check 1 had only 4 seeds of room. If a check fails, the ticket stops and goes back to Renzo.
  2. The results files are made again from the changed simulation, and the repo's engine agrees with them as in G1's row 1.
  3. A test on a hand-made board has par buy something that costs exactly the money it holds, after income that decimals would leave a hair short. The test fails on the old money.
  4. Renzo's seed 22 game still replays to 74.9, and par for seed 22 is shown to him again if it is no longer 72.0.
  5. The figures in GAME.md that come from the simulation (section 9, R3 to R6) are measured again or marked as from the old money.
- **The game stays version 1,** because nobody can play for a score before G3. After G3 the same change would need version 2.

## G3. The plan: buy routes and investing steps, and see the effect first

- **Type:** build alone. **Needs:** G2, and the money change above.
- **Covers:** S2, S3, S5; rules 2 and 6; R6's line for a changed place.
- **What it does:** with one place picked, picking another prices the direct route; an investing step is priced from a place's details. Both go into the plan: drawn as not yet built, listed with costs and the total, removable, never above the money in hand. The effect shows the share at this End turn and at the next if nothing more is bought, each before and after. Places the plan changes get an up or down mark, with two lists, losses first. End turn builds and pays.
- **Done when:**
  1. Par's purchases for a seed, entered through the page turn by turn, end on par's score.
  2. Renzo's seed 22 game, entered the same way, ends on 74.9.
  3. On every turn of those games the "next End turn" figure shown equals what then happens when nothing more is bought.
  4. On turn 7 of the seed 22 game, the page shows one detour alone lowering the share and the pair raising it by 6.8 points.
  5. A plan cannot pass the money in hand; anything in it can be taken out; a route to a struck place can be bought and carries nothing until the disruption ends.
- **Not in it:** the cheapest join, ways round, the goal, saving. **After this ticket the game can be played from start to finish.**

## G4. Finding routes: the cheapest join, the way round, and the goal

- **Type:** build alone. **Needs:** G3.
- **Covers:** S4, S6, S7.
- **Done when:**
  1. For two places in different networks, the cheaper joining route offered is the cheapest there is, ties to the lower place codes; checked against a slow search over every pair on the results file's boards.
  2. For every warned place in the results file's games, the damage shown has its two parts (its own people, and the places cut off), worked out as if that place alone were struck, and each way round is the cheapest route back to the largest part; checked the same way. The page says a way round costs the same next turn.
  3. Anything can be priced whatever the money in hand, with what is missing and how many turns of fixed money that is. One route or step can be pinned as the goal; it stays drawn and counted until built or unpinned.
  4. Nothing on the page ranks purchases or names a best one (S1).

## G5. Reading the board: the supply views and who takes the supply first

- **Type:** build alone. **Needs:** G3.
- **Covers:** S10's three views, S12's "where it comes from" and "who takes it first", and S12's link to a place's real figures on the map (added by Renzo, 2027-01-02, after G2's review: no ticket had it).
- **Done when:**
  1. Keys 1 to 4 switch between the main view and Food, Production and Science, each showing who has spare supply and who is short.
  2. Where a place is short of a supply, its details name the nearer places that take that supply first; checked against the engine's sharing order on the results file's boards.
  3. Struck, warned, out of use, planned and goal can each be told apart without colour. At the opening zoom too: there G2's dashed line looks solid on a route of one or two hexes, because the struck mark covers its end, and a shorter dash barely helps. How a route out of use is drawn is settled here (Renzo, 2027-01-02), and Renzo sees it before it is merged.
  4. A place's details have a link to its real figures on the map. The spec does not say which region a capital's link opens: ask. Until G6 saves games, leaving the page loses the game.

## G6. Saved games, links and the end

- **Type:** build alone. **Needs:** G3.
- **Covers:** Q25, section 7's game version, S14, Copy link.
- **Done when:**
  1. A game reloaded in the middle of any turn carries on, and ends on the same score as one played straight through.
  2. There is one saved game per seed; opening another seed's link leaves the first one saved.
  3. A link from an older game version opens the same seed under the current one and says the game has changed; an older saved game cannot be carried on and a new game is offered.
  4. After turn 20 the right column shows the score, par and the result by shown score (an equal score is not a win), and a chart of the 20 turns for the player and for par with the struck turns marked. Par's later turns are hidden until then. The map stays open. New game, same seed again and copy link work.

## G7. Words, access and the way in

- **Type:** build, with Renzo reading every sentence the player sees. **Needs:** G4, G5, G6.
- **Covers:** the rules panel and its five statements (S9), disruption wording (Q28), the regions left off and Jervis Bay, Q29, S16, ADR-0009.
- **Done when:**
  1. The rules panel opens by itself in a browser's first game and from the top bar after that, and says the five things in section 8.
  2. A whole turn (pick, plan, take out, pin a goal, End turn) is done in a test by keyboard alone, and the page passes the accessibility check the map already uses.
  3. Every level on the page reads "game yield", the page carries the "Game" tag, and no disruption has a type.
  4. The About page links to the game and mentions the saved games. The map's top bar does not link to it yet.
  5. Renzo has read the words and said yes.

## G8. Renzo plays without help

- **Type:** Renzo. **Needs:** G7.
- Seeds 23 and 50, with no Claude session pricing anything. This is what R3 and every screen decision in section 8 are waiting for: whether a win feels earned, whether the page's help is the right amount, and whether the map's top bar gets a link.

## Settled with the tickets

Renzo's answers, 2027-01-01. The first two are in GAME.md (section 10, R7).

1. **A bare `/play`, with no seed in the address:** the page picks a seed from 1 to 9,999 at random and writes it into the address at once. *Turned down:* always seed 1; a box to type a seed.
2. **The address and the first version mark:** `/play?seed=22&v=1`. The version goes up by one whenever the rules, the numbers or the figures the game reads change. *Turned down:* `/play#22.1`.
3. **Where tickets live:** this file. The repository is public, so GitHub issues would be public posts; they can be made from this file later if Renzo wants them.
4. **The simulation stays outside the repository** (GAME.md section 9). G1's results file is the tie between it and the repo's engine. When a figure the game reads changes, the simulation runs again and the file is made again.
