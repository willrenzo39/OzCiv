# Task Progress Checkpoint

**Last Updated:** 2026-11-29 (rulings after session 3.1b, Fable)
**Project:** OzCiv
**Branch:** p3/3.1b-rulings, cut from `main` at `e14a136`. Committed. Not pushed.

---

## Current Task Understanding

Session 3.1b built the wonders list and the loader (PR #11, merged) and stopped the other two curated lists, because three sites refuse the pipeline's client. It left three questions for Fable. This pass rules on them. It writes no code.

---

## Progress Made This Session

- Readiness pass merged as PR #10; session 3.1b started, checked and merged as PR #11.
- Confirmed the three refusals with the honest client: TEQSA and AIMS never answer, Pawsey returns 403.
- Measured each wonder's distance outside its nearest region, and both candidates for two pins.
- Ruled: a refused page is saved from a browser by Renzo and cited; the Bunda Cliffs are re-pinned to the Head of the Bight; the Budj Bim pin stays.
- 3.1b gained a "Second part" and a seventh acceptance check; 3.1c's check 9 gained a 10 km limit for land wonders.
- Docs: PHASES, ADR-0010 (one line), DATA_AUDIT field notes, the retro, the handoff.

---

## What's Left To Do

- [ ] Renzo: push `p3/3.1b-rulings`, open the PR, merge.
- [x] The three browser copies are in `data/interim/curated/`: Pawsey and AIMS read by Claude in Renzo's Chrome, TEQSA's register saved by Renzo (44 providers).
- [ ] Opus: 3.1b's second part, then 3.1c, 3.1d; 3.1e any time after 3.1c.
- [ ] Renzo, before 3.1f: the two Köppen grids and the unpacked forest raster.
- [ ] Renzo, before 3.3: read the Bureau's terms for the Köppen grid.
- [ ] Fable: session 3.2 after 3.1d.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| A refused page is saved by hand and cited | ADR-0010 already names a one-off read by hand; the pipeline still never poses as a browser |
| Bunda Cliffs pinned at the Head of the Bight | The cliffs' own Wikidata point is 41.4 km out to sea; the region is the same either way |
| Budj Bim pin stays on the heritage areas | The traps are there, not on the volcano; both points are in the same region |
| No new rule for the other wonders on water | 3.1c already attaches a wonder to its nearest region |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `docs/PHASES.md` | 3.1b rulings 3, 7 and 10, check 7, "Second part"; 3.1c ruling 5 and check 9; readiness table |
| `docs/decisions/0010-honest-client.md` | One consequence line |
| `docs/DATA_AUDIT.md` | Three field notes |
| `docs/retro.md` | One ship-loop entry, proposed |
| `HANDOFF.md`, `docs/handoff-archive/2026-11-29-after-3.1b.md` | Rewritten; previous one archived |

---

## Notes for Next Session

- Rulings 5 and 7, as rewritten, were not read by a second agent as the builder. I parsed the saved pages myself with a scratch script.
- TEQSA's register still lists The University of Adelaide and the University of South Australia beside Adelaide University. The list follows the register; session 3.2 decides whether all three count.
