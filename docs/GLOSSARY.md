# OzCiv glossary

The agreed words for OzCiv, a hex-grid strategy-board map of Australia where each statistical region is a clickable territory carrying sourced public data. Use these terms in code, tests, commits, PRs and docs. Moved from PLAN §3 and ratified in session 1.0, 2026-11-28.

## Map

**Region**:
One ABS SA3 (2021 boundaries); the unit all statistics attach to.
_Avoid_: area, zone, LGA (unless you mean an actual council)

**Hex**:
One cell of the grid, with a position, a terrain and exactly one region.
_Avoid_: cell, tile (in code)

**Hex width**:
The distance between the centres of two neighbouring hexes, written `W`. A "40 km hex" has a hex width of 40 km. The frozen grid's hex width is 28 km, so a hex covers 679 km².
_Avoid_: hex size, diameter

**Lattice cell**:
Any position on the hex lattice before the land rule is applied. It becomes a land hex, a coast-ring cell or nothing.

**Land rule**:
A lattice cell is land when at least a set share of its area is land. The share is tuned for each hex width.

**Land hex**:
A lattice cell that passes the land rule, or that an override forces to be land. A bare "hex" means a land hex.

**Coast ring**:
The single ring of sea cells next to land, kept for appearance. A coast-ring cell has no region and carries no data.

**Sea wonder**:
A sea cell where a wonder is drawn: a coast-ring cell that holds a wonder, or a cell added beyond the coast ring for one. It has no region and carries no data. PLAN §7 gives it `kind` 2 in the site's hex file.

**Landmass**:
A body of land on true geography: the mainland, Tasmania or an island. Each land hex belongs to one landmass. The frozen grid has fifteen landmasses, each with a name.

**Coast edge**:
The line drawn between two neighbouring hexes that belong to different landmasses.

**Override**:
A point in `overrides.json` that forces a lattice cell to be land or water, with a reason. There are at most 25. The frozen grid has eight.

**Territory**:
All the hexes belonging to one region.
_Avoid_: using bare "territory" for a jurisdiction; write "state or territory", "Northern Territory" or "external territory" in full

**Seat hex**:
The one hex in a territory that carries the region's name banner.
_Avoid_: capital hex, home hex

**Banner**:
The name label drawn on a seat hex.

**City label**:
The banner for a whole city, drawn at national and state zoom in place of its districts' banners. There are twelve: the eleven enlarged cities and Darwin.

**Enlargement chip**:
The mark at the end of an enlarged city's label that states its enlargement factor, for example "×2.6".

**Zoom tier**:
One of three ranges of drawn hex width that decide which names and markers appear: national, state and city. The thresholds are in `DESIGN.md` §3.1.
_Avoid_: zoom level (PLAN §11.1 used it for the same thing)

**Terrain class**:
What a hex's ground is: desert, grassland, tropical, subtropical, temperate or alpine. Every land hex and inset hex has exactly one. The rules are in `DESIGN.md` §4.
_Avoid_: terrain type, biome

**Terrain feature**:
Something on a hex besides its terrain class: forest, hills, mountains or salt lake.
_Avoid_: bare "feature" in code that also handles point features; a mine or a campus is a facility

**Settlement core**:
The lit inner hexagon drawn on the terrain view where people live. It is how a city shows on the map.

**Inset ring**:
The dashed ring drawn round an inset hex to say it is not in its true place.

**Population-weighted centre**:
The centre of a region's population on true geography, worked out from the population grid. The seat hex is the territory's hex nearest to it.

**Population grid**:
The ABS 1 km grid of estimated resident population for June 2025, from source A7.

**District**:
A region whose territory is a single hex. Most sit inside capital cities; the rest are mainly on the Gold Coast, the Sunshine Coast, and in Newcastle and Wollongong.

**Capital city**:
One of the eight state and territory capitals (Greater Sydney etc.); the only meaning of "capital". A region is in a capital city when ABS puts it in one of the eight Greater Capital City Statistical Areas. The whole ACT counts as Canberra.
_Avoid_: capital (for a seat hex)

**Seating**:
The step that assigns hexes to regions so every region has at least one.

**Seated region**:
A region placed on the main grid by seating. Every region is either seated or inset.

**Repair pass**:
The step after seating that makes each territory one connected piece.

**Split by water**:
A seated region whose territory is more than one piece on one landmass, because sea cells separate the pieces on the drawn grid. The repair pass works the list out; nobody keeps it by hand. On the frozen grid the list is empty.

**True** (boundary, area, position):
As it is on real geography. Its opposite is **drawn**: where the map puts it. Statistics are always counted on true geography.
_Avoid_: real, actual

**Displaced hex**:
A hex lying outside its region's true boundary because of seating.

**Enlargement factor**:
Drawn area divided by true area, for one region or for a group of regions. Sydney's is 2.6: its 47 regions hold 47 hexes, and their true area is worth 18.

**Enlarged city**:
A capital city or city group that the frozen grid draws at 1.5 times its true area or more. There are eleven: every capital city except Darwin, and four groups outside the capital cities, each one ABS SA4: the Gold Coast, the Sunshine Coast, Newcastle and Lake Macquarie, and Illawarra (Wollongong). The on-map note lists all eleven with their enlargement factors.
_Avoid_: using "capital city" to mean every city the map enlarges

**Inset hex**:
One of the four hexes drawn off the mainland grid for Christmas Island, the Cocos (Keeling) Islands, Norfolk Island and Lord Howe Island. Each sits on a lattice cell in open sea; `insets.json` says which.

**Inset region**:
A region shown as an inset hex.

**Other Territories**:
The ABS group (state code 9, `OT` in the data) of four regions: Jervis Bay, Christmas Island, the Cocos (Keeling) Islands and Norfolk Island. The last three are inset regions. Jervis Bay is a seated region on the NSW coast. Lord Howe Island is also an inset region, but it is part of NSW and not one of the Other Territories.
_Avoid_: "the four external territories" (Jervis Bay is not external)

**Sweep**:
One run of the grid generator at each candidate hex width.

**Contact sheet**:
The set of pictures of one candidate grid (national, each capital city, and a few other views) that the grid sign-off is judged from.

**Tile**:
Interface copy only: what a visitor clicks. In code say region or hex.

## Data and scoring

**Metric**:
A raw statistic with a unit, a source and a year.
_Avoid_: stat, indicator, score

**Yield**:
A 1–10 decile score derived from one metric or a stated composite.
_Avoid_: rating, power score

**Metric flag**:
A marker that explains a metric's value: `not_published`, `low_count`, `estimate`, `aggregated_from_sa2` or `not_applicable`. A missing value is shown as "no data", never as zero. `not_applicable` marks a ratio with nothing underneath it, such as the renewable share of a region with no power station.

**Cyclone strength**:
A wind of 34 knots or more on a storm's track. A cyclone count includes a storm only where its track was at cyclone strength, not where it was a tropical low.

**Outer edge**:
The outside boundary of the land that the 340 regions cover together. A region within 1 km of it is coastal.

**Layer**:
A map view coloured by one metric.

**Site file**:
A JSON file in `public/data/` that the site reads, written by `ozciv build` and committed. There are nine: hexes, terrain, points, map, regions, national, sources, badges and yields.
_Avoid_: artifact (a frozen artifact is something else), data file

**Region index**:
A region's position among the 340 regions sorted by code, from 0 to 339. Site files use it where a code would be repeated thousands of times.

**Quantity**:
A figure worked out from metrics by a rule in `yields.config.json`: `production_share`, `science` and `campuses_and_facilities`. A yield or a badge condition can read one.
_Avoid_: composite, draft quantity (that was the report's)

**Golden file**:
`reports/scoring_calibration.csv`: the badge, margin, runner-up, traits and yields of all 340 regions as the 3.2 gate worked them out. The evaluator must reproduce every cell.

**Badge**:
A region's single primary specialty, decided by rule.
_Avoid_: specialty tag, trait

**Fallback badge**:
One of the five badges a region gets when no badge rule passes: Inner City, Suburbia, Remote Country, Regional City or Country Shire.

**Margin**:
How far a passing badge rule is past its threshold, measured in spread units. The rule with the largest margin gives the badge.

**Median region**:
The middle value of a metric across the regions that have one: `median` in `national.v1.json`. It is not Australia's own figure, which the ABS works out across people or households, not across regions. The interface says "median region".
_Avoid_: national median, Australia's median

**Spread unit**:
The distance from a metric's median to its 90th percentile across regions, or to its 10th percentile for a "≤" condition. The frozen units are in `data/frozen/badges.config.json`.

**Percentile rank**:
100 times the share of the regions with a value whose value is at or below a region's own. The Science yield is the mean of three percentile ranks.

**Trait**:
A secondary tag; a region has at most three.

**Litmus region**:
A region whose badge we can predict, used to test the badge rules.

**Bridge**:
The mesh-block lookup that converts LGA or postcode data to regions.
_Avoid_: concordance, crosswalk

**Mesh block**:
The smallest ABS geographic unit, and the building block of the bridge. There are 368,286.

**Non-spatial code**:
An SA3 code with no boundary: people with no usual address, people who are migratory, offshore or on ships, and "outside Australia". These people count towards national totals and sit on no hex.

**Local jobs**:
Jobs counted where the work is done, from the Census Working Population Profile.
_Avoid_: employment (it does not say where the count is taken)

**Employed residents**:
Employed people counted where they live, from the Census General Community Profile.

**Location quotient (LQ)**:
A region's share of local jobs in an industry, divided by the national share.

**Aka**:
Up to three well-known place names inside a region, shown under its name and matched by search.

## Sources

**Source**:
One public dataset the pipeline uses. It has an id (A1 to A8, B1 to B10, C1, C2) and one module that fetches and parses it. B3, B4 and B5 are the exception: they are curated lists.
_Avoid_: feed, dataset (in code)

**Source tier**:
A source's standing. Tier A is the core, which the site cannot ship without. Tier B is facilities, hazards and curated lists. Tier C is optional.

**Ruling**:
The decision on a source: go, fallback or cut. Rulings are kept one row per source in `data/curated/source_rulings.csv`.

**Manifest**:
`data/raw/manifest.json`: the record of every raw file the pipeline used, with its address, checksum, licence and how it was fetched. Receipts are generated from it.

**Manual download**:
A raw file fetched by hand because its publisher refuses script clients. The manifest records it as manual.

**Honest client**:
The name the pipeline gives when it downloads: its own name and the repository address, never a browser's.

**Curated list**:
A hand-built CSV in `data/curated/` in which every row cites its source. It is not a Source: it has no module and no manifest entry.

## Points

**Wonder**:
A landmark from the curated wonders list.
_Avoid_: landmark, attraction

**Facility**:
A point feature that is a mine, power station, university campus or research facility.
_Avoid_: site (that word means the website)

## Process and trust

**Receipts**:
The Data & Sources drawer and everything that feeds it.
_Avoid_: citations, sources panel

**Frozen artifact**:
A file signed off at a Fable gate and changed afterwards only with Renzo's yes.

**Session**:
One unit of build work in `PHASES.md`: one model, one effort level, one branch and one hand-off. A session is the ship-loop's ticket.

**Fable gate**:
A session in which Fable makes a judgment call and signs it off: 2.2, 3.2, 4.1 and 6.2.

**First load**:
What a browser downloads to show a page for the first time. PLAN §13.4 sets two limits on it: the script files (`npm run size`) and the site files a map page asks for. From session 6.1d the second limit is on the first stage, and `npm run size` gates both.

**First file**:
`/data/first.v1.json`: the regions of `regions.v1.json` without what only the panel, the legend card and the search list read (every metric but population, and four other fields), built by the site's own build (session 6.1d, ruling 3). It is not a site file: `ozciv build` does not write it and it is not committed.
_Avoid_: lite regions, regions core

**First stage**:
The seven files a map page draws its map and its pill from: the first file, and the site files hexes, terrain, map, points, badges and yields. **The rest** is the three other site files (regions, national, sources), asked for once the first frame is on screen (session 6.1d, rulings 4 to 6).
_Avoid_: critical data, phase one, above the fold

**Early request**:
A request for a first-stage file started by a small inline script in a map page's HTML, before the site's script has loaded. The first stage takes it up once. From session 6.3a-2 it replaces the `preload` links, which Safari does not hand to a later `fetch`.
_Avoid_: preload, prefetch

**Slowed phone**:
The test browser made to behave like a modest phone: a phone-sized window with its processor slowed four times. `npm run perf` gates frame times on it; session 6.1d measures the load on it with a slow line as well.

**Ordinary line**:
The line PLAN §13.4's largest-paint row is read on, named by Renzo on 2026-12-05: 4G at 9 Mbit/s and 60 ms, with the processor slowed four times. Lighthouse's own phone run uses a slower line (1.6 Mbit/s, 150 ms), and its scores are read there.
_Avoid_: fast 4G, good connection

**Wide run**:
A test's second pass over the same pages with every text set in DejaVu Sans, the wide default font of a Linux desktop and of CI (session 6.1a, ruling 2). It stands for a system that has none of the fonts the site names.
_Avoid_: font test, Linux run

**Phase gate**:
The checklist at the end of a phase in `PHASES.md` that must pass before the next phase starts.
_Avoid_: HANDOFF gate

**Finish line**:
The commands that must all pass before a session can call its work done.

**Tier tag**:
The label on an open item that says who can take it: Opus-ready, still-needs-Fable or Renzo-only.

**One-way door**:
A step that is hard to undo and waits for Renzo's yes. `CLAUDE.md` lists them.

**Field note**:
A dated, hand-written entry in `DATA_AUDIT.md` about something surprising in the data.

**Generated section**:
The part of `DATA_AUDIT.md` between the `AUTO` markers, which `ozciv audit` rewrites.

**Pass mark**:
The file `reports/audit_pass.json`, which `ozciv audit` writes at the end of every run that does not stop on an error: whether the audit passed, the sha256 of each of the four tables it checked, and the sha256 of the files it judged the data from (the manifest, the raw files, and seven committed files). `ozciv build` writes no site file unless the mark says passed for the same tables and the same files. Ruled in ticket L4 of `docs/PHASES.md` on 2026-12-09 (rulings 1 to 8); the file exists since that ticket was merged on 2026-12-10 (pull request 86).

**Site**:
The OzCiv website itself.
_Avoid_: site (for a point feature; say facility)

## Interface

**Panel**:
The view of one region's numbers: a side panel in the desktop and compact layouts, and a bottom sheet on a phone.
_Avoid_: sidebar, drawer (the drawer is Receipts)

**Compact layout**:
The layout for windows from 900 to 1,279 px wide: the desktop's side panel, with the phone's layer chips and legend pill over the map. Desktop starts at 1,280 px; phone ends at 899 px.

**Sheet**:
The panel on a phone held upright: it rises from the foot of the screen and has three heights, the peek, half and full.
_Avoid_: drawer (the drawer is Receipts), bottom bar

**Peek**:
The sheet's lowest height, 184 px: where, name, places inside and the badge.

**Sideways window**:
A window under 900 px wide that is at least 640 px wide and wider than it is tall: a phone held sideways. It has the phone layout, but the panel is at the right, not a sheet.

**Backing scale**:
How many canvas pixels the map draws for each CSS pixel: the lesser of 2 and the screen's density, and from session 6.3a-2, on a coarse pointer, no more than keeps the largest canvas within 16,777,216 pixels.
_Avoid_: dpr, resolution

**Standing**:
Where a region's value sits among the regions that have a value for a metric: how many are lower and how many the same. The panel's sentence ("higher than 85% of 340 regions") and the fill of the percentile track both come from it.
_Avoid_: rank, ranking (the panel never ranks regions), percentile rank (that is the Science yield's own term)

**Anchor hex**:
The hex that the map keeps in view for a selection: the hex the visitor clicked or tapped, or the region's seat hex when the selection came from search, an arrow key or the address.

**Compare**:
The mode that puts a second region beside the first.

**Picking**:
The state between asking to compare and choosing the second region.

**Compare view**:
The panel showing two regions, A and B, on one percentile track for each metric.

**Region page**:
The static page of one region, at `/r/<slug>`. It is the map opened on that region, with the region's figures in its HTML and its own share image.
_Avoid_: region link (say "the region page's address"), detail page

**Share image**:
The picture generated for one region page and shown in link previews. Its design is the **share card** from session 4.1.
_Avoid_: OG image, social card

**Direction**:
The overall look chosen at session 4.1. OzCiv's is direction C, "Screenprint".
_Avoid_: theme, skin

**Design token**:
A named value in `DESIGN.md`: a colour, a size, a duration. A bare "token" means this.
_Avoid_: token (for a round icon on the map; that is a marker)

**Seal**:
The filled hexagon that carries a badge's icon in the panel and on the share card.

**Marker**:
The round icon that shows a facility or a wonder on a hex.
_Avoid_: pin, token

**Percentile track**:
The bar under a metric that is filled to the region's standing, with a fixed tick at the median region.

**Source note**:
The lines that open under a metric row, a yield or the badge when it is pressed: dataset, table, licence and a link into Receipts. A yield's and the badge's begin with a figure line.

**Figure line**:
A line at the head of a source note opened from a yield or from the badge: a figure's name, a comma, its period and a full stop. One for each figure the note is about.

**On-map note**:
The note that closes the legend. It names the enlarged city in view, lists all eleven with their enlargement factors, and links to "Where the map bends the truth".

**Intro line**:
The one sentence over the map that says what OzCiv is and what to do. It shows while no region is selected, until the visitor puts it away.
_Avoid_: welcome, onboarding, banner (a banner is a region's name on the map)

**Whole map**:
The control over the map that clears the selection and flies to the national view. The wordmark does the same.
_Avoid_: home button, reset

## Game

The words for the playable game ([GAME.md](GAME.md)). They are not used for the map.

**Place**:
One of the 157 units on the game's board: a region outside the capital cities, or a whole capital city. A region is measured from its seat hex and a capital city from the seat hex of its city-centre region.
_Avoid_: region (for a unit of the game), city, node

**Route**:
What the player builds between two places so that they can share supply. It is paid for once and cannot be removed.
_Avoid_: link (a web or source link), road, connection

**Network**:
Places joined by routes, directly or through other places. Supply flows anywhere in a network.

**Sea crossing**:
A route between the mainland and a Tasmanian place. It costs extra. Fleurieu - Kangaroo Island counts as mainland.

**Supply**:
The limited amount of Food, Production or Science that a place gives each turn, set by its game yield alone and not by its population. It is shared out afresh each turn.

**Need**:
The amount of Food, Production or Science that a place uses each turn: its population times that supply's need per person.
_Avoid_: demand

**Served**:
Having needs met. A place meets its own need first and is served to the level of its scarcest supply; at 100% it is fully served. A **newly served** place is fully served now and was not at the start; only these pay income. The score is the share of the board's people who are served, averaged over the 20 turns.

**Game yield**:
The game's own copy of a Food, Production or Science yield. It starts from the real one and changes as the player invests. Always labelled as the game's.
_Avoid_: yield (alone, that is always the sourced figure)

**Seed**:
The value that sets a game's starting routes and its disruptions. The same seed and game version give the same game.

**Game version**:
The mark in a game's address and saved game that changes whenever the rules, the numbers or the figures the game reads change.

**Disruption**:
An event from the seed, warned one turn ahead. For two turns the place supplies nothing, its routes carry nothing and supply cannot pass through it. It has no type and is never presented as a real event.
_Avoid_: disaster, flood, fire, cyclone

**Par**:
The score of the built-in planner on the same seed. The player wins with a shown score above it; an equal score is not a win.
_Avoid_: opponent, target

**Plan**:
What the player has picked this turn and not yet paid for. End turn builds and pays for all of it; until then anything can be taken out.
_Avoid_: cart, basket, queue

**Goal**:
One route or investing step the player has pinned to save for.

**Way round**:
The cheapest route that joins a part of a network back to the rest when a struck place would cut it off.
_Avoid_: detour, bypass

## Relationships

- A **Region** has exactly one **Territory**; a **Territory** has one or more **Hexes** and exactly one **Seat hex**.
- A **Region** whose **Territory** is one **Hex** is a **District**; its only hex is also its **Seat hex**.
- **Seating** produces **Displaced hexes**, and these give each **Enlarged city** its **Enlargement factor**.
- Every **Enlarged city** is a **Capital city** or one of the four city groups. Darwin is a **Capital city** and not an **Enlarged city**.
- A **Yield** comes from one or more **Metrics**; a **Layer** shows one **Metric**.
- A **Region** has exactly one **Badge** and up to three **Traits**.
- **Wonders** and **Facilities** each sit in one **Hex**. Several may share a hex.
- Every **Region** is a **Seated region** or an **Inset region**, never both.
- A **Lattice cell** that passes the **Land rule** is a **Land hex**; each **Land hex** belongs to one **Landmass**.
- Every **Source** has one **Source tier** and one **Ruling**. Every raw file of a **Source** has one **Manifest** entry, and **Receipts** are generated from the **Manifest**.
- A **Place** is one **Region** outside the capital cities or one whole **Capital city**; a **Route** joins two **Places**.
- A **Game yield** starts from a **Yield** and never changes it.
- A **Session** ends at its **Finish line**; a phase ends at its **Phase gate**.

## Example dialogue

> **Dev:** "Parramatta ended up two hexes west of its true boundary. Is that a bug?"
> **Renzo:** "No. It's a **District** inside a **Capital city**, so **Seating** pushed it out, and that hex is a **Displaced hex**. As long as the **Enlargement factor** note for Sydney is on the map, it's working as designed."
> **Dev:** "And the banner goes on the **Seat hex**, not the hex nearest the CBD?"
> **Renzo:** "Right. Each **Territory** has its own **Seat hex**. The word 'capital' is only for the **Capital city**."

## Flagged ambiguities

- "Territory" also names jurisdictions (NT, ACT, external territories). Resolved: a bare "territory" always means a region's hexes; jurisdictions are written in full.
- "Capital hex" clashed with "capital city". Resolved: renamed **Seat hex**, and the schema field is `seatHex`.
- "Site" meant both a point feature and the website. Resolved: point features are **Facilities**. Ordinary English phrases such as "World Heritage site" and "sacred site" keep their usual meaning in prose.
- "Hex" is defined as having exactly one region, but the grid file also lists coast-ring cells, which have none. Resolved (retrofit, 2026-11-28): a bare "hex" means a **Land hex**; the others are coast-ring cells.
- "Capital city" had no test for which regions are in one. Resolved (retrofit, 2026-11-28): membership follows the ABS Greater Capital City Statistical Areas. The Gold Coast, the Sunshine Coast, Newcastle and Wollongong are therefore not capital cities, although their regions are also smaller than a hex.
- "District" said almost all districts sit inside capital cities. Measured on the boundary file (retrofit, 2026-11-28): at a 40 km hex width, 216 regions are smaller than one hex, and 35 of them are outside the capital cities and the Other Territories. The definition now says so.
- "Displaced hex" needed a test. Resolved (retrofit, 2026-11-28): a hex is displaced when it shares no land with its region's true boundary.
- "Enlargement factor" was defined for capital cities only, but seating also enlarges the four city groups named above. Resolved (session 2.2, 2026-11-28): the factor is drawn area over true area for any region or group, and the eleven places drawn at 1.5 times or more are the **Enlarged cities**. The on-map note covers all eleven. Darwin is drawn at 0.9 times and is not one.
- "The four external territories" (session 1.2 field notes) means the ABS **Other Territories**. Only three are external; Jervis Bay is on the NSW coast.
- "Fallback" has three uses. Write **Fallback badge**, "fallback ruling" (for a source) or "renderer fallback" in full.
- "Tier" has three uses. Write **Source tier**, **Tier tag** or "model tier" in full.
- "Share card" and "share image" were used for the same thing. Resolved (retrofit, 2026-11-28): the share card is the design, and the **Share image** is the generated picture.
- "40 km across" and "hex size" both mean **Hex width**.
- "Inset hex" listed three hexes. Lord Howe Island turned out to be a region the grid could not seat, and Renzo made it a fourth inset hex on 2026-11-28. An inset region is therefore not always an external territory.
- "Token" could mean a design token or a round icon on the map. Resolved (session 4.1, 2026-11-28): a token is a **Design token**; the icon is a **Marker**.
- "Feature" is used in PLAN §7 for the terrain flags and in everyday speech for points on a map. Resolved (session 4.1, 2026-11-28): write **Terrain feature**; points are **Facilities** and **Wonders**.
- "Split by water" was first tested on true geography: a region alone on its landmass. Resolved (after the first sweep, 2026-11-28): it is tested on the drawn grid. Shark Bay and the Cobourg Peninsula are on the mainland in reality, but at some hex widths sea cells cut them off.
