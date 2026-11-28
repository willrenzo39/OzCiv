# Task Progress Checkpoint

**Last Updated:** 2026-11-28 (session 2.1)
**Project:** OzCiv
**Branch:** p2/2.1-grid-generator. Committed, not pushed, no PR.

---

## Current Task Understanding

Session 2.1 (PHASES §4) builds the hex-grid generator and sweeps four candidate widths (28, 32, 40, 48 km) into `reports/grid/`. It chooses nothing and freezes nothing; that is session 2.2 (Fable). The session is built and committed. Its acceptance holds at 40 and 48 km and fails at 28 and 32 km on a case ruling 13 makes fatal, which is now a still-needs-Fable question (Q1 in `HANDOFF.md`).

---

## Progress Made This Session

- Hex maths, land mask, seating (min-cost flow plus repair pass), metrics, the grid file with its JSON Schema, contact sheets, and the CLI. 132 tests, with no network and no data files.
- Real sweep: 40 and 48 km pass every hard invariant and are byte-identical over two runs. 28 and 32 km fail the repair pass at Shark Bay and the Cobourg Peninsula.
- Three-axis review run as subagents (quality, security, spec). The OR-Tools cost-range failure and seven smaller findings are fixed.
- `docs/DATA_AUDIT.md` field note "Session 2.1, grid generator"; three retro lines; two papercuts.

---

## What's Left To Do

- [ ] Fable: rule on Q1 and confirm the Q2 interpretations (`HANDOFF.md`).
- [ ] Opus 2.1b: implement Q1 and re-run `ozciv grid --sweep` twice.
- [ ] Fable 2.2: grid sign-off from `reports/grid/summary.md`.
- [x] Branch pushed and PR #6 opened; `uvx pip-audit` on the lockfile found no known vulnerabilities.
- [ ] Renzo: merge PR #6 when ready. The earlier Renzo-only items still stand.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| Big negative cost capped at the solver's limit | The ticket fixes the cost formula, not the size of "large"; ruling 11's assertion checks the result, and when it holds the optimum is exact |
| `--sweep` carries on past a failed width and exits 1 | 2.2 still gets every width that works; the failure is recorded in `failed.json` and `summary.md` |
| Lattice-isolated strays were not excused | Ruling 13 makes them fatal; changing that is a design call, so it went to Fable as Q1 |
| `reports/grid/` is committed | User story: Renzo reads the summary and contact sheets at 2.2 without running anything |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `scripts/ozciv/hexmath.py`, `scripts/ozciv/grid/*` | New generator |
| `scripts/ozciv/cli.py` | `grid --width` / `--sweep` |
| `scripts/pyproject.toml`, `scripts/uv.lock` | ortools, rasterio, matplotlib, jsonschema |
| `scripts/tests/test_{hexmath,landmask,seating,grid_metrics,grid_build}.py` | New tests |
| `reports/grid/` | summary, 40 and 48 km candidates, `failed.json` for 28 and 32 km |
| `.prettierignore` | `reports/` |
| `HANDOFF.md`, `docs/DATA_AUDIT.md`, `docs/retro.md` | Session end |

---

## Notes for Next Session

- A sweep takes about 10 minutes; run it in the background. `ozciv grid --width 28 --no-pictures` reproduces the Q1 failure in about 3.5 minutes.
- `RepairError` lists the stray hexes by `(q, r)`, and the field note gives their places.

---

## Commands to Resume

```bash
cd C:/Users/RenzoWill/Documents/OzCiv
git switch p2/2.1-grid-generator
uv run --project scripts pytest scripts/tests
uv run --project scripts ozciv grid --sweep     # ~10 min; exits 1 until Q1 is ruled
```
