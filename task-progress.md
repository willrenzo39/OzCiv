# Task Progress Checkpoint

**Last Updated:** 2026-11-28 (session 3.1a, ABS core)
**Project:** OzCiv
**Branch:** p3/3.1a-abs-core, cut from `main` at `75c3a92`. Committed (`8b886af` and the commit after it). Not pushed.

---

## Current Task Understanding

Session 3.1a (PHASES §5) computes every ABS-based metric for the 340 regions. It builds the mesh-block bridge for council and postcode data, and makes `ozciv audit` fill the Joins and Metrics tables and run the real-data checks. Twelve rulings in the ticket fix the definitions; nothing needed a new design decision.

---

## Progress Made This Session

- `scripts/ozciv/metrics.py`: `region_metrics(tables)` gives 60 metrics, `state` and `in_capital_city`, with a `flag_<id>` column for each metric (`not_published` / `low_count`).
- `scripts/ozciv/bridge.py`: `weights`, `to_regions` and `coverage`, for councils 2021–2025 and postcodes 2021.
- `ozciv audit`:
  - adds the Joins and Metrics tables;
  - fails on the reconciliation, any of the ten spot values, the `INCOME_2` cross-check, or the bridge checks;
  - the bridge checks are the mesh-block total against the Census, and ruling 3's arithmetic.
- `data/curated/spot_values.csv`: ten values, read from ABS pages with the honest client.
- A reviewer subagent found no metric errors. Its seven findings on the checks and the bridge were fixed test-first.
- Docs: PHASES result, a DATA_AUDIT field note, retro, `HANDOFF.md`.

---

## What's Left To Do

- [ ] Renzo: push `p3/3.1a-abs-core`, open the PR, merge.
- [ ] Fable 4.1: visual direction, before 3.1b.
- [ ] Fable: readiness pass for 3.1b, then 3.2. HANDOFF lists what 3.2 should rule on.
- [ ] Opus chore: a test that pins `grid.v1.json`'s hash and schema.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| Flags as `flag_<id>` columns beside each metric | Ruling 1 asks for "a flag for each missing value"; PLAN §7's `flags` record maps onto them one to one |
| Bridge functions take `mesh_blocks=` keyword-only | Keeps ruling 3's signatures and lets tests pass in made-up mesh blocks |
| Joins table: sources against the 340 regions; bridge editions against their source units | Shows which regions each source misses, and which units each edition leaves unmatched (ruling 12) |
| National employed spot value derived from QuickStats | No ABS page states it as one figure; the CSV note shows the arithmetic |
| Bridge checked against the Census total within 0.05% | Ruling 3's own checks pass on any parse; this one catches a truncated or mis-joined mesh-block file |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `scripts/ozciv/metrics.py`, `scripts/ozciv/bridge.py` | New modules |
| `scripts/ozciv/audit.py`, `scripts/ozciv/cli.py` | Checks, Joins and Metrics tables, exit code |
| `scripts/tests/test_metrics.py`, `test_bridge.py`, `test_audit.py`, `test_cli.py` | 43 new tests (136 → 179), made-up inputs only |
| `data/curated/spot_values.csv` | New |
| `docs/DATA_AUDIT.md`, `docs/PHASES.md`, `docs/retro.md`, `HANDOFF.md` | Generated tables, field note, result, hand-off |

---

## Notes for Next Session

- Finish line, run on this machine: `uv sync --locked` passes; pytest gives 179 passed; `ozciv audit` exits 0 twice and the second run leaves `DATA_AUDIT.md` byte-identical.
- Fresh clone of `8b886af` (only `manifest.json` in `data/raw/`): `uv sync --locked` passes and pytest gives 179 passed.
- `ozciv audit` takes about 3 minutes; parsing the A3 mesh-block workbooks is 2.5 of them.
