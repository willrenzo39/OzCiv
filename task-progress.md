# Task Progress Checkpoint

**Last Updated:** 2026-11-29 (session 3.1e, per-hex hazards and where points are drawn, Opus)
**Project:** OzCiv
**Branch:** p3/3.1e-hexes, cut from `main` at `06e60aa`. Committed. Not pushed.

---

## Current Task Understanding

Session 3.1e takes the 3.1c hazard joins down to each land hex of `grid.v1` and decides which hex each facility and wonder is drawn on, so session 3.3 can export both from functions that already exist. The full state and gate are in `HANDOFF.md`.

---

## Progress Made This Session

- `scripts/ozciv/hexes.py`: `hex_hazards` and `point_hexes`, test-first (21 new tests; 295 in all).
- `ozciv audit` runs both, writes a Hexes table with two sha256 hashes into `DATA_AUDIT.md`, prints the hashes, and runs the seven acceptance rows: all pass on the real files.
- Finish line green; two audit runs byte-identical. Review (quality, security, spec) done and fixes applied.

---

## What's Left To Do

- [ ] Renzo: push `p3/3.1e-hexes`, open the PR, merge.
- [ ] Fable: the wonder-at-sea distance reading (HANDOFF still-needs-Fable); session 3.2.
- [ ] Opus: 3.1f after this merges and Renzo's terrain files are in place.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| `hex_hazards` built once per audit; row order checked, cross-run hash by the finish line | It takes 72 s; a second build would push the audit past 7 minutes |
| Antimeridian filter moved into `places.projected_segments` | Region and hex cyclone counts must use one segment set for acceptance 5 to hold |
| At-sea fallback measured from the wonder's true position | Ticket silent on the origin; moot on today's data |

---

## Notes for Next Session

- Session 3.3 can pin the two hashes in `HANDOFF.md` / `DATA_AUDIT.md`'s Hexes table.
- `ozciv audit` now takes about 6 minutes.
