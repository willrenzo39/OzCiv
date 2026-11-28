# Task Progress Checkpoint

**Last Updated:** 2026-11-28 (readiness pass for 3.1b, Fable)
**Project:** OzCiv
**Branch:** p3/3.1b-readiness, cut from `main` at `a558fc6`. Committed. Not pushed.

---

## Current Task Understanding

The readiness pass checks the next build ticket against the ship-loop checklist before an unattended Opus session gets it. It writes no code. The ticket was the old session 3.1b: facilities, hazards, curated lists, terrain and the distribution report.

---

## Progress Made This Session

- Renzo cut FIRMS (C2) from version 1 and chose to unpack the forest raster by hand.
- The old 3.1b is now five tickets in `docs/PHASES.md` §5: 3.1b curated lists, 3.1c hazards and facilities by region, 3.1d the distribution report, 3.1e per-hex hazards and where points are drawn, 3.1f terrain.
- Every Tier B source was read in memory before its rule was written. That found two labels that would have been false: cyclone counts that included tropical lows, and a Black Summer share that included the north's yearly burning.
- Every acceptance check has an expected value measured by a separate script.
- Two independent reads as the builder (one Opus agent, resumed). The first found eight blocking gaps in the first draft; the second found none in the five tickets.
- Docs brought into line: PLAN, the glossary, DESIGN.md, three decision records, the rulings file, DATA_AUDIT field notes, the retro, the handoff.

---

## What's Left To Do

- [ ] Renzo: push `p3/3.1b-readiness`, open the PR, merge.
- [ ] Opus: session 3.1b (curated lists), then 3.1c, 3.1d; 3.1e any time after 3.1c.
- [ ] Renzo, before 3.1f: the two Köppen grids and the unpacked forest raster, in the folders the handoff names.
- [ ] Renzo, before 3.3: read the Bureau's terms for the Köppen grid.
- [ ] Fable: session 3.2 after 3.1d.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| FIRMS cut (Renzo) | Nothing in PLAN §8 uses it; it mostly shows routine northern burning |
| Forest raster unpacked by hand (Renzo) | No new package for one Deflate64 zip |
| Five tickets in place of one | An independent read found the first draft was more than one session's work |
| A storm counts only at 34 knots or more | Counting every track segment gives Alice Springs 28 cyclones; it has had 3 |
| Fire counts only south of 20°S | 280,664 of the 409,537 km² burnt in 2019–20 is the savanna's yearly burning |
| Session 3.2 waits for the report only | Renzo's terrain files no longer hold up scoring |
| Wonder descriptions move to the 5.1 readiness pass | Forty lines of public copy is taste, not a builder's job |
| The Bureau's terms block the terrain export, not the terrain session | The session commits only counts per class and a hash |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `docs/PHASES.md` | The five tickets; readiness table; carried items |
| `docs/PLAN.md`, `docs/GLOSSARY.md`, `docs/DESIGN.md` | Definitions, labels and pointers brought into line |
| `docs/decisions/0010`, `0011`, `0013` | One line each |
| `data/curated/source_rulings.csv`, `docs/DATA_AUDIT.md` | C2 ruled cut; five field notes |
| `docs/retro.md` | This pass's three lines |
| `HANDOFF.md`, `docs/handoff-archive/2026-11-28-after-4.1.md` | Rewritten; previous one archived |

---

## Notes for Next Session

- A build session reads its own ticket and the short section "Sessions 3.1b to 3.1f — what changed in the readiness pass", not all of PHASES.
- The probes that measured the expected values were scratch scripts and are not in the repo. Each ticket says what was measured.
- The last round of small fixes to the tickets, after the second read, was not read again by the reviewer.
- This pass ran to about 62% of its context. Start the next piece of work in a fresh session.
