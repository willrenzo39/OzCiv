# Task Progress Checkpoint

**Last Updated:** 2026-11-28 13:25
**Project:** OzCiv
**Branch:** p1/1.3-ship-loop-retrofit (PR #4 is merged; one follow-up commit for the Lord Howe ruling is pushed and needs its own PR)

---

## Current Task Understanding

Phase 1 of OzCiv is merged. This session was a Fable, docs-only pass that retrofitted Renzo's `ship-loop` skill onto the project: glossary and decision records backfilled, a retro on the sessions so far, and the next tickets checked for readiness. The next build session is 2.1 (grid generator, Opus, effort high).

---

## Progress Made This Session

- Glossary backfilled: see the diff of `docs/GLOSSARY.md` (46 terms, two new sections, ten flagged ambiguities).
- Decision records `docs/decisions/0002` to `0010` written as accepted; `0011` (data licence rule) written as proposed.
- Seven ship-loop retro entries appended to `docs/retro.md`, all `proposed`.
- Tickets tightened in `docs/PHASES.md`: 2.1 and 3.1a are Opus-ready; 2.2, 3.1b and 4.1 updated. The readiness table is in PHASES §2.
- Phase 1 → 2 gate confirmed against the files on disk. Evidence is in `HANDOFF.md`, Gate status.
- Measured the plan's geometry estimates on the real boundaries. The numbers are in the `docs/DATA_AUDIT.md` field note "Readiness check before session 2.1".

---

## What's Left To Do

- [ ] Renzo: the nine Renzo-only items in `HANDOFF.md`. The one that blocks work is the Lord Howe follow-up PR (blocks 2.1).
- [ ] Session 2.1: grid generator (PHASES §4), after this branch is merged.
- [ ] Session 4.1: visual direction (Fable). It can run now.
- [ ] Fable: readiness pass for 3.1b after 2.2 and 4.1, and for each later session before it starts.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| Rulings for session 2.1 live in PHASES §4, not in PLAN §5 | The retrofit prompt limits ticket tightening to PHASES; PLAN was changed only where session 1.2 made it false |
| Lord Howe Island is a fourth inset region (Renzo, 2026-11-28) | The seating step cannot reach it, 564 km offshore; see `docs/decisions/0006-off-map-inset-hexes.md` |
| A 28 km candidate was added to the 2.1 sweep | Measured figures favour smaller hexes; it adds a candidate and overturns nothing in D3 |
| The whitelist of split regions is derived from landmasses | PLAN §5.4 named a whitelist without saying who writes it; a derived rule leaves no hand-kept list |
| 3.1a may run before 2.2 | It needs no grid; only the shared lockfile ties it to 2.1 |
| The licence rule is a proposed record, not an accepted one | Session 1.2 cut the drought source under a rule nobody had written; the rule itself is Renzo's call |

---

## Key Files Modified

| File | Changes |
|------|---------|
| `docs/GLOSSARY.md` | Backfilled terms, sections and ambiguities |
| `docs/decisions/0002`–`0011` | New decision records |
| `docs/retro.md` | Ship-loop retro section |
| `docs/PHASES.md` | Readiness table; tickets 2.1, 2.2, 3.1a, 3.1b, 4.1; Phase 1 gate status |
| `docs/PLAN.md` | Drought removed, A8 table corrected, record links, §6.9 |
| `docs/DATA_AUDIT.md` | One field note |
| `HANDOFF.md`, `docs/handoff-archive/2026-11-28-after-1.2.md` | New handoff; the previous one archived |

---

## Notes for Next Session

- PR #4 is merged. The Lord Howe ruling is a follow-up commit on the same branch and needs a PR and a merge before 2.1 starts.
- Session 2.1 must branch from a `main` that includes this branch, or it will read the old ticket.
- The measurement scripts were scratch files and are not in the repo. Session 2.1's `metrics.json` is meant to reproduce the figures.

---

## Skills likely useful next session

- `tdd` — grid generator (session 2.1)
- `ship-loop` — the retro entry after 2.1 hands off
- `frontend-design` — session 4.1, if that runs next

---

## Commands to Resume

```bash
cd C:/Users/RenzoWill/Documents/OzCiv
git log --oneline -1                # the retrofit commit, on p1/1.3-ship-loop-retrofit
# after Renzo merges the Lord Howe follow-up PR:
git switch main && git pull
git switch -c p2/2.1-grid-generator
uv run --project scripts ozciv fetch   # refills data/raw if it is empty
```
