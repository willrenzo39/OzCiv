# Task Progress Checkpoint

**Last Updated:** 2026-11-29 (the 3.3 readiness pass, Fable)
**Project:** OzCiv
**Branch:** p3/3.3-readiness, cut from `main` at `a7ee680`. Merged as PR #18. The Remote Country sentence change is on `p3/3.3-remote-country-sentence`.

---

## Current Task Understanding

The readiness pass for session 3.3 (scoring and export): decide whether it is one session's work, write each ticket to the standard of 3.1c to 3.1e, measure every expected value, and run every formula on the real data. Docs only. The full state is in `HANDOFF.md`; the tickets are "Sessions 3.3a to 3.3e" in `docs/PHASES.md`.

---

## Progress Made This Session

- 3.3 split into five tickets: 3.3a scoring, 3.3b the map files, 3.3c the region files, 3.3d Receipts, 3.3e the terrain file. Only 3.3e needs terrain and the Bureau's terms.
- Every acceptance value measured from the committed files and from one cached run of the pipeline's merged functions. A second evaluator, written from the two configs alone, reproduces all 5,100 cells of the golden file.
- Each site file mocked from the real data: about 245 KB gzipped against a 500 KB budget.
- PLAN §7, DESIGN.md §2.1, §4.1 and §9, the glossary and ADR-0014's status brought into line. A field note in `DATA_AUDIT.md`. No code or data changed; 295 tests pass.

---

## What's Left To Do

- [x] Renzo: review and merge PR #18 (merged 2026-11-29).
- [x] Renzo: rule on the Remote Country sentence: yes, 2026-11-29. Changed on `p3/3.3-remote-country-sentence`.
- [ ] Renzo: review and merge that branch's pull request, before 3.3c.
- [ ] Renzo: the three terrain files for 3.1f, and the Bureau's terms for 3.3e.
- [ ] Opus: 3.3a, then 3.3b, 3.3c and 3.3d, each after the one before is merged.
- [ ] Opus: 3.1f, then 3.3e.
- [ ] Fable: the readiness passes for 4.2 and phase 5.

---

## Important Decisions Made

- Terrain is its own site file, so everything else ships before the Bureau's terms are read.
- The evaluator scores the region table as written, so the golden test runs in `pytest` on committed files.
- Acceptance checks on site files run in `pytest` on the committed files; `ozciv build` stops if its region table differs from the audited one.
- The three universities that do not count are marked in a `counted` column and get no row in `places.points`.
- Nearest wonders are measured along the ellipsoid.

---

## Not Verified

- No ticket has been built; the mocks are not the code.
- 3.3e's expected values depend on 3.1f, which is not built.
- The label periods of the Data by Region measures against the ABS metadata.
