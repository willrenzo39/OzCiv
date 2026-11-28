# Task Progress Checkpoint

**Last Updated:** 2026-11-28 (session 4.1, visual direction)
**Project:** OzCiv
**Branch:** p4/4.1-visual-direction, cut from `main` at `ceede83`. Committed. Not pushed.

---

## Current Task Understanding

Session 4.1 (PHASES §6) is the Fable gate for how OzCiv looks. It writes `docs/DESIGN.md`, builds the key-screen mock and the share card, and writes the terrain rules that session 3.1b computes. Renzo signs off the taste calls.

---

## Progress Made This Session

- Renzo picked direction C, "Screenprint", from three directions drawn on the frozen grid with real figures, and ruled that only gazetted place names are shown (ADR-0013).
- `docs/DESIGN.md`: design tokens, map rules by zoom tier, terrain classes and features with their rules and checks, the panel's first, second and never, both layouts, the four homes of the "cities enlarged" disclosure, inset hexes, the share card.
- `design/mock.html`, `design/share-card.html`, `design/icons.svg` (32 icons), `design/directions-4.1.jpg` (the three directions shown).
- Elevation rules calibrated on the real ETOPO 2022 grid: 18 alpine, 198 mountain, 863 hill and 15 salt-lake hexes.
- Forest rule written from the real attribute table. Its threshold and the climate grid's codes were not tested against their files; DESIGN.md §4.4 gives 3.1b the checks.
- Docs: PLAN §7, §8.3 and §11.1 point at DESIGN.md; PHASES has the 4.1 result, "Carried from session 4.1" and the readiness table; glossary terms; DATA_AUDIT field note; retro, with the ship-loop entry for 3.1a.

---

## What's Left To Do

- [ ] Renzo: look over the final mock; push `p4/4.1-visual-direction`, open the PR, merge.
- [ ] Renzo, before 3.1b: the Köppen grid and its licence, the forest raster unpacked, the FIRMS decision.
- [ ] Fable: readiness pass for 3.1b, then 3.2.
- [ ] Opus chore: a test that pins `grid.v1.json`'s hash and schema.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| Direction C, "Screenprint" (Renzo) | Reads as Australia, and as its own thing, at link-preview size |
| Gazetted place names only (Renzo) | Every label has a source a stranger can check |
| Hills and mountains by relief, not height | Australia is flat; height alone marks tableland |
| Salt lake from elevation alone | No new source; only Kati Thanda–Lake Eyre is below sea level |
| A layer's colour step is the yield | The map and the panel's number agree |
| "Why this badge" sits under the badge; the phone peek has no yields | It is what a sceptic checks first; a yield needs its real figure beside it |
| A displaced hex shows its region's ground, measured over one hex's worth of it | PLAN §6.4; relief depends on the size of the area measured |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `docs/DESIGN.md`, `docs/decisions/0013-visual-direction-and-place-names.md` | New |
| `design/mock.html`, `design/share-card.html`, `design/icons.svg`, `design/directions-4.1.jpg` | New |
| `docs/PLAN.md`, `docs/PHASES.md`, `docs/GLOSSARY.md`, `docs/DATA_AUDIT.md`, `docs/retro.md` | Pointers, result, terms, field note, retro |
| `HANDOFF.md`, `docs/handoff-archive/2026-11-28-after-3.1a.md` | Rewritten; previous one archived |

---

## Notes for Next Session

- The mock's views: add `#view=national`, `#view=sydney` or `#view=insets` to its address; `#layer=gold`; `#notes=1`; `#sheet=peek|half|full` at phone width.
- The mock and the share card were assembled by scratch scripts that are not in the repo. Edit the HTML directly, then run `npx prettier --write design/`.
- Nothing under `data/`, `scripts/` or `src/` changed.
