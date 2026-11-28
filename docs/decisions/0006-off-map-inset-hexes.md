---
status: accepted
date: 2026-11-28
decided-in: session 1.0 (D7); amended by Renzo on 2026-11-28 to add Lord Howe Island
---

# Four far-offshore regions as inset hexes; Jervis Bay on the mainland

Christmas Island, the Cocos (Keeling) Islands, Norfolk Island and Lord Howe Island are each drawn as one labelled inset hex, off the main grid. The first three lie about 1,400 to 2,100 km from the mainland, so drawing them in place would shrink the rest of Australia to make room for three hexes. Dropping them was rejected because they are populated and part of Australia. Jervis Bay, the fourth region in the ABS "Other Territories" group, is on the NSW coast and is seated on the main grid like any other small region.

Lord Howe Island was added after the decision was first made. It is its own region (SA3 10803, in NSW, 16 km²) and lies 564 km from the mainland, which is 14 hex widths at 40 km. Seating only offers a hex to regions within 8 hex widths, so it could not be seated. The readiness check before session 2.1 found this by measuring the boundary file. Renzo ruled on 2026-11-28 that it becomes a fourth inset hex, for the same reason as the other three.

## Considered options

- Drop the far-offshore regions: rejected.
- A forced-land hex for Lord Howe Island at its true position: rejected. It widens the map by about 13% for a single hex.

## Consequences

- 336 regions are seated and 4 are inset. The schema marks inset regions with `inset: true`.
- An inset region is no longer the same thing as an external territory: Lord Howe Island is part of NSW.
- The inset regions will show "no data" for much of the panel. Session 1.2 found that the Other Territories are missing from Personal Income in Australia and from most Data by Region measures, and that Lord Howe Island is missing or suppressed in several of them too.
