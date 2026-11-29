# Task Progress Checkpoint

**Last Updated:** 2026-11-29 (session 3.2, scoring calibration, Fable)
**Project:** OzCiv
**Branch:** p3/3.2-scoring-calibration, cut from `main` at `2ccdfdd`. Committed. Not pushed.

---

## Current Task Understanding

Session 3.2 is the Fable gate that sets the badge rules and the yields against the real distributions and freezes them in two config files. The full state and gate are in `HANDOFF.md`; the decisions are in `docs/decisions/0014-scoring-calibration.md`.

---

## Progress Made This Session

- `data/frozen/badges.config.json` and `data/frozen/yields.config.json` written; frozen when the branch is merged.
- `reports/scoring_calibration.csv`: the result for all 340 regions, from a scratch evaluator outside the pipeline.
- All 23 litmus regions land on an expected badge; the three coverage limits hold.
- PLAN §7, §8.1 and §9, the glossary and `docs/PHASES.md` brought into line. No code changed; 295 tests pass.

---

## What's Left To Do

- [ ] Renzo: review the branch and ADR-0014; say whether to push and open the PR; merge.
- [ ] Renzo: the three terrain files for 3.1f.
- [ ] Fable: the 3.3 readiness pass.
- [ ] Opus: 3.1f, then 3.3.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| A spread unit is the median-to-90th-percentile distance | The median absolute deviation is 0 for generation, which gave every Powerhouse an infinite margin |
| Science is the mean of three percentile ranks | Standardised, the professional-jobs share ran to 16 where the other two stopped near 5 |
| Finance District replaces Science Campus and Knowledge Suburb | Without it the badge lands on two regions, under the limit of three |
| Fallback badges reordered and re-thresholded | Wagga Wagga was Country Shire, Blacktown was Inner City, the Adelaide Hills were Suburbia |
| Cyclone Alley and Disaster-Prone use numbers, not "top tenth" | Ties made the top tenth 40 and 45 regions |

---

## Not Verified

- The scratch evaluator is the only implementation; 3.3's evaluator is the second.
- No second agent has read the configs as the 3.3 builder.
