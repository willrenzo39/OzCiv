# HANDOFF — 2026-11-28 — after session 3.1a (ABS core)

## State now
- **Every ABS-based metric exists for every region.** `scripts/ozciv/metrics.py`: `region_metrics(tables)` returns the 340 regions with 60 metrics (the ticket's table, with the industry share and LQ rows expanded to 19 divisions each), plus `state` and `in_capital_city`. Each metric `x` has a flag column `flag_x`: `not_published` or `low_count` (ruling 4, threshold 100).
- **Bridge built.** `scripts/ozciv/bridge.py` has `weights(from_, edition)`, `to_regions(table, from_, edition, columns)` and `coverage(...)`. It covers councils 2021–2025 and postcodes 2021. Each function also takes `mesh_blocks=` as a keyword-only argument; left out, it parses `data/raw/` once, in about 2.5 minutes. `to_regions` refuses numeric code columns, because they lose the leading zeros of NT and ACT postcodes, and it keeps all-missing values missing.
- **`ozciv audit`** now fills the Joins and Metrics tables in `docs/DATA_AUDIT.md`. It exits 1 if any of these fails: the reconciliation; the eight regional spot values (exact match); national employed (within 0.05%); the `INCOME_2` 2023 against Table 5 2022–23 cross-check; or the bridge. The bridge checks are the mesh-block total within 0.05% of the Census total, plus ruling 3's three checks for every edition.
- **Spot values** are in `data/curated/spot_values.csv`, ten rows, each with its ABS page. They were read on 2026-11-28 with the honest client, from QuickStats and from Data by Region (`dbr.abs.gov.au`, through the JSON the page loads). No ABS page states the national employed count as one figure. The row uses "in the labour force" minus "unemployed" from QuickStats, and its note says so.
- **Docs:** the PHASES 3.1a result paragraph and readiness row, and a DATA_AUDIT field note (four findings). Retro lines are in `docs/retro.md`.
- Branch `p3/3.1a-abs-core`, cut from `main` at `75c3a92`, committed (`8b886af`, plus a checkpoint commit). Not pushed. The previous handoff is `docs/handoff-archive/2026-11-28-after-2.2.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched. The grid weights, `overrides.json` and `LANDMASS_NAMES` are unchanged.

## Next session
**4.1 — Visual direction** (Fable). It must finish before 3.1b, and it also decides inset-hex framing and the traditional island names.

**3.2 — Scoring calibration** (Fable) needs 3.1b too, so 3.1a's metrics wait for it. Its readiness pass should read the Metrics table in `docs/DATA_AUDIT.md` and the "Still-needs-Fable" items below.

## Tier-tagged open items
- **Renzo-only:**
  1. Push `p3/3.1a-abs-core` and open the PR when you're ready; CI (Site, Pipeline) needs no raw data.
  2. Still open from the 2.2 handoff: retro fixes awaiting approval (`docs/retro.md`), plus items 2–5 and 7–9 of `docs/handoff-archive/2026-11-28-after-ship-loop-retrofit.md`.
- **Opus-ready:**
  - A test that pins `grid.v1.json`'s hash and schema (carried from 2.2).
  - Check the fifteen landmass names against the gazetteer (Sonnet, needs the web).
  - Still open from the 2.1 review: five functions over 50 lines; input hashes not compared with `manifest.json`.
  - `ozciv audit` takes about 3 minutes, almost all of it the A3 workbooks. `pyarrow` is approved for a cache if the wait matters.
- **Still-needs-Fable (3.2 readiness):**
  - Illawarra Catchment Reserve (5 people) and Blue Mountains – South (7) have every ratio withheld as `low_count`. Their published medians (age, household income, rent) are still shown, as ruling 4 says. Should near-empty regions show published medians?
  - `jobs_per_employed_resident` reaches 36 in Canberra East (the airport and industrial land, with few residents). `industry_lq_b` (mining) reaches 31 in East Pilbara. Scoring should expect those tails.
  - The 100 threshold in ruling 4 stands until 3.2 changes it.
  - Session 4.1, then the readiness passes for 3.1b and 3.2 onward.

## Gate status
Session 3.1a acceptance: **pass**.

| Check | Result | Evidence |
|---|---|---|
| Every metric has a value for ≥ 334 of 340 regions, or the gap is explained | pass. All metrics have 335 or more, except the three known gaps: house price and house sales 331, `price_to_income` 330 | Metrics table in `DATA_AUDIT.md`; every flagged region is named there |
| Ten spot values match | pass. The eight regional values match exactly. Employed: G46 12,049,397 against 12,049,411 (−0.0001%). Median age recorded only | `ozciv audit` exit 0; a tampered value made the check fail |
| Bridge tests pass | pass | `scripts/tests/test_bridge.py`; the audit's bridge checks pass on real data for all six editions |
| Finish line: `uv sync --locked`, `pytest`, `ozciv audit` twice | pass. 179 passed; both audits exit 0; the second leaves `DATA_AUDIT.md` byte-identical | this session's runs; fresh clone of `8b886af` also gives 179 passed (`task-progress.md`) |
| Review and security pass (session rule 5) | done | an independent reviewer found no metric errors, and its seven findings on the checks and the bridge were all fixed; the security pass found nothing (CSV read with `csv`, one write path) |

## Gotchas found this session
- The Data by Region web page loads `processedData/biscuit/biscuit_SA3_<code>.json`, which is readable with the honest client. Its numbers come from the same release as A6 and A7.
- A spot check against the page the pipeline downloads proves parsing and joining, not that two publications agree. For rent, QuickStats agrees independently.
- Census medians and the mesh-block counts come from separately randomised products: totals differ by a few thousand people.
- Writing `HANDOFF.md` or field notes while `ozciv audit` runs is safe only outside the markers, and only if the run reads the file after your edit. Check afterwards.
