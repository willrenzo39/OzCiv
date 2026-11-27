# OzCiv glossary

The agreed words for OzCiv, a hex-grid strategy-board map of Australia where each statistical region is a clickable territory carrying sourced public data. Use these terms in code, tests, commits, PRs and docs. Moved from PLAN §3 and ratified in session 1.0, 2026-11-28.

## Map

**Region**:
One ABS SA3 (2021 boundaries); the unit all statistics attach to.
_Avoid_: area, zone, LGA (unless you mean an actual council)

**Hex**:
One cell of the grid, with a position, a terrain and exactly one region.
_Avoid_: cell, tile (in code)

**Territory**:
All the hexes belonging to one region.
_Avoid_: using bare "territory" for a jurisdiction; write "state or territory", "Northern Territory" or "external territory" in full

**Seat hex**:
The one hex in a territory that carries the region's name banner.
_Avoid_: capital hex, home hex

**District**:
A region whose territory is a single hex; almost all sit inside capital cities.

**Capital city**:
One of the eight state and territory capitals (Greater Sydney etc.); the only meaning of "capital".
_Avoid_: capital (for a seat hex)

**Seating**:
The step that assigns hexes to regions so every region has at least one.

**Displaced hex**:
A hex lying outside its region's true boundary because of seating.

**Enlargement factor**:
A capital city's drawn area divided by its true area.

**Inset hex**:
One of the three hexes drawn off the mainland grid for Christmas Island, the Cocos (Keeling) Islands and Norfolk Island.

**Tile**:
Interface copy only: what a visitor clicks. In code say region or hex.

## Data and scoring

**Metric**:
A raw statistic with a unit, a source and a year.
_Avoid_: stat, indicator, score

**Yield**:
A 1–10 decile score derived from one metric or a stated composite.
_Avoid_: rating, power score

**Layer**:
A map view coloured by one metric.

**Badge**:
A region's single primary specialty, decided by rule.
_Avoid_: specialty tag, trait

**Trait**:
A secondary tag; a region has at most three.

**Litmus region**:
A region whose badge we can predict, used to test the badge rules.

**Bridge**:
The mesh-block lookup that converts LGA or postcode data to regions.
_Avoid_: concordance, crosswalk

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

**Site**:
The OzCiv website itself.
_Avoid_: site (for a point feature; say facility)

## Relationships

- A **Region** has exactly one **Territory**; a **Territory** has one or more **Hexes** and exactly one **Seat hex**.
- A **Region** whose **Territory** is one **Hex** is a **District**; its only hex is also its **Seat hex**.
- **Seating** produces **Displaced hexes**, and these give each **Capital city** its **Enlargement factor**.
- A **Yield** comes from one or more **Metrics**; a **Layer** shows one **Metric**.
- A **Region** has exactly one **Badge** and up to three **Traits**.
- **Wonders** and **Facilities** each sit in one **Hex**. Several may share a hex.

## Example dialogue

> **Dev:** "Parramatta ended up two hexes west of its true boundary. Is that a bug?"
> **Renzo:** "No. It's a **District** inside a **Capital city**, so **Seating** pushed it out, and that hex is a **Displaced hex**. As long as the **Enlargement factor** note for Sydney is on the map, it's working as designed."
> **Dev:** "And the banner goes on the **Seat hex**, not the hex nearest the CBD?"
> **Renzo:** "Right. Each **Territory** has its own **Seat hex**. The word 'capital' is only for the **Capital city**."

## Flagged ambiguities

- "Territory" also names jurisdictions (NT, ACT, external territories). Resolved: a bare "territory" always means a region's hexes; jurisdictions are written in full.
- "Capital hex" clashed with "capital city". Resolved: renamed **Seat hex**, and the schema field is `seatHex`.
- "Site" meant both a point feature and the website. Resolved: point features are **Facilities**. Ordinary English phrases such as "World Heritage site" and "sacred site" keep their usual meaning in prose.
