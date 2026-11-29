# HANDOFF — 2026-11-29 — after session 3.2 (Fable) — scoring calibrated, waiting for Renzo's review

## State now
- **`data/frozen/badges.config.json`** and **`data/frozen/yields.config.json`** are written. They become frozen when this branch is merged. [ADR-0014](docs/decisions/0014-scoring-calibration.md) lists every change from the PLAN draft and why; its status is `proposed` until Renzo approves.
- **`reports/scoring_calibration.csv`**: the badge, margin, runner-up, passing rules, traits and six yields of all 340 regions, worked out by `reports/scoring_calibration.py`, a one-off script outside the pipeline that also wrote the two configs. The CSV is session 3.3's golden test.
- **Docs brought into line:** PLAN §7, §8.1 and §9; the glossary (spread unit, percentile rank); the 3.2 ticket's outcome and the carried lines for 3.3 in `docs/PHASES.md`.
- **No code changed.** Tests: 295 passed. Branch `p3/3.2-scoring-calibration`, from `main` at `2ccdfdd`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.1e.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |
| `data/frozen/badges.config.json` | `0038e2e995391b6eabe60b22454ae1e6d5623961f18cf24991901c96e2035bc3` | session 3.2, 2026-11-29, on merge |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` | session 3.2, 2026-11-29, on merge |

`grid.v1.json` was not touched.

## Next session
- **3.1f** (Opus, effort medium): terrain. It waits only for Renzo's three files.
- **The 3.3 readiness pass** (Fable): 3.3 is not Opus-ready. Its ticket is three lines; the carried items in `docs/PHASES.md` (search "3.3, from session 3.2") are what the pass must fold in. 3.3 itself needs 3.1f and this branch merged.

## Tier-tagged open items
- **Still-needs-Fable:**
  - The 3.3 readiness pass, including how the three universities that do not count are marked, and the re-measured values for 3.1c's check 10 and 3.1d's table.
  - A wonder at sea whose cell is a land hex: answered in the 3.1e ticket (distance from the true position).
  - Carried: readiness passes for phases 5 and 6; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2; the B8 provider credits and the other licence notes for 3.3.
- **Opus-ready:**
  - 3.1f, once the three files are in place.
  - Carried: caching in `ozciv audit` (the cyclone selection, the fire repair and the true-land overlay; about two of its six minutes); the place checks exercised only by the real-data audit; the names against the gazetteers; a test pinning `grid.v1.json`'s hash; long functions; input hashes against `manifest.json`.
- **Renzo-only:**
  1. Review this branch, then say whether to push it and open the PR. Merging it freezes the two configs.
  2. **Calls in this session you may want to overrule.** Each is argued in ADR-0014.
     - Science is now an average of three ranks, not of three standardised shares. It moves nine inner-city regions, such as Yarra and Port Phillip, from Knowledge Suburb to Inner City or Suburbia.
     - Finance District replaces the two knowledge badges, and lands on three regions. Brisbane Inner passes it and is a Boomtown.
     - Regional City is "at least 50,000 people". The Blue Mountains, the Yarra Ranges and the Adelaide Hills come out as Regional City.
     - Inner City needs 4,000 people per km², so it is nearly all Sydney and Melbourne: Canterbury, Hurstville and Kogarah – Rockdale are in; inner Adelaide, Perth and Brisbane are not.
     - Great Lakes is a Tourism Coast and Wyndham a Freight Hub; both litmus expectations were widened.
     - Three universities stop counting as campuses (the two Adelaide ones that merged, and the Australian University of Theology).
  3. Carried from earlier handoffs: three files for 3.1f; the Bureau's terms; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the builders' judgment calls of 3.1b to 3.1e.

## Gate status
3.2: **passed, subject to Renzo's review.**

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Litmus regions | pass: 23 of 23 on an expected badge; two expectations widened and explained | scratch evaluator over `reports/region_metrics.csv`, this session |
| 2 | Every badge on 3 to 60 regions | pass: 3 to 29 | same |
| 3 | Suburbia on at most 25% | pass: 51 regions, 15% | same |
| 4 | No rule on a metric missing for over 5% | pass: at most 10 regions, 2.9% | same |
| 5 | Both configs written, with hashes | done | `sha256sum`, this session |
| — | `pytest` (295), `format:check` | pass | this session |

**Not checked:**
- The scratch evaluator is the only implementation so far. Nothing has checked it against a second one; that is 3.3's golden test, run the other way.
- I did not open raw data, as the ticket says. Every figure comes from `reports/region_metrics.csv` as merged in PR #15.
- No second agent has read the configs as the 3.3 builder. The 3.3 readiness pass does that.
- `docs/` and `data/` are in `.prettierignore`, so the format check does not cover these files.

## Gotchas found this session
- A median absolute deviation is 0 for any metric where more than half the regions are zero: generation, cyclones, wonders, campuses. Do not divide by it.
- "Top tenth" of a count with ties can catch far more than a tenth: 40 regions for cyclones, 45 for declarations.
- A bash heredoc holding Python with quotes failed again; use the Write tool for a script.
