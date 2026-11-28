---
status: accepted
date: 2026-11-28
decided-in: session 2.2 (Fable gate). Renzo confirmed the width, the inset placement, the landmass names and the Torres Strait hex on 2026-11-28
---

# 28 km hexes, one cost weight changed, eight overrides; `grid.v1` frozen

The hex width is **28 km**. That gives 11,329 land hexes and 730 coast-ring cells. The grid is frozen as `data/frozen/grid.v1.json`.

The gate changed two things before freezing. The centre weight in the seating cost went from 0.05 to 0.0005, because the old value moved state borders by up to 150 km. And `overrides.json` now holds eight overrides. Both are explained below. Nothing else in the generator changed.

## The width

D3 expected about 40 km and asked for the final width to come from a sweep. Session 2.1 swept 28, 32, 40 and 48 km. These are the numbers the choice was made from (the sweep as merged in `a4735e0`, with the old centre weight and no overrides):

| | 28 km | 32 km | 40 km | 48 km |
|---|---|---|---|---|
| Land hexes | 11,323 | 8,671 | 5,554 | 3,852 |
| Greater Sydney drawn at | 2.6× | 3.4× | 5.3× | 7.6× |
| Greater Adelaide drawn at | 4.0× | 5.7× | 8.5× | 11.6× |
| Gold Coast drawn at | 3.7× | 4.8× | 7.5× | 10.7× |
| City displacement, median (target ≤ 1.5 hex widths) | 1.42 | 1.56 | 1.76 | 1.92 |
| The same in kilometres | 40 km | 50 km | 70 km | 92 km |
| Adelaide districts seated across Gulf St Vincent, on Yorke Peninsula | 0 | 2 | 3 | 3 |
| Seats displaced outside the capital cities | 28 | 31 | 41 | 60 |
| Landmasses of 200 km² or more with no hex | 11 | 11 | 14 | 18 |

28 km wins on every row but the first.

- It is the only width where the enlarged cities look like cities on a map of Australia and not like the map itself. At 40 km the Sydney, Newcastle and Wollongong clusters run together along more than a third of the New South Wales coast.
- It is the only width that keeps Adelaide on its own side of the gulf. PHASES warned of this before the sweep. At 32, 40 and 48 km the cheapest hexes for two or three Adelaide districts are on Yorke Peninsula.
- It is the only width that meets the city displacement target. A typical city district is drawn 40 km from its true place, against 70 km at D3's 40 km.
- King Island, Flinders Island, Mornington Island, Curtis Island, truwana / Cape Barren Island and K'gari all get hexes from the land rule alone. PLAN §5.3 expected to need overrides for the first three.

What 28 km costs:

- **Twice the hexes of D3's default.** The renderer design (PLAN §11.2) redraws only when a gesture settles, so frame time during a pan does not depend on the count. The redraw itself does. Session 4.2 measures it against PLAN §13.4, and 6.1 has the hardening pass.
- **Hexes are small at national zoom.** Australia is about 143 hexes wide. On a 1,400 px desktop canvas a hex is about 10 px across; on a phone, under 3 px. At 40 km those figures are 14 px and 4 px. Neither width shows hexes on a phone until the visitor zooms in. On a desktop, 28 km reads as a fine mosaic and 40 km as a board. This is the taste call in the decision. Renzo confirmed 28 km on 2026-11-28, after seeing it beside 40 km at phone and desktop sizes.

Widths under 28 km were not swept. They would shrink the cities further and lose the hexes at national zoom altogether.

## The centre weight: 0.05 became 0.0005

**What was wrong.** PLAN §5.4 says that away from the cities nothing moves. The sweep did not check that, and it was not true. At 28 km, 1,109 of the 1,298 displaced hexes belonged to large outback regions, not to city districts. Alice Springs held 222 hexes outside its own boundary, East Pilbara 136 and Goldfields 132. The deepest lay 152 km inside a neighbour. 361 of them sat in a different state from the region that held them, so the borders of the Northern Territory were drawn as curves. The same thing happened at every width: 427 such hexes at 40 km.

**Why.** The cost has a third term, `0.05 × (distance to the region's population-weighted centre ÷ W)²`. It was meant as a gentle pull. In a region 1,000 km across, a far corner is 35 hex widths from the centre, and the term comes to about 60. Giving that hex to a neighbour whose centre is nearer costs 1 for the lost overlap plus a few for the distance, so the neighbour wins. A check on every one of the 1,109 hexes confirms it: this term alone explains 1,102 of them.

**The fix.** The weight is now 0.0005. On the frozen grid the farthest any hex lies from its own region's seat hex is 39.2 hex widths (Mid West), where the term comes to 0.77. A displaced hex always costs more than 1. So the centre term can still break ties, and it can no longer take a hex out of its own region.

**Result.** Displaced hexes fell from 1,298 to 187, and all 187 are city districts. No region of ten or more hexes holds a displaced hex. Outside the enlarged cities no SA4 of more than one region is drawn at more than 1.08× its true area; before, Cairns was at 2.35×. City displacement, order kept and adjacency did not move (table below), because a district is so small that its centre and its boundary are nearly the same place.

This was re-run 1 of the two that the ticket allows. Re-run 2 was not needed.

## Overrides

Eight of the 25 allowed. Each is a longitude and latitude in `scripts/ozciv/grid/overrides.json` with its reason. Seven force land and one forces water, so the drawn land is 1.0005 of true land.

| Place | Force | True land in the cell | Why |
|---|---|---|---|
| Rye, toe of the Mornington Peninsula | land | 14% | Seating had put the Mornington Peninsula region across the bay near Torquay. It now sits on its own toe, and Port Phillip is a bay with a narrow mouth |
| French Island, Western Port | water | 50% | Western Port is drawn as a bay, so the peninsula reads as one. The cell had been an island hex with a Melbourne district seated on it |
| Nubeena, Tasman Peninsula | land | 43% | The peninsula is 0.97 of a hex but straddles two cells. Port Arthur, a wonder, is here |
| Base of the Peron Peninsula, Shark Bay | land | 35% | Joins the peninsula's hex to the mainland. Gascoyne is no longer split by water |
| Base of Edel Land, Shark Bay | land | 30% | The same, for Edel Land's two hexes |
| Dirk Hartog Island | land | 28% | The island is 0.93 of a hex but straddles three cells |
| Bamaga, tip of Cape York | land | 46% | The land rule on this grid is 49%, so the cape was one hex short |
| Badu, Torres Strait | land | 40% | No Torres Strait island passes the land rule. This hex puts the Torres Strait Islands on the map |

Two rules sit behind the island overrides. A landmass of at least three-quarters of a hex that the lattice missed gets one hex (Tasman Peninsula, Dirk Hartog Island). The Torres Strait Islands get one hex whatever their area, because leaving them off a map of Australia is not acceptable.

Islands of 200 km² or more that are still not drawn: Hinchinbrook (398 km²), South Bruny (353), Croker (325), Elcho (282), North Stradbroke (272), Vanderlin (264), Barrow (235), Bickerton (226) and Marchinbar (209). Each is under 0.6 of a hex. Their people and statistics still count in their regions.

With the two Shark Bay overrides, no region on the frozen grid is split by water. The term stays in the glossary, and the list in `grid.v1` is empty.

## Soft targets on the frozen grid

| Target (PLAN §5.6) | Measured | Ruling |
|---|---|---|
| Land overlap ≥ 0.93 | 0.982 | Met |
| Seats not displaced outside the capital cities ≥ 0.97 | 0.813 | **Restated**, then a miss of one region, accepted. See the next section |
| City displacement median ≤ 1.5 hex widths | 1.42 | Met |
| City displacement 95th percentile ≤ 3.5 | 2.76 | Met |
| Order kept within a city ≥ 0.90 | 0.955 | Met |
| Truly adjacent regions within two hexes ≥ 0.85 | 0.920 | Met |
| Hexes changed by the repair pass ≤ 1% | 0.02% (2 hexes) | Met |

Hard invariants: all four hold. Hex land is 1.0005 of true land.

## Enlarged cities

PLAN and the glossary gave an enlargement factor to capital cities only. The readiness check found that seating also enlarges four city groups outside them. The ruling:

- **Enlargement factor** now means drawn area divided by true area, for a region or for a group of regions.
- **Enlarged city** is a new term: a capital city or city group that the frozen grid draws at 1.5 times its true area or more. There are eleven. The four outside the capital cities are each one ABS SA4.

| Enlarged city | Regions | Drawn at |
|---|---|---|
| Greater Adelaide | 19 | 4.0× |
| Gold Coast | 10 | 3.7× |
| Australian Capital Territory | 10 | 2.9× |
| Greater Melbourne | 40 | 2.7× |
| Greater Sydney | 47 | 2.6× |
| Greater Hobart | 6 | 2.4× |
| Newcastle and Lake Macquarie | 3 | 2.3× |
| Greater Perth | 21 | 2.2× |
| Illawarra (Wollongong) | 4 | 1.8× |
| Greater Brisbane | 39 | 1.7× |
| Sunshine Coast | 7 | 1.5× |

Greater Darwin is drawn at 0.9× and is not an enlarged city. Its four regions hold four hexes.

**What the site must say.** The on-map note and the "Where the map bends the truth" tab list all eleven with their factors, and say that Darwin is drawn at about true size. The note must not be limited to capital cities. A region's own factor is its hex count times 679 km², divided by its true area; both numbers are already in the schema, so the panel can show it without new data.

**The target, restated.** "Regions outside the enlarged cities whose seat hex is not displaced: at least 97%." Measured: 126 of 130, which is 0.969. The four misses are accepted:

- Maitland, Tweed Valley and Geelong each sit beside an enlarged city (Newcastle, the Gold Coast, Melbourne), and that city's districts hold their ground.
- Jervis Bay is 67 km², a tenth of a hex, and its one hex lies just outside it.

## Inset hexes and landmass names

**Inset hexes.** The four inset regions are placed in `scripts/ozciv/grid/insets.json`, as a longitude and latitude that is the centre of a lattice cell on the frozen grid. All four sit in open sea inside the map's own extent, so they do not widen the map. Each is at least four hex steps from the nearest coast-ring cell.

| Region | Cell `(q, r)` | Drawn | Truly |
|---|---|---|---|
| 90102 Cocos (Keeling) Islands | (−105, 74) | Indian Ocean off the north-west coast | 2,100 km from the mainland |
| 90101 Christmas Island | (−91, 65) | The same sea, to the east and north of Cocos | 1,500 km from the mainland |
| 10803 Lord Howe Island | (−14, 162) | Tasman Sea off Sydney | 560 km out, east of Port Macquarie |
| 90104 Norfolk Island | (−8, 157) | Tasman Sea, north-east of the Lord Howe hex | 1,400 km east of the mainland |

Each pair keeps its true bearing: Cocos is west-south-west of Christmas Island, and Norfolk is north-east of Lord Howe. `grid.v1` still lists the four as inset regions with no hex, as its schema says. The export step (session 3.3) reads the placements and writes them into `hexes.v1.json` with a new `kind` value, 3 (PLAN §7). Renzo accepted this placement on 2026-11-28. The placement file is still not frozen, so session 4.1 can adjust how the insets are framed.

**Landmass names.** Renzo accepted the names and the Torres Strait hex on 2026-11-28. All fifteen landmasses that own a hex are named in `grid.v1`: Mainland, Tasmania, Melville Island, Kangaroo Island, Groote Eylandt, Bathurst Island, K'gari, Flinders Island, King Island, Mornington Island, Tasman Peninsula, Dirk Hartog Island, Curtis Island, truwana / Cape Barren Island and Torres Strait Islands.

- Names follow the gazetteer, with the gazetted dual name where there is one (K'gari; truwana / Cape Barren Island). Other islands have traditional names that are not gazetted; session 4.1 decides whether the map shows them.
- "Tasman Peninsula" is a landmass because the Denison Canal cuts it from Tasmania. The renderer will draw a coast edge between it and its neighbour.
- "Torres Strait Islands" names one hex that stands for the island group. Its record carries the area and centre of Moa, which supplies most of the land in that cell.
- The names are a list in `landmask.py`, in landmass-id order. That order is only right for this grid. A new width or a new override list needs a new list.

## What the map still gets wrong

Accepted, and each belongs in the "Where the map bends the truth" tab.

- **Districts can land on the wrong side of a harbour.** The cost uses straight-line distance, so it cannot see water. Eastern Suburbs – North (Bondi) is drawn north of North Sydney, beside Manly. The Port Phillip region (St Kilda) is drawn on the west shore of the bay. A fix needs a distance that goes round water, which is a code change and a new grid version.
- **Large regions in and around an enlarged city are drawn smaller than life.** Inside an enlarged city every region gets exactly one hex, however large it is. Just outside, regions give up ground to the city's districts. Thirty regions with at least 1.5 hexes of true area are drawn at under 0.6×: ten in capital cities and twenty outside. The extreme is Ipswich Hinterland, on the edge of Greater Brisbane: nine hexes of true area, one hex drawn. Litchfield, in Greater Darwin, is a different case with the same result: its true area is 4.3 hexes, but it wraps round the harbour and holds most of the land in only one cell.
- **A district is always drawn larger than life**, because a hex is the smallest thing the map can draw. Jervis Bay is drawn at ten times its true area.

## The freeze

- `data/frozen/grid.v1.json`, sha256 `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3`.
- `uv run --project scripts ozciv grid --width 28` rebuilds it byte for byte into `reports/grid/28/grid.json`. Two runs in this session gave the same hash.
- `reports/grid/28/` now holds the frozen grid's metrics and contact sheet. `reports/grid/32/`, `40/` and `48/` are still the session 2.1 sweep, built with the old centre weight and no overrides, and `summary.md` has one row from each. The 28 km candidate as it was swept is in commit `a4735e0`.

## Considered options

- **40 km, D3's default.** Rejected: Adelaide straddles the gulf, Sydney is drawn at 5.3×, and the median district is 70 km from home.
- **32 km.** Rejected: two Adelaide districts still cross the gulf, and it misses the displacement target that 28 km meets.
- **Leave the centre weight at 0.05.** Rejected: state borders drawn 150 km out of place are the first thing a critic would post.
- **Drop the centre term.** Rejected: at 0.0005 it still breaks ties by geography, which the index-based tie-break does not.
- **A distance that goes round water**, to fix the harbour cases. Not done: it is a code change, and this session changes configuration only. It is the first thing a `grid.v2` should take.

## Consequences

- D3 now reads 28 km. PLAN §5 and §7 and the glossary are updated to match.
- Changing `grid.v1.json` needs Renzo's yes. So does changing the centre weight, the overrides or the landmass list, because any of them changes the file.
- Five tests depended on the state before the freeze. Two pinned the old weight and one expected an empty overrides file; they now pin the new configuration. One CLI test read the committed overrides file; it now uses its own empty list. One asserted that `data/frozen/` did not exist; it now asserts that the CLI wrote nothing there. No generator code changed.
- `metrics.json` has no measure of displaced hexes by size of region, which is how the border problem got through session 2.1. It was measured here by hand. If the grid is ever rebuilt, add that measure first.
