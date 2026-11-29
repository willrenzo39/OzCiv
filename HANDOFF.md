# HANDOFF — 2026-11-29 — after session 3.1d (Opus) — 3.1d done

## State now
- **`scripts/ozciv/report.py`**: `region_table(metrics, names)` and `to_csv`, `render(metrics, names)`, and `DRAFT_RULES` (ruling 5) and `LITMUS` (ruling 6) copied from the ticket. `metrics` is `metrics.region_metrics` joined one-to-one to `places.place_metrics` on `sa3_code`.
- **`ozciv audit`** now writes `reports/region_metrics.csv` (340 rows, 190 columns) and `reports/distribution_report.md` after its checks, reads both back, and runs the six acceptance rows on them. Exit 0; `DATA_AUDIT.md` is unchanged from `main`.
- **Every litmus region passes its rule at the draft thresholds** (23 of 23; the report's "Litmus regions" part).
- **Tests:** 274 passed (249 + 25), test-first. Branch `p3/3.1d-distribution-report`, from `main` at `2b78131`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.1c.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched.

## Next session
**3.2** (Fable, effort high): kickoff in `docs/PHASES.md` §5, session 3.2. Its inputs are now on this branch. 3.1e (Opus) can run in parallel; 3.1f after 3.1e and Renzo's terrain files.

## Tier-tagged open items
- **Still-needs-Fable (for 3.2, from the report; nothing here is a question about 3.1d):**
  - Ties make two percentile traits catch far more than a tenth: Cyclone Alley 40 regions (threshold 4 cyclones) and Disaster-Prone 45 (threshold 12 declarations). The ticket pins neither count.
  - Housing Squeeze catches 63: price-to-income 33, rent stress 36. That is over the 60 limit of PLAN §9.3 (which covers badges, not traits).
  - Knowledge Suburb and "science in the top 15%" are the same 51 regions, as the readiness pass said.
  - 94 coastal regions are in a capital city (the report's last part), for the coast-badge question.
  - If a science part's median absolute deviation were 0, `science_draft` would be infinite; the ticket is silent. It is not 0 today.
  - Carried: the University of Adelaide / UniSA / Adelaide University question and the research-facility list; readiness passes for 3.3 onward; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2; the B8 provider credits and the other licence notes for 3.3 (see the archived 3.1c handoff).
- **Opus-ready:**
  - Carried: the nine place checks exercised only by the real-data audit; caching the cyclone selection and the fire repair (about a minute of the 4.5); the eleven names with standing and the fifteen landmass names against the gazetteers; a test pinning `grid.v1.json`'s hash; five functions over 50 lines; input hashes against `manifest.json`.
- **Renzo-only:**
  1. Review and push this branch and open the PR.
  2. **Judgment calls in this session you may want to overrule.**
     - The report is written even when a check fails, as `DATA_AUDIT.md` is; the exit code is the guard.
     - "How many regions pass each condition": the "or" row of Housing Squeeze shows the combined count and each part's count.
     - Numbers in the report carry thousands separators; counts are integers. In the CSV a count is written as a float ("3.0"), as ruling 2 reads literally.
     - The determinism check compares the files as written with a second build in the same run; the cross-run check is the finish line's hash comparison (done, below).
     - Security pass: CSV formula injection and Markdown injection through region names are possible in principle. The 340 real names were checked: none starts with `= + - @` or holds `| # [ < \``. Not guarded in code.
  3. Carried from earlier handoffs: three files for 3.1f; the Bureau's terms; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the four judgment calls of 3.1b's second part; the four of 3.1c.

## Gate status
3.1d: **passed**. All six acceptance rows pass inside `ozciv audit` on the real files.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | The table is whole | pass: 340 rows, 190 columns, every metric with its flag | `ozciv audit`, this session (read back from the CSV) |
| 2 | The report is whole | pass: 95 figure sections, 27 rules, 23 litmus codes found | same |
| 3 | The draft quantities | pass: `science_draft` 338 values, P85 2.235; `production_share` median within 0.0005 of 0.0774 | same |
| 4 | Pass counts (17 rules) | pass: every count exact | same |
| 5 | Litmus values | pass: 11703 LQ K, 21204 share C, 80105 share O, 51002 share B within 0.001 | same |
| 6 | Rebuild is deterministic | pass: two runs, same sha256 for both files (`6444552f…` CSV, `16042baf…` report) and `DATA_AUDIT.md` (`e3c46868…`) | two runs, this session |
| — | `uv sync --locked`, `pytest` (274), `format:check` | pass | this session |
| — | Session rule 5: `review` (quality, security, spec) | done; fixes applied (literal expected counts, checks read the files back, "or" part counts, infinity guard, bool dtype, one rule for missing names) | this session |
| — | Fresh clone of the branch | 274 passed (at `54a4fea`) | this session |

## Gotchas found this session
- A Python heredoc in Git Bash turned `"\\n"` in a triple-quoted string into a real newline; use the Edit tool for code edits (papercuts).
- `ozciv audit` still takes about 4.5 minutes; the report adds a few seconds.
