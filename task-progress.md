# Task Progress Checkpoint

**Last Updated:** 2026-11-28 13:40
**Project:** OzCiv
**Branch:** p1/1.2-source-recon

---

## Current Task Understanding

Session 1.2 (Source recon) of the OzCiv build: fetch every Tier A source, profile and reconcile it, and rule every Tier B/C source go, fallback or cut. This closes Phase 1. Next is session 2.1 (grid generator, Opus, effort high).

---

## Progress Made This Session

- `ee3d0e7`: the Tier A fetchers and parsers, download verification in `fetch.py`, `ozciv audit`, and the rulings CSV. The commit message lists what's in it.
- Acceptance results are in `HANDOFF.md` Gate status. They were checked against the real cache, and the code against a fresh clone (64/64 tests).
- The numbers and the surprises are in `docs/DATA_AUDIT.md`: the generated section, plus the 2026-11-28 session 1.2 field notes.
- A two-axis review (quality, security, spec) ran on Sonnet. The fixes applied are in the same commit; what was left is listed in `HANDOFF.md`.

---

## What's Left To Do

- [ ] Renzo: push `p1/1.2-source-recon` and open a PR (CI needs "Site" and "Pipeline" to pass), then merge.
- [ ] Renzo: read BOM's copyright terms in a browser (Köppen file, B9). Download the Köppen NetCDF by hand when session 3.1b needs it.
- [ ] Renzo: confirm the NASA FIRMS terms (C2) before any derived fire data ships.
- [ ] Session 2.1: the grid generator (PHASES §4).

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| `parse()` returns a broad tidy table now; 3.1a narrows it to metrics | Profiling needs the real tables; the metric choice is 3.1a's spec |
| Rulings live in `data/curated/source_rulings.csv` and render into the AUTO block | The go/no-go table sits inside the regenerated markers, so it needs a committed source |
| A8 keeps Tables 1 and 5 | PLAN names Table 1 but describes employee income, which is Table 5 |
| C1 cut, without searching for another rainfall source | Tier C is optional, PLAN names no fallback, and drought is "if kept" throughout |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `scripts/ozciv/sources/a1_…a8_*.py`, `_abs.py`, `_read.py` | One module per Tier A source |
| `scripts/ozciv/fetch.py` | Open-check plus one retry, per-download headers, repository URL in the client name |
| `scripts/ozciv/audit.py`, `cli.py` | `ozciv audit` (exits 1 if the reconciliation fails) |
| `data/raw/manifest.json` | 17 entries |
| `data/curated/source_rulings.csv` | 22 rulings, each with a source link |
| `docs/DATA_AUDIT.md` | Generated section and field notes |

---

## Notes for Next Session

- `ozciv audit` takes about 3 minutes, almost all of it reading the seven mesh-block workbooks with openpyxl. If that hurts, cache the parsed table as parquet (`pyarrow` is approved).
- The Bash tool's heredocs broke twice on nested quotes. Write edit scripts to the scratchpad with the Write tool instead.

---

## Skills likely useful next session

- `tdd` — grid generator (session 2.1)
- Context7 — GeoPandas, Shapely and OR-Tools before coding (PHASES §1 rule 6)

---

## Commands to Resume

```bash
cd C:/Users/RenzoWill/Documents/OzCiv
git switch main && git pull   # after the 1.2 PR is merged
uv run --project scripts ozciv fetch   # refills data/raw if it's empty
uv run --project scripts pytest scripts/tests
```
