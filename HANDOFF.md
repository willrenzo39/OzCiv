# HANDOFF — 2026-11-29 — after session 3.3a (Opus) — scoring built; 3.3b can start once this is merged

## State now
- **Session 3.3a is built** on branch `p3/3.3a-scoring`, from `main` at `74c9c9a`. Not pushed; no pull request.
- **The `campuses` change (rulings 1 to 3).** `data/curated/universities.csv` has a last column, `counted`: `yes` for 41 rows, `replaced` for The University of Adelaide and the University of South Australia, `no_campus` for the Australian University of Theology. `curated.load` requires it and raises on any other value. `places.points` gives a row that is not `yes` no point, so it has no campus and no hex. The Joins table reads 44 left, 41 matched, 3 unmatched, with the three named and their reasons.
- **The evaluator, `scripts/ozciv/score.py` (rulings 4 to 7).** `read_table`, `quantities`, `spread_units`, `evaluate` (returns a `Result` with `breaks` and `rows`) and `golden_rows`. Every rule comes from the two frozen configs. `evaluate` checks the configs first and raises `ValueError` on a broken one.
- **The golden test (ruling 8)** is in `scripts/tests/test_score.py`: `golden_rows` equals all 340 rows of `reports/scoring_calibration.csv` in all 15 columns, on the table before and after the `campuses` change. It passed on the first run.
- **The audit (ruling 9).** `ozciv audit` recomputes the twelve spread units with `score.spread_units` and `audit.check_spread_units` compares each with the frozen one. All twelve are equal. The generated section of `DATA_AUDIT.md` has a new Scoring table and the line "209 regions hold a badge and 131 a fallback badge." `audit.check_campuses` now also wants 41 campuses in all, 1 in Adelaide City (40101) and 3 in Sydney Inner City (11703).
- Tests: 330 collected, `pytest` exits 0. `npm run format:check` passes. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.3-readiness.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` | session 3.2 (PR #17); the Remote Country sentence changed on Renzo's yes (PR #19), 2026-11-29 |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` | session 3.2 (PR #17), 2026-11-29 |

None was touched in this session.

## Next session
- **3.3b** (Opus, effort medium): the map files. It can start once `p3/3.3a-scoring` is merged. Kickoff: `docs/PHASES.md` §1.
- Then **3.3c** and **3.3d**, each after the one before is merged.
- **3.1f** (Opus, effort medium) when Renzo's three files are in place. **3.3e** after 3.1f, 3.3d and the Bureau's terms.

## Tier-tagged open items
- **Opus-ready:**
  - 3.3b once this branch is merged; 3.3c and 3.3d after it. 3.3e when its three blockers clear. 3.1f once the three files are in place.
  - Carried: caching in `ozciv audit`; the place checks exercised only by the real-data audit; the names against the gazetteers; a test pinning `grid.v1.json`'s hash; long functions; input hashes against `manifest.json`.
- **Still-needs-Fable:**
  - 4.2's readiness pass, which must say what the terrain view draws if 3.3e is still blocked.
  - 5.1's readiness pass: how "higher than N% of regions" is worked out, which metrics the panel shows, each wonder's description (listed under "Carried from the 3.3 readiness pass" in `docs/PHASES.md`).
  - 3.3e, only if 3.1f is built differently from its ticket.
  - Carried: readiness passes for phases 5 and 6; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Renzo-only:**
  1. Review and merge the pull request for `p3/3.3a-scoring` when you want it pushed.
  2. **Judgment calls in this session you may want to overrule:**
     - `golden_rows` names the golden file's two quantity columns, `production_share` and `science`, with their formats. Ruling 4 asks for exactly that, so it is the one place `score.py` names a quantity; it is a column of the golden file, not a rule.
     - The reasons in the Joins table ("replaced by Adelaide University", "no campus of its own") are a lookup on `counted` in `audit.py`, worded as ruling 2 gives them.
     - `evaluate` raises `ValueError` if no fallback badge applies to a region, and on a condition with an unknown op, with both or neither of `metric` and `yield`, or naming a yield that does not exist. The ticket asked only for the `margin_on` checks; the frozen config passes all of these.
     - Each evaluated row also carries the region's `code`, so 3.3c can join on it.
  3. Public wording to read on 3.3c (ruling 7, the 97 labels) and 3.3d (ruling 3, titles and credits), as before.
  4. **The Bureau's terms** hold up only 3.3e: a field note in `docs/DATA_AUDIT.md` headed "The Bureau's terms for the Köppen grid" with the licence wording, the credit and the page address.
  5. Carried from earlier handoffs: three files for 3.1f; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the builders' judgment calls of 3.1b to 3.1e.

## Gate status
Session 3.3a: **done.** Not a phase gate.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | The universities are marked | pass: 44 rows, 41 `yes`, the two Adelaide rows `replaced`, theology `no_campus` | `test_curated.py::test_3_3a_1_the_universities_are_marked` |
| 2 | Campuses | pass: 41 in all, 40101 has 1, 11703 has 3; 3.1c's check 10 holds | `ozciv audit` exit 0 |
| 3 | Nothing else moved | pass: `git diff --numstat main` prints `2 2` for both reports; Hexes 860, 1 and 2 | finish line; `DATA_AUDIT.md` Hexes table |
| 4 | The golden file | pass: 5,100 of 5,100 cells | `test_score.py::test_golden_rows_reproduce_the_golden_file` |
| 5 | The config drives it | pass | `test_a_made_up_config_gives_the_result_worked_out_by_hand` |
| 6 | Each branch of the procedure | pass: one test each, plus a missing unit raising | `test_score.py` |
| 7 | The spread units | pass: all twelve equal | `ozciv audit`; `DATA_AUDIT.md` Scoring table |
| 8 | A moved metric is caught | pass | `test_audit.py::test_a_moved_metric_fails_the_spread_unit_check_with_both_numbers` |
| — | Report hashes | `region_metrics.csv` `8a3d4a18…3ec0`, `distribution_report.md` `6c3dbf9e…03fa`: both as the ticket expects | `sha256sum` |
| — | `point_hexes` hash | `50e3aab0…b3f4`, as expected; `hex_hazards` unchanged `5cb3abbb…e5f2` | `ozciv audit` |
| — | Second `ozciv audit` | pass: exit 0; `DATA_AUDIT.md` and both reports byte for byte unchanged | `sha256sum -c` after the second run |

**Not checked:**
- The `review` and `renzo-security` skills were not invoked; an inline adversarial read and security pass were done instead (no inputs from outside the repo, no secrets, no new dependency).
- `reports/scoring_calibration.py` was not read: `score.py` agreed with the golden file on the first run, so there was nothing to trace.

## Gotchas found this session
- In Git Bash, `sed -i` with `\\n` inside single quotes did not match the literal `\n` in a Python string; the edit silently did nothing. Use the file-editing tool for such lines.
- `ozciv audit` took 6 min 16 s.
