# HANDOFF — 2026-11-29 — after session 3.1c (Opus) — 3.1c done

## State now
- **Six Tier B sources** in `scripts/ozciv/sources/b1_…`, `b2_…`, `b6_…`, `b7_…`, `b8_…`, `b10_…`, registered with `region_keyed = False`. All six fetched on 2026-11-29 with the honest client; the manifest has their 7 files.
- **`Download.ckan_package`** (ruling 2): fetch reads `package_show`, takes the one CSV resource, saves it under the fixed name and records the resource's own address. From the security pass, the address must also be https on `data.gov.au`.
- **`scripts/ozciv/places.py`**: `points`, `place_metrics` (33 metrics, one row per region), `cyclone_segments` and `fire_extent` for 3.1e.
- **`ozciv audit`** profiles the six sources, adds nine Joins rows and 33 Metrics rows, and runs acceptance rows 1–10 as real-data checks. It exits 0, and a second run leaves `DATA_AUDIT.md` byte-identical. It now takes about 4.5 minutes.
- **Tests:** 249 passed, test-first. Branch `p3/3.1c-hazards-facilities`, from `main` at `6a8c2ac`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.1b-second-part.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched.

## Next session
3.1d (Opus, effort medium) and **3.2** (Fable); 3.1e (Opus) can start now that 3.1c is in. 3.1f after 3.1e and Renzo's terrain files. Kickoffs: `docs/PHASES.md` §1.

## Tier-tagged open items
- **Still-needs-Fable:**
  1. **Agricultural Joins row, "Left rows".** Ruling 3 says "Left rows is the rows read" (25,053 for B10) but defines matched and unmatched as the SA2 totals with a number (1,091) and those withheld (20). Those only add up with Left = 1,111 SA2 totals, which is what the row shows. Field note says so. Confirm or rule.
  2. **"Fails the audit" for an unknown value.** An unknown `commodity_group`, fuel type or hazard word raises `ValueError` in `places`, so `ozciv audit` stops with exit 1 and writes nothing, instead of adding a failure line. Acceptable?
  3. **`attribute_source_date`.** Ruling 7 names it as a station's record date. It is parsed and kept, but nothing uses it yet; the spec doesn't say where it shows (3.3 Receipts?).
  4. **The fire metric's label** ("Share of land burnt, July 2019 to June 2020, south of 20°S") is in the audit's note only; there is no label structure until 3.3's `national.v1.json`.
  - Carried: session 3.2; the University of Adelaide / UniSA / Adelaide University question and the research-facility list (ruling 6); readiness passes for 3.3 onward; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Opus-ready:**
  - The nine place checks (`check_power` … `check_campuses`) and `place_join_rows` are exercised only by the real-data audit; only `check_mines`, `within`, `reasons` and `unplaced_sa2` have made-up tests.
  - The audit recomputes the cyclone selection four times and repairs the fire polygon four times; caching them would cut a minute or so.
  - Carried: the eleven names with standing and the fifteen landmass names against the gazetteers; a test pinning `grid.v1.json`'s hash; five functions over 50 lines; input hashes against `manifest.json`.
- **Renzo-only:**
  1. Review and push this branch and open the PR.
  2. **Judgment calls in this session you may want to overrule.**
     - The fire polygon is invalid as served, so the cut uses `clip_by_rect` before the `buffer(0)` repair (field note). The cut area matches the readiness pass to the km².
     - A cyclone segment that crosses 180° is left out of the distance test (none does today).
     - The CKAN resource address must be https on `data.gov.au` (security pass, OWASP A10).
     - A point on a shared border goes to the region with the lowest code.
  3. Carried from earlier handoffs: three files for 3.1f; the Bureau's terms; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the four judgment calls of 3.1b's second part.

## Gate status
3.1c: **passed**. All ten acceptance rows pass inside `ozciv audit` on the real files.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Mines | pass: 347, all inside, states match, Goldfields 63, Bowen Basin – North 33 | `ozciv audit`, this session |
| 2 | Power stations | pass: Latrobe Valley 5,456.5 MW, Tumut – Tumbarumba 4,058 MW at 0.995 renewable, 18 regions ≥ 1,000 MW | same |
| 3 | Cyclone rows | pass: 229,949 exactly (14,293 repeats dropped) | same |
| 4 | Cyclone counts | pass: all ten regions exactly as measured | same |
| 5 | Fire extent | pass: 128,873 km²; shares within 0.005; 70203 and 31501 are 0; 24 regions ≥ 0.20 | same |
| 6 | Declarations | pass: all five exact; 11202 hazards 6/4/2/1; 323 of 378 events | same |
| 7 | Agricultural value | pass: 0.74% under the national row; 264 regions; Wheat Belt – North $2,796.1m | same |
| 8 | Coastal | pass: 186; no ACT; Alice Springs not; the six listed are | same |
| 9 | Wonders | pass: 40 attached, all in their state, Bunda Cliffs 40601 at 3.05 km | same |
| 10 | Campuses and facilities | pass | same |
| — | `uv sync --locked`, `pytest` (249), `format:check` | pass | this session |
| — | Second `ozciv audit` leaves `DATA_AUDIT.md` unchanged | pass (sha256 compare) | this session |
| — | Session rule 5: `review` (quality, security, spec) | done; fixes applied (CKAN host check, border order, SA2 placement check, unknown-code log) | this session |
| — | Fresh clone of the branch | 249 passed (at `af1f232`) | this session |

## Gotchas found this session
- `gpd.read_file` + `union_all` on the NIAFED polygon raises a GEOS TopologyException; clip before repairing (field note).
- A bash heredoc holding several Python files with quotes failed to parse as a whole and wrote nothing; use the Write tool for new files.
- `ozciv audit` takes about 4.5 minutes now; run it in the background.
