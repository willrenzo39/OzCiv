# Task Progress Checkpoint

**Last Updated:** 2026-11-28 (session 2.2, grid sign-off)
**Project:** OzCiv
**Branch:** p2/2.2-grid-sign-off, cut from `main` at `a4735e0`. Pushed; PR #7 is open.

---

## Current Task Understanding

Session 2.2 (PHASES §4) is the Fable gate for the hex grid. It chooses the hex width from the session 2.1 sweep, rules on the soft-target misses, the overrides, the enlarged city groups, the inset hexes and the landmass names, and freezes `data/frozen/grid.v1.json`. It changes configuration only; code changes go on the tier-tagged list.

---

## Progress Made This Session

- Chose **28 km** (11,329 land hexes). Decision record: `docs/decisions/0012-hex-width-and-grid-freeze.md`.
- Found that the swept grids moved outback borders by up to 150 km (1,109 displaced hexes in large regions at 28 km). Cause: the centre weight in the seating cost. Changed it from 0.05 to 0.0005; one re-run. Displaced hexes are now 187, all city districts.
- Wrote eight overrides and named fifteen landmasses. Placed the four inset hexes in `scripts/ozciv/grid/insets.json`.
- Froze the grid: sha256 `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3`. Two builds were byte-identical.
- Updated PLAN, PHASES, the glossary, DATA_AUDIT and the retro. Rewrote `HANDOFF.md`.

---

## What's Left To Do

- [x] Renzo confirmed 28 km and the inset placement (2026-11-28).
- [x] Renzo confirmed the names and the Torres Strait hex (2026-11-28). PR #7 is open.
- [ ] Renzo: merge PR #7.
- [ ] Opus 3.1a: ABS core. Already unblocked.
- [ ] Fable 4.1: visual direction, any time before 3.1b.
- [ ] Opus chore: a test that pins the frozen grid's hash and schema.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| Hex width 28 km, not D3's 40 km | The only width that keeps Adelaide east of the gulf, meets the city displacement target and draws Sydney at 2.6× instead of 5.3× |
| Centre weight 0.05 → 0.0005 | At 0.05 the term outweighed everything in large regions and bent state borders; at 0.0005 it stays under 1 everywhere and only breaks ties |
| Eight overrides | Port Phillip and Western Port as bays, Shark Bay whole, Tasman Peninsula, Dirk Hartog Island, the tip of Cape York, the Torres Strait |
| "Enlarged city": eleven places drawn at 1.5× or more | The note must cover the Gold Coast, Sunshine Coast, Newcastle and Wollongong as well as seven capital cities; Darwin is at 0.9× |
| Inset placement is config, not frozen | Where the insets sit is a look-and-feel choice for Renzo and session 4.1 |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `data/frozen/grid.v1.json` | New: the frozen grid |
| `scripts/ozciv/grid/seating.py`, `landmask.py`, `overrides.json`, `grid.schema.json`, `insets.json` | Configuration: weight, landmass names, overrides, a description, inset placement |
| `scripts/tests/test_seating.py`, `test_landmask.py`, `test_grid_build.py` | Five tests that depended on the old state |
| `reports/grid/28/`, `reports/grid/summary.md` | The frozen grid's metrics and contact sheet |
| `docs/decisions/0012-…md`, `docs/PLAN.md`, `docs/PHASES.md`, `docs/GLOSSARY.md`, `docs/DATA_AUDIT.md`, `docs/retro.md`, `HANDOFF.md` | The rulings and the hand-off |

---

## Notes for Next Session

- One 28 km build takes about three minutes, and its log only appears at the end.
- `reports/grid/32/`, `40/` and `48/` are still the session 2.1 sweep (old weight, no overrides).
- Fresh clone of `6ec050e`: the frozen file has the same sha256 there, `uv sync --locked` passes, and pytest gives 136 passed. Its `data/raw/` holds only `manifest.json`, so the build itself was not re-run in the clone.
