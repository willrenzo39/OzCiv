# The About page's words

The copy for `/about`, written by Fable in the Phase 5 readiness pass on 2026-12-01. Session 5.2b puts it on the page word for word: each `##` below is a heading on the page, in this order, and nothing is added but the page's own title, "About OzCiv".

**Status: draft.** Renzo reviews it on 5.2b's pull request. The Acknowledgement of Country has his yes as written (2026-12-03, before that pull request was opened). The sentence about usaciv is taken from ADR-0008 and was not checked against Karpathy's own page.

Links are written as `[words](address)`. An address that starts with `/` is on this site. `REPO` stands for the repository's address, the constant in `src/lib/site.ts`.

---

## Acknowledgement of Country

OzCiv acknowledges the Traditional Custodians of Country throughout Australia and their continuing connection to land, waters and community, and pays respect to Elders past and present.

## What this is

OzCiv is a map of Australia drawn as a strategy-game board. Each of the 340 regions that the Australian Bureau of Statistics calls SA3 is a territory of hexes, and each carries real public figures: who lives there, what work is done there, what a house costs, what has flooded or burnt.

Nothing on it is invented. Where a figure is missing, the map says so, and why.

## How to read it

- Tap a tile to open its region. Every figure has its period beside it and its source one tap away.
- A yield is a score from 1 to 10: which tenth of regions this one falls in on one stated quantity, which is always shown underneath. The quantity is a published figure or is worked out from published figures: a median income, a share of local jobs, a count of declared disasters, a house price divided by an income and, for Science, the average of three ranks.
- A badge is a playful label for a local economy, decided by a written rule. "Why this badge" shows the rule, its thresholds and the region's own numbers.
- Each figure is set beside the same figure for the other regions: where this region stands among them, and the median region's figure, the one in the middle of the 340. That is not the figure for Australia as a whole, which the ABS works out across every person or household, not across regions. There is no overall score, and no place is called best or worst.

## Where the map bends the truth

Every region gets a tile, even when it is smaller than one 28 km hex. So eleven cities are drawn larger than life, and the country just outside them is drawn smaller. Statistics are always counted on true boundaries. Only the drawing bends.

[Every way the map bends the truth](/?sources=bends)

## How it is made

- **Regions.** The 340 regions are the ABS's Statistical Areas Level 3, on their 2021 boundaries.
- **The grid.** A hex is 28 km across and covers 679 km². Every region is given at least one hex, as near its true place as the grid allows. Four far-offshore regions are drawn as inset hexes near the mainland.
- **The figures.** They come from the 2021 Census and from the latest of each other series its publisher had out in November 2026, when the data was fetched. The 2021 Census was taken during lockdowns in Sydney, Melbourne and Canberra, which affects the counts of where people worked there.
- **Where things are counted.** People are counted where they live and jobs where the work is done. Each figure's source note says which.
- **Yields and badges.** They come from two rule files that were frozen on 29 November 2026. The rule files, and the pipeline that builds every number, are in [the project's repository](REPO).

[Every dataset, its licence and how its gaps were handled](/?sources=1)

## Country and names

The Aboriginal and Torres Strait Islander share of a region's population is shown as a plain statistic. It is never ranked, and no badge or trait uses it. A badge is a label for a local economy, not for who lives there.

Places are shown by their gazetted names, traditional and dual names among them: Uluru, K'gari, Kati Thanda–Lake Eyre, Purnululu.

## Credit

OzCiv was inspired by Andrej Karpathy's usaciv, a hex map of the United States built from county data. OzCiv is written from scratch.

## Licences and privacy

- **Code:** MIT.
- **Data:** every dataset keeps its publisher's licence: [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/) for most; [Attribution 3.0 Australia](https://creativecommons.org/licenses/by/3.0/au/), [Attribution 2.5 Australia](https://creativecommons.org/licenses/by/2.5/au/) or [CC0](https://creativecommons.org/publicdomain/zero/1.0/) for the others; and a requested citation for the cyclone tracks. OzCiv's figures are based on those datasets. OzCiv has aggregated, re-allocated and summarised them, so they are not the publishers' own figures, and no publisher endorses OzCiv.
- **Privacy:** no accounts, no cookies and no analytics.
- **Share images** are set in Roboto Condensed, used under its open licence.
