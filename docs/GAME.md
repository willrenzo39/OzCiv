# OzCiv: the playable game

**Status: confirmed by Renzo, 2026-12-27; Fable review to come.** Written from session 8.0's grill (Q1 to Q31, all answered by Renzo). Nothing is built until a Fable session has reviewed it, because [PLAN.md](PLAN.md) §2.2 asks for one and the grill ran on Opus.

PLAN.md is still the spec for the map. This file is the spec for the game. The words are in [GLOSSARY.md](GLOSSARY.md), under "Game". Numbers in brackets, such as (Q13), point to the answer a rule came from; section 11 lists them.

## 1. The game in one paragraph

You are a national planner with 20 turns. Each place in Australia supplies some Food, Production and Science and needs all three. You spend money on routes that let places share, and on raising what a place supplies. Your score is the share of Australians whose needs are met at the end. You win by beating par: the score a simple built-in planner gets from the same start.

## 2. Player and session

- The player is Renzo (Q1).
- A game is a strategy challenge of 20 to 30 minutes with an end (Q2). It is built so that it could later run longer or lean towards learning.
- The player is a national planner (Q6), not a ruler or a settler. [ADR-0009](decisions/0009-tone-guardrails.md) applies to every word in the game.
- Everything runs in the browser: no accounts, no server and no LLM at runtime (Q5).

## 3. The board

- **157 places** (Q9, Q22): 149 regions outside the capital cities, and the eight capital cities as one place each.
- **Left off, and the page says so** (Q22): Lord Howe Island, Christmas Island, the Cocos (Keeling) Islands and Norfolk Island, because they are inset regions and their hex distances are false; and Illawarra Catchment Reserve, which has 5 people and no Food, Production or Science yield. Together they hold 5,155 of 27,613,654 people.
- **A capital city as one place** (Q23): its game yields start as the average of its regions' yields, weighted by population. Routes are measured from one fixed hex in the city centre.
- Every other place is measured from its seat hex.

## 4. Real figures and game figures

- A place's real yields and population set its starting position (Q10). The game then changes its own copy, the **game yields**.
- Game yields are always labelled as the game's. The sourced figures on the map, in the panel and in Receipts never change.

## 5. The rules

1. **Supply and need** (Q8, Q13). Each place supplies a limited amount of Food, Production and Science, set by its game yields. Its need for each grows with its population. Supply sent to one place is not there for another.
2. **Routes** (Q3, Q14). A route joins two places and is paid for once. Its cost is the hex distance between them, and a sea crossing costs extra. Supply flows along any chain of routes.
3. **Sharing** (Q20). When supply runs short the game shares it out, nearest joined place first. The player steers this by choosing where routes go, not by setting priorities.
4. **Served** (Q19). A place is served to the level of its scarcest supply. With 60% of its Food and all of the rest, 60% of its people count.
5. **Money** (Q15). Each turn brings a fixed amount, plus income from every fully served place, based on its Gold yield. The fixed part is the larger share for most of the game.
6. **Investing** (Q16). Money raises one game yield at one place by 1, up to 10. Each step costs more than the last.
7. **A turn** (Q21). The player does anything they can afford, then presses End turn. Unspent money carries over.
8. **Disruptions** (Q17, Q28). The seed decides when and where they strike, and a place with a higher Hazard yield is struck more often. There is one turn's warning. A disruption cuts the place's supply and its routes for two turns.
9. **The end** (Q11). The game ends after turn 20. The score is the share of the board's people who are served.

Housing pressure is not used in the first version.

## 6. Par

A simple built-in planner plays the same seed under the same rules in the player's browser, and its final score is par (Q4, Q18). It sees a disruption only when the player would. The player is shown par and never the planner's moves, so there is no opponent on the board.

## 7. The seed

A seed sets the starting position and the disruptions (Q7, Q17). The same seed always gives the same game and the same par. It never changes a real figure.

## 8. The page

- The game is in this repository, on its own page such as `/play` (Q12). Its code stays out of the map's first load, and the map gets no game mechanics.
- Desktop first (Q24). On a phone the page says the game needs a bigger screen.
- The game saves itself in the browser, and the seed is in the address, so a link gives someone else the same game (Q25). The About page must then mention the saved game.
- A short rules panel explains the game. A list of places beside the map lets every action be done by keyboard and screen reader (Q29).
- **Disruption wording** (Q28). A disruption has no type: never a flood, a fire or a cyclone. The page says that it comes from the seed and is not a real event. PLAN §2.3's "Nothing invented" is the reason.

**Not in the first version** (Q26): sound, a tutorial, named projects, longer games, a learning mode and share cards.

## 9. The simulation comes first

No screen is built until a throwaway simulation passes these four checks over 100 seeds (Q26, Q31):

1. A stronger search beats par on most seeds, so par can be beaten.
2. Random play loses to par on nearly all of them.
3. No single tactic, such as "always serve Sydney first", beats par on most seeds.
4. Scores at turn 20 stay clear of 0% and 100%.

If a check fails, change the numbers first. If that does not fix it, the rule goes back to Renzo.

**What the board looks like**, measured 2026-12-27 from `public/data/`. Each capital city's yields are averaged as in section 3, but its distances are taken from its most populous region's seat hex, because the city-centre hexes are not chosen yet.

- The eight capital cities hold 67.9% of the board's people; Sydney and Melbourne hold 40.1%.
- 20 places, with 7.4% of the people, have a yield of 5 or more in all three supplies. Seven places have 6 or more in all three.
- 109 places have a Food yield of 7 or more, 75 a Production yield of 7 or more, and 15 a Science yield of 7 or more. Science is the scarce one.
- Joining all 157 places takes at least 717 hexes of routes. In that cheapest network the median route is 3 hexes and the longest is 36.
- Melbourne has a place with a yield of 7 or more within 2 hexes for each supply. This is why supply is used up (Q13): if reaching it were enough, the game would be over in a few turns.

## 10. Not settled

**For the simulation to set:** the fixed money per turn, income per served place, need per person, supply per yield level, the extra cost of a sea crossing, the cost of each investing step, and how often disruptions strike. Also the exact meaning of "most" and "nearly all" in the four checks.

**Gaps found while writing this up, for the Fable review to rule on or put to Renzo:**

1. What the start is. The seed sets it, but nobody has said whether that means a first place, some free routes or a sum of money.
2. Which yields can be raised. This file reads Q16 as Food, Production and Science only, not Gold or Hazard.
3. Whether a place meets its own needs before it shares.
4. Whether a disruption also stops supply passing through a place on its way elsewhere.
5. Whether a route may cross open sea between two mainland places at the ordinary price, and how a sea crossing is told apart. Eleven places are not on the mainland.
6. Which hex is the centre of each capital city.
7. How often Jervis Bay is struck: it is the one place on the board with no Hazard yield.
8. Whether supply renews. This file and the glossary read Q13 as an amount per turn that is shared out afresh each turn, not a stock that runs down.

**Later:** the game's look, in its own design session after the simulation passes.

## 11. The answers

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
| 11 | End | 20 turns |
| 12 | Home | This repository, on its own page |
| 13 | Supply | Used up; needs grow with population |
| 14 | Routes | A network, paid once, sea crossings cost extra |
| 15 | Money | Fixed amount plus income from fully served places |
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

The recommendations and the options turned down are in [ADR-0016](decisions/0016-playable-game.md).
