---
status: accepted
date: 2026-11-28
decided-in: session 4.1 (Fable gate). Renzo picked the direction and the naming rule on 2026-11-28
---

# The "Screenprint" direction; only gazetted place names

**Direction.** OzCiv is drawn as a flat-ink print: a deep teal sea, red-ochre desert, mustard grassland and a green rim, with a cream panel, near-black ink, heavy rules and a hard offset shadow. Every value is in [DESIGN.md](../DESIGN.md), and the pictures are `design/mock.html` and `design/share-card.html`.

Renzo chose it from three directions built on the frozen grid with real figures (`design/directions-4.1.jpg`). The reason given for recommending it: it is the only one of the three that reads as Australia, and as its own thing, at the size of a link preview.

**Place names.** The map and the panel show a traditional name only where it has official standing: it is the gazetted name, or one of the two names in a gazetted dual name. K'gari, truwana / Cape Barren Island, Uluru, Kati Thanda–Lake Eyre and Purnululu all qualify. Names that are in use but not gazetted, such as Zenadth Kes for the Torres Strait, are not shown in version 1. ADR-0012 left this question to session 4.1.

The reason is the rule the whole map runs on: nothing is shown without a source that a stranger can check. A gazetted name has one. A name that is not gazetted can have several spellings and more than one account of what it covers, and choosing between them is not ours to do alone. Getting one wrong on a public map of Country is worse than leaving it out.

## Considered options

- **A, "Survey sheet"**: a light printed-atlas look with serif names. The most sober. Rejected: it reads as a data chart, and it is the weakest in a feed.
- **B, "Night board"**: a dark sea with cities glowing gold. Rejected: it is the closest to a generic dark dashboard and to strategy-game interfaces, which ADR-0009 keeps away from.
- **Names in the panel only**: map labels stay gazetted, and the panel adds an "also known as" line where a land council or AIATSIS source can be cited. Not chosen for version 1: it needs a new curated list and someone qualified to check each name.
- **Names on the map**: dual labels for every island with a known traditional name. Rejected for the reason above.

## Consequences

- The four inset hexes are labelled with their ABS names. None of the four islands has a gazetted traditional name.
- The landmass names in `grid.v1` already follow this rule, so nothing in the frozen grid changes. Checking them against the gazetteer is an open chore in `HANDOFF.md`.
- The wonders keep the names in PLAN §10. "Uluru" there is one name of the gazetted dual name, which this rule allows. Session 3.1b records, for each of the eleven wonders with a traditional or dual name, a link that shows the name's standing: a gazetteer entry where the pipeline's client can read one, and otherwise the managing agency's own use of the name (PHASES 3.1b, ruling 4). Any name left without a gazetteer link is listed for a check in a browser.
- A later version can add non-gazetted names. It should be done with the communities whose names they are, and it needs its own decision record.
- Changing the direction after session 4.2 means redrawing the renderer's colours and every share image. Changing a token inside the direction does not need a new record; changing the direction does.
