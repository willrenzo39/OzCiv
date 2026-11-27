---
status: accepted
date: 2026-11-28
decided-in: session 1.0
---

# Real-geography hex grid, with capital cities drawn larger than life

The map is a geographic hex grid, about 40 km per hex with the final width chosen at the session 2.2 gate. Each SA3 region owns a territory of one or more hexes. A min-cost-flow seating step guarantees every region at least one hex. As a result, each capital city is drawn several times its true area (Sydney about 5×), and the map says so with an enlargement-factor note. We accepted this distortion because the alternatives each break part of the brief. One equal hex per region turns the map into a population cartogram that loses the shape of Australia. A pure geographic grid would leave about half the regions with no hex. A two-zoom subdividing grid roughly doubles the grid and renderer work. Do not "fix" the enlarged cities by shrinking them back to true scale. They are deliberate. The levers are hex width, the cost weights and the overrides (PLAN §5), and the two-zoom design is the version-2 fallback.

## Considered options

- One hex per region (tilegram): rejected. A swollen south-east, and the interior vanishes.
- Geographic grid without seating: rejected. Regions with no hex can't be clicked.
- Two zoom levels with subdividing hexes: deferred to version 2.
