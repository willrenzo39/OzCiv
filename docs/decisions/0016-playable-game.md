---
status: accepted
date: 2026-12-27
decided-in: session 8.0 (Opus). Renzo answered Q1 to Q31 and confirmed GAME.md on 2026-12-27. A Fable review is still to come
---

# The game is about joining places, on its own page, with its own figures

PLAN §2.2 records the intent to grow OzCiv into a playable game. [GAME.md](../GAME.md) is the design. This record keeps the choices that would be costly to undo, and why.

- **The score is people served.** Places share Food, Production and Science along routes, and the score is the share of Australians whose needs are met. It makes joining places the point of the game.
- **Supply is used up.** The eight capital cities hold 67.9% of the board's people, and Melbourne has a strong supplier of each kind within 2 hexes. If reaching a supply were enough, the game would be over in a few turns.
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
- **The same words as the map ("link", "yield").** Rejected: both already mean something else on this site.

## Consequences

- PLAN.md stays the spec for the map; GAME.md is the spec for the game.
- The map's size limits still hold, so the game's code must stay out of its first load.
- The About page must mention the saved game once there is one.
- GAME.md §10 lists eight gaps for the Fable review.
