---
status: accepted
date: 2026-12-27
decided-in: session 8.0 (Opus). Renzo answered Q1 to Q31 and confirmed GAME.md on 2026-12-27. Reviewed by Fable the same day; Renzo answered the review's two questions (GAME.md section 10) and approved eight fixes from a second review on Opus (GAME.md section 12)
---

# The game is about joining places, on its own page, with its own figures

PLAN §2.2 records the intent to grow OzCiv into a playable game. [GAME.md](../GAME.md) is the design. This record keeps the choices that would be costly to undo, and why.

- **The score is people served.** Places share Food, Production and Science along routes, and the score is the share of Australians whose needs are met. It makes joining places the point of the game.
- **The score is averaged over the 20 turns** (Renzo, after the Fable review). A score read at turn 20 only gave almost no reason to serve people sooner: most income arrives whatever the player does, early disruptions never touched the score, and saving for the last turn cost little.
- **The seed lays down some routes already built** (Renzo, after the Fable review). There is no home place, and each game opens on a different half-joined country.
- **Supply is used up.** The eight capital cities hold 67.9% of the board's people, and Melbourne has a strong supplier of each kind within 3 hexes. If reaching a supply were enough, the game would be over in a few turns.
- **Supply does not depend on population** (Fable review). Every yield level supplies the same amount at every place. If supply were yield times population, one investing step in Sydney would be worth more than dozens of routes, and joining places would not be the point. The cost is that a town supplies as much as a city at the same level; the rules panel says so.
- **The game changes its own copy of the figures.** The sourced figures never change, and the game's are labelled as the game's.
- **A disruption has no type.** It comes from the seed, so naming it a flood or a fire would put an invented event on a real town, against PLAN §2.3.
- **The game has its own page in this repository.** It reuses the map and the site files, and the map keeps no game mechanics.
- **A simulation comes before any screen.** None of the game's numbers exist yet, and a simulation can show whether good play beats par.

## Considered options

- **Score by national output, or by how much survives disasters.** Rejected: the first rewards ignoring routes; the second works better as the pressure than as the goal.
- **All 340 regions as places.** Rejected: 186 are inside capital cities, so over half the choices would be between neighbouring suburbs.
- **The seed shuffles the real figures.** Rejected: it would show false figures against real places.
- **One fixed par for every game.** Rejected: seeds differ in difficulty. A planner that plays the same seed is fair to each one.
- **A separate repository.** Rejected: it would copy the data and the map.
- **A score at turn 20 only; a start that is the same every game; a home place to grow from.** Rejected: GAME.md section 10 says why.
- **Supply as yield times population.** Rejected by the Fable review: see above.
- **A stock of supply that runs down.** Rejected by the Fable review: the last turn's score would depend on what was left, not on what was built. Supply is an amount per turn.
- **The same words as the map ("link", "yield").** Rejected: both already mean something else on this site.

## Consequences

- PLAN.md stays the spec for the map; GAME.md is the spec for the game.
- The map's size limits still hold, so the game's code must stay out of its first load.
- The About page must mention the saved game once there is one.
- The Fable review ruled on seven of the first draft's eight gaps and on what else a builder would have had to guess (GAME.md section 11). It made the four simulation checks exact and added four.
- The second review's fix 2 changes Q15: only places that were not fully served at the start pay income, because the places served from the start already hold 398 of 587 Gold levels.
- A game link carries a version as well as a seed. A change to the rules, the numbers or the figures the game reads needs a new version.
- Nothing in the design waits on Renzo. The numbers are for the simulation to set.
