---
status: accepted
date: 2026-11-28
decided-in: session 1.0 (D7)
---

# Three external territories as inset hexes; Jervis Bay on the mainland

Christmas Island, the Cocos (Keeling) Islands and Norfolk Island are each drawn as one labelled inset hex, off the main grid. They lie about 1,400 to 2,100 km from the mainland, so drawing them in place would shrink the rest of Australia to make room for three hexes. Dropping them was rejected because they are populated and part of Australia. Jervis Bay, the fourth region in the ABS "Other Territories" group, is on the NSW coast and is seated on the main grid like any other small region.

## Considered options

- Drop the three territories: rejected.

## Consequences

- 337 regions are seated and 3 are inset. The schema marks inset regions with `inset: true`.
- The inset regions will show "no data" for much of the panel. Session 1.2 found that the Other Territories are missing from Personal Income in Australia and from most Data by Region measures.

## Open amendment (2026-11-28, waiting for Renzo)

Lord Howe Island is also a region (SA3 10803, in NSW, 16 km²). It lies 564 km from the mainland, which is 14 hex widths at 40 km. Seating only offers a hex to regions within 8 hex widths, so as specified this region cannot be seated. The recommendation is to make it a fourth inset hex, for the same reason as the other three. The alternative is one forced-land hex at its true position, which widens the map by about 13% for a single hex. Session 2.1 treats it as inset for now. Session 2.2 cannot freeze the grid until this is decided.
