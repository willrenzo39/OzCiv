# OzCiv: the playable game

**Status: confirmed by Renzo, 2026-12-27; reviewed by Fable the same day, and the review's two questions answered by Renzo (section 10). Eight more fixes, from a second review on Opus, were approved by Renzo the same day (section 12).** Written from session 8.0's grill (Q1 to Q31, all answered by Renzo). [PLAN.md](PLAN.md) §2.2 asked for the Fable review because the grill ran on Opus. Both reviews argued from the rules and measured the board; neither ran a simulation. The simulation has run since and its checks pass (section 9), and Renzo kept par at 5 hexes on 2027-01-01 (section 10, R3). The game's look was settled with Renzo the same day (section 8), and so were the three rules the simulation had chosen by itself (section 10, R4 to R6).

PLAN.md is still the spec for the map. This file is the spec for the game. The words are in [GLOSSARY.md](GLOSSARY.md), under "Game". Numbers in brackets, such as (Q13), point to the answer a rule came from; section 13 lists them. "(review)" marks a rule the Fable review added or made exact; section 11 says why. "(second review)" marks one of the eight later fixes; section 12 says why.

## 1. The game in one paragraph

You are a national planner with 20 turns. Each place in Australia supplies some Food, Production and Science and needs all three. You spend money on routes that let places share, and on raising what a place supplies. Your score is the share of Australians whose needs are met, averaged over the 20 turns. You win by beating par: the score a simple built-in planner gets from the same start.

## 2. Player and session

- The player is Renzo (Q1).
- A game is a strategy challenge of 20 to 30 minutes with an end (Q2). It is built so that it could later run longer or lean towards learning.
- The player is a national planner (Q6), not a ruler or a settler. [ADR-0009](decisions/0009-tone-guardrails.md) applies to every word in the game.
- Everything runs in the browser: no accounts, no server and no LLM at runtime (Q5).

## 3. The board

- **157 places** (Q9, Q22): 149 regions outside the capital cities, and the eight capital cities as one place each.
- **Left off, and the page says so** (Q22): Lord Howe Island, Christmas Island, the Cocos (Keeling) Islands and Norfolk Island, because they are inset regions and their hex distances are false; and Illawarra Catchment Reserve, which has 5 people and no Food, Production or Science yield. Together they hold 5,155 of 27,613,654 people.
- **A capital city as one place** (Q23): each of its game yields starts as the average of its regions' yields, weighted by population and rounded to the nearest whole number (review). Its Gold and Hazard figures are made the same way.
- **Where a place is measured from.** A capital city is measured from the seat hex of its city-centre region (review):

  | Capital | City-centre region | Code |
  | --- | --- | --- |
  | Sydney | Sydney Inner City | 11703 |
  | Melbourne | Melbourne City | 20604 |
  | Brisbane | Brisbane Inner | 30501 |
  | Adelaide | Adelaide City | 40101 |
  | Perth | Perth City | 50302 |
  | Hobart | Hobart Inner | 60105 |
  | Darwin | Darwin City | 70101 |
  | Canberra | North Canberra | 80105 |

  Every other place is measured from its seat hex. No two places share a hex.
- **A place's code** is its region's code; a capital's is its city-centre region's. It settles ties (section 5).

## 4. Real figures and game figures

- A place's real yields and population set its starting game yields (Q10). The game then changes its own copy, the **game yields**.
- Game yields are always labelled as the game's. The sourced figures on the map, in the panel and in Receipts never change.
- Population does not change during a game (review).

## 5. The rules

1. **Supply and need** (Q8, Q13).
   - Each turn a place supplies an amount of Food, Production and Science set by its game yield alone: every yield level gives the same amount at every place, whatever its population (review). Supply is per turn. It is shared out afresh each turn and is not a stock that runs down (review).
   - A place's need for each supply is its population times that supply's need per person. The three needs per person differ (second review): each is one **scarcity figure**, the same for all three, times the board's starting total of that supply, divided by the board's population. At a scarcity figure of 1 the board supplies exactly what it needs of each; above 1 it is short of all three in the same proportion.
   - Supply sent to one place is not there for another.
2. **Routes** (Q3, Q14).
   - A route joins any two places. It is paid for once, there is at most one between two places, and it cannot be removed (review). A new route can lower the number of people served, by drawing supply away from a place that was using it, so the page shows the effect before the player pays (section 8).
   - Its cost is the hex distance between the two places. Money is counted in hexes of route.
   - A **sea crossing** is a route whose two ends are on different landmasses, read from the `landmass` field of each end's measuring hex (review). It costs a fixed extra amount. There is one exception: Fleurieu - Kangaroo Island counts as mainland (second review), because the Fleurieu Peninsula is part of it, although the grid draws the whole place on the island's landmass. So a sea crossing is always a route between the mainland and one of ten places: Hobart and nine other Tasmanian places. A route between two mainland places pays the ordinary price even where a straight line between them passes over water.
   - Places joined by routes, directly or through other places, form a **network**. Supply flows anywhere in a network. A place with no routes is a network of one.
3. **Sharing** (Q20). Worked out at End turn, for each supply on its own (review):
   - A place meets its own need first.
   - A place with supply left over has a surplus; a place still in need has a shortfall. In each network, every pair of a surplus place and a shortfall place has a distance: the shortest way between them along routes, in hexes.
   - Pairs are taken shortest first. Each moves as much as the surplus has left and the shortfall still needs.
   - Ties go to the shortfall place with more people, then to the lower place code, then to the surplus place with the lower code.
   - The player steers this by choosing where routes go, not by setting priorities.
4. **Served** (Q19). A place is served to the level of its scarcest supply. With 60% of its Food and all of the rest, 60% of its people count. It is fully served at 100%.
5. **Money** (Q15). Each turn brings a fixed amount, plus income from every **newly served** place: one that was fully served at the last End turn and was not fully served in the starting position (second review). It pays an amount per level of its real Gold yield (review). The fixed part is the larger share for most of the game. Before turn 1 the starting position is worked out once, starting routes included, to find which places can ever pay. Turn 1 has no income. Money is counted in whole twentieths, so that no amount is ever a hair short of a price (R8).
6. **Investing** (Q16). Money raises one game yield at one place by 1, up to 10. Only Food, Production and Science can be raised; Gold and Hazard cannot (review). The cost of a step depends on the level it starts from, and each step costs more than the last. Each place and each supply is counted separately (review).
7. **A turn** (Q21), in this order (review):
   1. Disruptions warned last turn strike. Disruptions that have run two turns end. New warnings are shown.
   2. Money arrives.
   3. The player does anything they can afford. A route to a disrupted place can be bought; it carries nothing until the disruption ends.
   4. End turn: sharing is worked out and each place's served level is recorded. Unspent money carries over.
8. **Disruptions** (Q17, Q28).
   - The seed fixes the whole list of disruptions before the game starts. Nothing the player does changes it (review).
   - Each turn from 1 to 19 the seed draws places to warn. A place's chance is in proportion to its Hazard yield. A warned place is struck at the start of the next turn.
   - Jervis Bay has no Hazard yield and is never struck; the page says so (review). A place under warning or disruption is not drawn again.
   - A struck place supplies nothing and its routes carry nothing for two turns. Supply cannot pass through it, so a network may split (review). Its own people are not served for those two turns, and nothing the player does can prevent that; the warning is for protecting the places that depend on it. A struck capital city is therefore a loss the player has to take: Sydney holds 20.4% of the board's people, so two turns cost up to 2 points of the 20-turn average. Par takes the same hit, and the rules panel says so (second review).
9. **The end and the score** (Q11, R1). The game ends after turn 20. Each End turn records the share of the board's people who are served. The score is the average of the 20 recorded shares, so every turn counts the same.

**The numbers.** Set by the simulation (section 9).

| Number | Value |
| --- | --- |
| Scarcity figure | 1 |
| Fixed money each turn | 12 |
| Starting money | 30; turn 1's 12 comes on top |
| Income per Gold level of a newly served place | 0.05 |
| Extra cost of a sea crossing | 25 |
| An investing step | The level it starts from, plus 1: 2 from level 1, up to 10 from level 9 |
| Places warned each turn | 3 |
| Starting routes (section 7) | Up to 20 hexes long, each built with a chance of 0.75 |

Housing pressure is not used in the first version.

## 6. Par

A simple built-in planner plays the same seed under the same rules in the player's browser, and its score, the average of its 20 turns, is par (Q4, Q18, R1). The player is shown par and never the planner's moves, so there is no opponent on the board.

**The planner** (review). In its turn it looks at a **shortlist**: every investing step it can afford, and every route it can afford that is no longer than 5 hexes (R3). There are 435 such pairs of places, of 12,246. For each it works out how many more people would be served at this End turn, disruptions already struck or warned included, and divides by the cost. It buys the best one and repeats until nothing affordable serves anyone more; then it ends its turn and keeps the rest of its money. A gain of less than one person counts as none (R6). Ties go to the cheaper action; then to the lower place code, which for a route is the code of its lower end; then to the route whose other end has the lower code; then to an investing step before a route; then to Food before Production before Science (R4). It never looks more than one action or one turn ahead. **The main thing the player can see and par cannot is a route longer than 5 hexes** (R3). Par also misses a chain of two routes whose first leg serves nobody, a second way round a place that is often struck, and saving money for a later turn.

**Time limit** (second review). Par is ready within 10 seconds on Renzo's desktop, and is worked out without freezing the page. In the simulation it took under 1 second a game in Node on that computer; the browser is not tested. If the planner cannot meet the limit, that goes back to Renzo. Its shortlist is not shortened to save time, because at 4 hexes check 3 fails.

**When par is shown** (second review). From turn 1. The player's average so far stands beside par's average after the same number of turns, and par's final score is shown with them (S8). Averages usually climb, so the final score alone makes most games look lost until late: on 58 of section 9's 100 seeds par itself reached its own final score, unrounded, only on turn 20. Par's later turns stay hidden until the game ends, because a dip there would give away a disruption. Until par is ready the page says that it is being worked out; the player can start without it.

**Beating par** (review). Scores are shown to one decimal place. The player wins with a shown score above par's. An equal score matches par and is not a win.

## 7. The seed

A seed sets the starting position and the disruptions (Q7, Q17). The same seed and **game version** always give the same game and the same par. It never changes a real figure.

**The game version** (second review). A short mark that changes whenever the rules, the numbers or the figures the game reads change, such as at the 2027 Census refresh. The address and the saved game both carry it. A link from an older version opens the same seed under the current version and says that the game has changed since. A saved game from an older version cannot be carried on; the page says so and offers a new game.

**The starting position** (R2). There is no home place. Each place starts with its real figures (section 4), and some routes are already built, free. They are drawn by the seed from the cheapest network that joins all 157 places: each of its routes up to a set length starts built with a set chance. The starting money is the same in every game.

**The cheapest network, exactly** (R5). A route's price in it includes the sea charge. Of two routes at the same price it takes the one whose lower end has the lower place code, then the one whose other end has the lower code. It has 156 routes and 722 hexes. A route's length for the 20-hex limit is its hexes without the sea charge, so the network's one sea crossing (Gippsland - South West to West Coast, 11 hexes) can start built, and does in about three games of four. The seed draws once for each of the 156 routes, in the order the network took them, cheapest first, the six routes over 20 hexes included. That order and the generator are the simulation's, and the built game is tested against the simulation seed for seed. The built-in planner starts from the same routes and the same money.

## 8. The page

Settled with Renzo in the design session of 2027-01-01. S1 to S17 point to the answers in section 13, which lists what was turned down. The rough sketch is outside the repository, in `spikes/ozciv-game-look/`.

**Where it lives**

- The game is in this repository, on its own page such as `/play` (Q12). Its code stays out of the map's first load, and the map gets no game mechanics.
- At first the About page is the only way in from the map (S16), because how the game plays without help is not proven. A link in the map's top bar can come later.
- Desktop first (Q24). The layout needs a window at least 1,280 pixels wide; below that, phones included, the page says the game needs a bigger screen.
- The game saves itself in the browser, one saved game per seed, and the seed and the game version are in the address, so a link gives someone else the same game (Q25; section 7). The address is `/play?seed=22&v=1`, and the version starts at 1. A bare `/play` picks a seed from 1 to 9,999 at random and writes it into the address at once (R7). Opening another seed's link leaves the first game saved. The About page must then mention the saved games.

**How much it helps** (S1). The page prices whatever the player points at and never advises. It does not rank purchases, sort them by value or name a best one. Finding the move is the player's part, and it is what makes a win earned.

**Layout: look on the left, decide on the right** (S11)

- **Top bar:** the name with a "Game" tag, the turn, the money, the player's average and par (section 6), the seed, the rules and Copy link.
- **Left column:** the list of all places, with search. Picking a place, here or on the map, turns the column into that place's details.
- **Middle:** the map.
- **Right column:** the turn's report, the plan, its effect, who loses, who gains, and End turn. Nothing the player decides with is ever covered.

**The plan** (S2)

- Everything picked in a turn goes into the **plan**: drawn on the map as not yet built, and listed with its cost and the total. Anything can be taken out again. End turn builds and pays for the whole plan, and from then on a route cannot be removed (section 5).
- This changes no rule. Nothing new is revealed in the middle of a turn, so paying at End turn gives the same result. It lets a pair be judged as a pair: on turn 7 of Renzo's seed 22 game one detour alone lowered the share and the two together raised it by 6.8 points.
- The plan cannot cost more than the money in hand.

**The effect before paying** (second review; S3)

- The page shows the share served at **this End turn** and at **the next one if nothing more is bought**, each before and after the plan. Both are worked out by the rules and are exact, because a place is always warned a turn before it is struck. Par weighs this End turn only.
- The next turn is there because a way round or a first leg reads +0.0 on the turn it is bought. Nothing further out is shown: new warnings make it a guess.

**Who loses** (S5). Joining networks moves need as well as supply, so a good purchase can take from a city. Every place the plan changes gets an up or down mark on the map. Beside it are two lists, losses first, with before and after ("Sydney 89% to 69%"), the biggest change in people at the top. There is a pair of lists for this End turn and a pair for the next one if nothing more is bought, each under its own heading (Renzo, 2027-01-02: "Show both"); turn 20 has only the first. A place gets the down mark if it loses at either End turn, and otherwise the up mark if it gains at either. If anyone loses, that list is always open. A place counts as changed when the number of its people served moves by one or more (R6).

**Joining two places** (S4). With one place picked, pointing at another shows the direct route and its price. If the two are in different networks and a cheaper route would join those networks, that one is drawn too, with its price and the two places it joins; ties go to the lower place codes. Each shows its own effect, and the player picks. On the opening boards of 21 seeds, going through a neighbour was cheaper in 63% of the joins checked from the five largest capitals, by 6 at the median.

**Saving** (S6). Anything can be priced, whatever the money in hand. What costs too much shows what is missing and how many turns of fixed money that is ("14 short: 2 turns"). One route or investing step can be pinned as the **goal**: it stays drawn on the map and the money line counts towards it, until it is built or unpinned.

**Warnings** (S7)

- Picking a warned place shows what its strike would cost next turn, in two parts: its own people, whom nothing can save, and the places cut off behind it. For each part cut off, the cheapest route that joins it back to the largest part is drawn with its price, ready to add to the plan. This is the **way round**.
- It is worked out as if that place alone were struck. The next-turn figure counts every strike together.
- The page says that a way round can also be built next turn, at the same price.
- The reason: ways round are upkeep. In par's games on 21 seeds, doing nothing would have cost a point or more on 64% of turns. The rules are settled, so the page makes the chore quick and leaves the choice, which is whether it is worth the money.

**Place details** (S12). The level served, and the supply that holds it back ("Sydney is 47% served. Food holds it back."). For each supply: how much of the need is met, the game yield, the cost of raising it, and where it comes from. Where it is short, the nearer places that take the supply first are named. This is how the player sees Food going to one city and Science to another, and steers it (section 11). A link leads to the place's real figures on the map.

**The map's colours** (S10, S17)

- **The main view colours only what needs the player.** Fully served places are pale and quiet. Places that are short are shaded by how short they are. The eight capitals always carry their served level. Shading every place by its served level was tried in the sketch and dropped: on 21 seeds only 12 of the 157 places were short on turn 1 at the median, and 5 or 6 by turns 5 and 10, so the map was one colour.
- **Three more views, Food, Production and Science,** show who has spare supply and who is short. Keys 1 to 4 switch between the four.
- Struck and warned places, routes out of use, the plan and the goal each differ by shape or line as well as by colour.

**End turn** (S13). No pop-up and nothing to dismiss. Planned routes turn solid, new strikes and warnings are marked once, and the right column opens with a short report: last turn's share and the change (R9), the money that came in, who is struck and who is warned.

**The end** (S14). After turn 20 the right column becomes the result: the player's score, par, and whether the player won. Under it a chart shows the share served on each of the 20 turns for the player and for par, with the turns on which places were struck marked. The finished map stays open. The buttons are new game, same seed again and copy link. Par's moves stay hidden.

**The look** (S15). The game uses the map's design ([DESIGN.md](DESIGN.md), "Screenprint"): the same inks, type, panels and hexes, so the drawing code is reused. What keeps game figures apart from real ones is the "Game" tag, the words "game yield" on every level, and a colour scale for served that no map layer uses. Each capital is drawn as one place, under the name in section 3's table (Canberra, not Australian Capital Territory).

**Words and access**

- A list of places beside the map lets every action be done by keyboard and screen reader (Q29).
- **Disruption wording** (Q28). A disruption has no type: never a flood, a fire or a cyclone. The page says that it comes from the seed and is not a real event. PLAN §2.3's "Nothing invented" is the reason.
- **The rules panel** opens by itself in a browser's first game, and from the top bar after that. It explains the game briefly and says five things plainly (review, second review, S9): that a new route can lower the share served; that a struck place's own people go unserved whatever the player does; that a yield level supplies the same amount in a small place as in a large one, which is the game's rule and not a real figure; which regions are left off the board; and how par plays: it buys the best single action, never looks ahead and never builds a route longer than 5 hexes.

**Not in the first version** (Q26): sound, a tutorial, named projects, longer games, a learning mode and share cards.

## 9. The simulation comes first

No screen is built until a throwaway simulation, kept outside the repository, passes the checks below over 100 seeds (Q26, Q31). Checks 1 to 4 are Renzo's (Q31), made exact by the review. Checks 5 to 8 were added by the review, because the first four would pass some bad games (section 11).

**Words used in the checks.** A score beats another when it is at least 1 percentage point higher. The **stronger search** is par's planner with two changes. It weighs pairs of actions as well as single ones, taking both from 60 candidates: the 30 best single actions by the planner's own measure, and the 30 shortest routes of any length that join two networks (second review; raised from 30 by the simulation). And it may hold money back for a turn: only what a better buy would be short of next turn, when that buy is worth more over the turns left. **Random play** spends each turn on affordable actions picked at random until it can afford none.

1. The stronger search beats par on at least 80 of the 100 seeds. Its median lead over par is no more than 15 points, or par is too weak to be a challenge.
2. Random play scores below par on at least 95 of the 100.
3. None of these tactics beats par on more than 25 of the 100:
   - biggest first: always the cheapest action that serves more people in the largest place that is not fully served;
   - shortest first: always the shortest route that joins two networks;
   - routes only: par's planner with investing forbidden;
   - investing only: par's planner with routes forbidden;
   - hoard: spend nothing until turn 11, then play as par's planner.
4. On every seed, par's score and the stronger search's score are both between 20% and 90%.
5. Doing nothing all game scores at least 10 points below par on every seed.
6. In the stronger search's games, routes take at least 20% of the money spent and investing at least 20%, at the median seed.
7. The stronger search's game has between 30 and 150 actions at the median seed, so a game fits Q2's 20 to 30 minutes.
8. Par's score with disruptions switched off differs from its score with them on by at least 2 points at the median seed, or disruptions are decoration.

If a check fails, change the numbers first. If that does not fix it, the rule goes back to Renzo.

**The result, 2026-12-27, and again 2027-01-02 with money in whole twentieths (R8).** All eight checks pass on 100 seeds that were not used for tuning, with the numbers in section 5. Check 1 has the least room: the stronger search beats par on 84 seeds, and the limit is 80. The second run gave the same figures: par's purchases changed on 17 of the 100 seeds, and its score by at most 0.06 of a point. Run the simulation again if a rule, a number or a figure the game reads changes. Of the shortlist lengths tried with these numbers (4, 5, 6, 8 and 15 hexes), only 5 passes both check 1 and check 3.

**What the board looks like**, measured 2026-12-27 from `public/data/`, with each capital city's yields rounded and its distances taken from its city-centre hex (section 3).

- The eight capital cities hold 67.9% of the board's people; Sydney and Melbourne hold 40.1%.
- 21 places, with 12.8% of the people, have a yield of 5 or more in all three supplies. Eight places have 6 or more in all three.
- 109 places have a Food yield of 7 or more, 75 a Production yield of 7 or more, and 15 a Science yield of 7 or more. Science is the scarce one.
- Added over all places, the yield levels come to 1,153 of Food, 990 of Production and 576 of Science. The capitals supply 32, 37 and 55 of those and hold 67.9% of the need.
- Joining all 157 places takes at least 722 hexes of routes. In that cheapest network the median route is 3 hexes and the longest is 35.
- Melbourne has a place with a yield of 7 or more within 3 hexes for each supply. This is why supply is used up (Q13): if reaching it were enough, the game would be over in a few turns.
- **The start.** If each supply's need is set so that the whole board's supply just equals the whole board's need, then before any move 117 of the 157 places are fully served, they hold 20.5% of the people, and the score is 31.2%. Sydney alone needs a fifth of everything: about 235 levels of Food, where the 42 places within 20 hexes of it, Sydney included, supply 289 between them and hold 32% of the board's people. The game is about feeding the eight capitals.

## 10. Renzo's answers after the review, and what is not settled

**Answered by Renzo after the review, 2026-12-27.**

- **R1. When the score is measured: the average of the 20 turns.** This changes Q11's "par is a score at turn 20". Under a last-turn score almost nothing rewarded serving people sooner: the fixed money is the larger share (Q15), most of the income arrives whatever the player does because 117 of 157 places are fully served before the first move, a disruption that ended before turn 19 never touched the score, and saving everything for turn 20 cost only some income. *Turned down:* turn 20 only, with the hoard tactic in check 3 as the only guard.
- **R2. What the start is: some routes already built** (gap 1). *Turned down:* the seed sets disruptions only, so every game opens on the same empty board and the best opening can be learnt once; and a home place that routes must grow out from, a narrower game than a national planner's.
- **R3. What par can see: routes up to 5 hexes** (2027-01-01). Par passes the checks at 5 hexes only because it cannot see longer routes: the same planner, allowed 15, beats it on 96 of 100 seeds, by 4.2 points at the median. Renzo finished a game on seed 22 (74.9 against par's 72.0), said that the result felt earned, and kept par as it is, as recommended: the reason to change it was a win that feels automatic. That was one seed, and a Claude session priced every choice, so look at this again once Renzo has played a few games without help. *Turned down:* a par that sees 15 hexes, because clear wins over it are rare (10% of 20 tuning seeds) and winning would need a new meaning; and a new rule that rewards planning ahead, which needs a design session and another simulation.

**Answered by Renzo before the build, 2027-01-01.** Three rules the simulation had to choose (its report, readings 5, 7 and 11). Each was measured on the 100 reporting seeds before Renzo answered, and the counts in R3, R4 and R6 were measured again on 2027-01-02, after R8 changed the money. None moved by more than one seed, or one in 400.

- **R4. Par's ties: the simulation's order, written in full** (section 6). The tie first asked about, an investing step against a route, did not happen once in par's 10,954 purchases. Another did, 401 times: two routes equal on ratio, cost and lower place code. Giving that tie to the higher other end instead moves par's shown score on 33 of the 100 seeds, by up to 1.1 points, so the order is part of the rule. *Turned down:* the other end with more people, as sharing's tie does; it changes par, so the simulation would have to run again, and check 1 has 4 seeds of room.
- **R5. The cheapest network: the simulation's reading** (section 7). Counting the sea charge changes nothing on this board: the same 156 routes. The ties do: with ties to the higher codes, 43 of the 156 routes differ. *Turned down:* a sea crossing that never starts built, so that reaching Tasmania (10 places, 2.1% of the people) always costs the player 36; it changes about three starts in four (733 of seeds 1 to 1,000).
- **R6. Rounding: one person.** Sharing leaves rounding error: 36,144 gains of at most 0.0000000075 of a person. A par that counts them buys actions that serve nobody, and its shown score moves on 22 of the 100 seeds. The smallest gain par bought was 145.5 people, so any line between the two gives the same par; on 160 seeds (22, 1 to 9, 101 to 150 and 5001 to 5100; the first run had more of the low ones), one person and the simulation's thousandth of a person give the same score every time. One person is what "serves anyone more" says, and the page uses the same line for the places a plan changes (section 8). The engine's other allowances stay the simulation's: a place is fully served within a billionth of its need, and two ratios within a billionth of each other are a tie. *Turned down:* a thousandth of a person, with the page's line set separately.
- **R7. The address: `/play?seed=22&v=1`, and a bare `/play` picks a random seed from 1 to 9,999** (section 8). Answered with the tickets ([GAME-TICKETS.md](GAME-TICKETS.md)). *Turned down:* the seed and version after a hash; a bare `/play` that always opens seed 1, or that asks for a seed.

**Answered by Renzo after G1's review, 2027-01-02.**

- **R8. Money is counted in whole twentieths** (section 5). Income is a count of Gold levels times 0.05, and adding such amounts as decimals leaves rounding error. The simulation and G1's engine both did that, so par could hold 2.9999999999999964 where the rules say 3, and skip a step it could exactly afford (seed 8, turn 18). `Game.buy` allowed a billionth, so the player could buy what par could not, and section 6 says "the same rules". Fable counted it on seeds 101 to 300: 47 seeds have such a skip, par's purchases differ on 29, and its shown score moves by 0.1 on 6. Both engines changed on 2027-01-02, before ticket G3, and the simulation ran again: section 9 and the counts in R3, R4 and R6 are from the new money, and R5 does not depend on it. Par for seed 22 is still 72.0. *Turned down:* keeping the rounding as one more of the simulation's allowances in R6.

**Answered by Renzo after G2's review, 2027-01-02.**

- **R9. The report's change is the difference of the two shares as they are shown** (section 8, End turn). Rounded from the exact shares it did not match them on 66 of 200 turns (seeds 22 and 1 to 9): 44.7% and then 44.8% read "no change". Section 6 decides the win by the shown scores in the same way.

**Set by the simulation:** the numbers in section 5, the shortlist's 5 hexes (section 6) and the stronger search's 60 candidates (section 9). Supply per yield level is no longer a number to set: need is worked out from the board's total supply, so the amount cancels out.

**The game's look:** settled with Renzo in its own design session, 2027-01-01 (section 8; S1 to S17 in section 13). It changes no rule and no number.

## 11. The Fable review, 2026-12-27

**The eight gaps of the first draft, and the ruling on each.**

| Gap | Ruling | Why |
| --- | --- | --- |
| 1. What the start is | Put to Renzo (R2): some routes already built, no home place | It decides whether games differ at the opening |
| 2. Which yields can be raised | Food, Production and Science only | Raising Gold would buy income and lowering Hazard would buy safety; neither is joining places (Q3) |
| 3. Own needs first | Yes | The nearest place to a supply is the place itself (Q20). Otherwise joining a served town to a city would unserve the town and cut its income |
| 4. Passing through a disrupted place | Stopped | Q17 cuts the place's routes. It makes the shape of a network matter: a second way round is worth paying for |
| 5. Sea crossings | Two ends on different landmasses, from the data's `landmass` field (one exception since: section 12). Mainland to mainland is the ordinary price | Exact and needs no drawing of lines over water |
| 6. Centre hex of each capital | The seat hex of the city-centre region, table in section 3 | The regions are named for the centres; North Canberra holds Civic |
| 7. Jervis Bay | Never struck | It has no Hazard yield, and giving it one would invent a figure (PLAN §2.3). It has 305 people |
| 8. Whether supply renews | Yes, each turn | A stock that ran down would make the last turn's score depend on what was left, not on what was built |

**What else a builder would have had to guess,** now ruled in sections 3 to 6: that supply does not depend on population; the order of sharing and its ties; the order of a turn; that the disruption list is fixed by the seed alone; that investing cost is counted per place and per supply; rounding a capital's yields; what the built-in planner does; and what counts as beating par.

**Supply does not depend on population: the reason.** The first draft said supply is "set by its game yields", and the review keeps that. The other reading, supply as yield times population, would make one investing step in Sydney worth more than dozens of routes, so "always invest in Sydney" would win and routes would not be the point (Q3). The cost is that a town of 300 people supplies as much as a city at the same level. The rules panel says so.

**What the review could not settle without the simulation.**

- Where to invest may be a dull choice. A step adds the same supply anywhere, so the cheapest step in the right network is always best. Check 6 shows whether investing is used at all; if it is used but never chosen with thought, that goes back to Renzo. Answered since, by one game: check 6 passes, and after seed 22 Renzo said that choosing where to invest was interesting. That game had 11 investing steps, each priced by a Claude session.
- Whether income is nearly a second fixed amount. Answered since: section 12, fix 2.
- Sharing by nearest first, one supply at a time, can send Food to one city and Science to another so that neither is served. Answered since: the place details name the supply that holds a place back and who takes it first (section 8, S12).

**Would Renzo's four checks catch a bad game?** Not alone. They pass a game where par is so weak that any thought wins, where doing nothing nearly matches par, where one of the two kinds of action is never worth buying, where a game takes five minutes or two hours, or where disruptions change nothing. Checks 5 to 8 and the lead limit in check 1 cover those. Hoarding is a named tactic in check 3; with the score averaged over the turns (R1) it should lose, and the check shows whether it does.

## 12. The second review, 2026-12-27

Run on Opus after Fable's, by the session that wrote the first draft, so it was not a fresh reader. Renzo approved all eight fixes. It measured the board and played no games.

| Fix | What was wrong | Now |
| --- | --- | --- |
| 1. Needs per person | They were to start equal. Science totals 576 levels against 1,153 of Food, so with every place joined all the shortage left was in Science, and Food and Production stopped mattering | Each need follows its supply's total, through one scarcity figure (section 5, rule 1) |
| 2. Income | The places fully served before the first move hold 398 of the board's 587 Gold levels, so income could grow by at most 47%, whatever the amount per level | Only newly served places pay. **This changes Q15** (rule 5) |
| 3. The planners' speed | Par's planner weighed about 12,700 actions before each purchase, and the stronger search every pair of them. An unoptimised test took 0.6 ms an action: about 8 seconds a purchase for the first, many hours for the second | Fixed shortlists and a time limit for par (sections 6 and 9) |
| 4. Harmful routes | A route can lower the share served and cannot be removed. Adding the cheapest network's routes shortest first, 3 of 156 did, the worst by 0.74 points. The planner saw this and the player did not | The page shows the effect before the player pays (section 8) |
| 5. Seeds over time | New figures would change the game and par behind an old link | A game version in the address and the saved game (section 7) |
| 6. When par is shown | Not said | From turn 1, beside the running average (section 6) |
| 7. A struck capital | The player cannot prevent the loss, though the warning suggests otherwise | Accepted, and said in the rules panel (rule 8) |
| 8. Fleurieu - Kangaroo Island | Its 60,395 people always paid for a sea crossing, though the Fleurieu Peninsula is mainland | Counts as mainland (rule 2) |

The figures in fixes 2 and 4 assume a scarcity figure of 1 and leave out the starting routes, so the simulation measured both again, with the starting routes and the numbers in section 5. Fix 4: on 20 seeds, 7 of 857 routes lowered the share served, the worst by 4.3 points. Fix 2: at the median seed the places that can ever pay hold 66 Gold levels, and no turn's income passed 3.75, against the fixed 12.

## 13. The answers

| Q | Subject | Answer |
| --- | --- | --- |
| 1 | Player | Renzo |
| 2 | Session | 20 to 30 minutes, with an end |
| 3 | Loop | Connect: invest in places or join them, with hex distance as the cost |
| 4 | Winning | Beat par; no computer opponent |
| 5 | Static | Yes; no accounts, no LLM at runtime |
| 6 | Role | A national planner |
| 7 | What changes between games | A seed |
| 8 | Score | People served |
| 9 | Board | Regions outside the capitals, plus each capital as one place (162, cut to 157 by Q22) |
| 10 | Real figures | Set the start; the game changes its own copy |
| 11 | End | 20 turns. "Par is a score at turn 20" was changed by R1 |
| 12 | Home | This repository, on its own page |
| 13 | Supply | Used up; needs grow with population |
| 14 | Routes | A network, paid once, sea crossings cost extra |
| 15 | Money | Fixed amount plus income from fully served places. Changed by section 12, fix 2: only from newly served places |
| 16 | Investing | One yield at one place by 1, up to 10, at a rising cost |
| 17 | Seed | The start and the disruptions, with one turn's warning |
| 18 | Par | A simple planner plays the same seed in the browser |
| 19 | Partly served | Yes, by the scarcest supply |
| 20 | Short supply | Nearest joined place first |
| 21 | A turn | Anything affordable, then End turn |
| 22 | Left off the board | Four inset regions and Illawarra Catchment Reserve |
| 23 | A capital's yields | Averaged by population |
| 24 | Devices | Desktop first |
| 25 | Saving | In the browser, with the seed in the address |
| 26 | First version | Short list left out; simulate before building |
| 27 | Words | The game gets its own: place, route, supply, need, served, game yield |
| 28 | Disasters | A "disruption" with no type |
| 29 | Access | A rules panel and a keyboard list of places |
| 30 | Where it is written | This file, ADR-0016, the glossary and a pointer from PLAN §2.2; then a Fable review |
| 31 | Simulation | Four checks over 100 seeds |
| R1 | When the score is measured | The average of the 20 turns |
| R2 | The start | Some routes already built; no home place |
| R3 | What par can see | Routes up to 5 hexes |
| R4 | Par's ties | The simulation's order, in full |
| R5 | The cheapest network | Sea charge counted; ties to the lower codes; the crossing can start built |
| R6 | Rounding | A gain under one person is none; the same line for a changed place |
| R7 | The address | `/play?seed=22&v=1`; a bare `/play` picks a random seed |
| R8 | Money | Counted in whole twentieths, in both engines |
| R9 | The report's change | The difference of the two shares as shown |

**The design session, 2027-01-01.** The reasons are in section 8; S8's is in section 6.

| S | Subject | Answer | Turned down |
| --- | --- | --- | --- |
| 1 | Help | Prices, no advice | A shortlist of the best purchases; the cost and effect only |
| 2 | Paying | A plan, built and paid for at End turn | Each purchase final at once, with or without a way to try several |
| 3 | Effect | This End turn and the next | This one only; a forecast as well |
| 4 | Through a neighbour | The direct route and the cheapest join, both priced | Every network shaded by price; networks outlined only |
| 5 | Who loses | Marks on the map and two lists | Lists only; a fixed strip of the eight capitals |
| 6 | Saving | Price everything; pin one goal | No goal; a standing list of big links |
| 7 | Warned places | The damage and the way round | The damage only; a mark only |
| 8 | Par on screen | Par at the same turn, and final | Final only; hidden until the end |
| 9 | Par's blind spot | Told in the rules panel | Told on the end screen only; not told |
| 10 | Map colours | Served, with three supply views; main view changed by S17 | Terrain with badges; served only |
| 11 | Layout | Look left, decide right | One panel on the right; the plan along the bottom |
| 12 | Place details | What holds it back, and who takes the supply first | Bars and suppliers; bars only |
| 13 | End turn | A short report, no pop-up | A report to dismiss; moving flows |
| 14 | The end | Result, chart, and the map stays | Result only; par's routes shown |
| 15 | Look | The map's style, tagged as the game | A different sea colour; its own look |
| 16 | Way in | The About page only, at first | The map's top bar; no link |
| 17 | Main view | Colour only what needs the player | Every place shaded by served; shaded by spare supply |

The recommendations and the options turned down are in [ADR-0016](decisions/0016-playable-game.md).
