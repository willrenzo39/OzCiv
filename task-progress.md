# Task Progress Checkpoint

**Last Updated:** 2026-11-28 (session 2.1, with the 2.1b continuation)
**Project:** OzCiv
**Branch:** p2/2.1-grid-generator. PR #6 is open; the 2.1b commit is local and not pushed.

---

## Current Task Understanding

Session 2.1 (PHASES §4) builds the hex-grid generator and sweeps four candidate widths (28, 32, 40, 48 km) into `reports/grid/`. It chooses nothing and freezes nothing; that is session 2.2 (Fable). The first sweep failed 28 and 32 km on lattice-isolated peninsulas. Fable then amended ruling 13 (Q1, option a) and confirmed six interpretations (Q2). The 2.1b continuation applied both, and session 2.1's acceptance now holds at all four widths.

---

## Progress Made This Session

- Hex maths, land mask, seating (min-cost flow plus repair pass), metrics, the grid file with its JSON Schema, contact sheets, and the CLI. 136 tests, with no network and no data files.
- 2.1b: `seating.repair` keeps a leftover stray piece that touches no other region and lists its region as split by water. `metrics.unexcused_splits` checks that independently. The summary has a "capacity-1 arc cost capped" column.
- Sweep: all four widths pass every hard invariant. Two runs are byte-identical. The 40 and 48 km grids are unchanged by 2.1b.
- Reviews: three subagents (quality, security, spec), plus Codex on PR #6. All findings are fixed or listed in `HANDOFF.md`. `uvx pip-audit`: no known vulnerabilities.

---

## What's Left To Do

- [x] Q1 and Q2 ruled by Fable and implemented (2.1b).
- [ ] Renzo: push the 2.1b commit to PR #6 and merge it.
- [ ] Fable 2.2: grid sign-off from `reports/grid/summary.md`.
- [ ] Opus 3.1a: after PR #6 is merged.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| Split by water is judged on the drawn grid (Fable, Q1) | Shark Bay and the Cobourg Peninsula are cut off by sea cells at 28 and 32 km; the list stays derived |
| Big negative cost capped at the solver's limit (Fable, Q2) | OR-Tools rejects larger costs; the "every capacity-1 arc is used" assertion keeps the solve exact |
| `--sweep` carries on past a failed width and exits 1 | 2.2 still gets every width that works |
| `reports/grid/` is committed | Renzo reads the summary and contact sheets at 2.2 without running anything |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `scripts/ozciv/hexmath.py`, `scripts/ozciv/grid/*` | The generator; 2.1b changed `seating.py`, `metrics.py` and `build.py` |
| `scripts/tests/test_{hexmath,landmask,seating,grid_metrics,grid_build}.py` | Tests |
| `reports/grid/` | All four candidates and the summary |
| `docs/PHASES.md`, `docs/GLOSSARY.md`, `docs/PLAN.md` | Fable's ruling (committed with 2.1b) |
| `HANDOFF.md`, `docs/DATA_AUDIT.md`, `docs/retro.md` | Session end |

---

## Notes for Next Session

- A sweep takes about 10.5 minutes, and its log only appears at the end. Run it in the background.
- Fresh clone of `c1e87a4`: `uv sync --locked` then pytest, 136 passed. Its `data/raw/` holds only `manifest.json`.

---

## Commands to Resume

```bash
cd C:/Users/RenzoWill/Documents/OzCiv
git switch p2/2.1-grid-generator
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv grid --sweep     # ~10.5 min, exits 0
```
