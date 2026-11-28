---
status: accepted
date: 2026-11-28
decided-in: session 1.0 (D1)
---

# SA3 regions, not council areas

Every statistic on the map attaches to an ABS SA3 on 2021 boundaries: 340 regions with a boundary. People know their council, not their SA3, so a council map looks like the obvious choice. We chose SA3 because the badges stand on data that is comparable between regions, and SA3s are built for that: most hold 30,000 to 130,000 people, the boundaries are fixed for the life of the 2021 Census, and SA3 is a published level in the Census packs, Data by Region, and the income and population releases. Council areas run from under 200 people to over 1.2 million, change every year, and split the capital cities unevenly (Brisbane is one council, Sydney about thirty). Do not re-key the map to councils or mix the two units. Data published by council or postcode comes in through the bridge.

## Considered options

- Council areas (LGAs): rejected. Uneven populations, yearly boundary changes, and small shires are heavily affected by ABS cell adjustment.

## Consequences

- SA3 names are unfamiliar: "Richmond Valley – Coastal" means Byron and Ballina. Each region therefore carries up to three well-known place names (its aka), and search matches them.
- About two-thirds of the regions are smaller than one 40 km hex (measured 2026-11-28), which is what forces the seating step in [ADR-0001](0001-real-geography-hex-grid.md).
