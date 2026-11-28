# HANDOFF — 2026-11-28 — after session 1.2

## State now
- Branch `p1/1.2-source-recon` holds code commit `ee3d0e7` plus the session-end docs commit. It is not pushed and there is no PR yet: both wait for Renzo.
- All eight Tier A sources (A1–A8) are registered in `SOURCES`, fetched by `ozciv fetch`, opened and checksummed. `data/raw/manifest.json` has 17 entries, and all 17 checksums match the files on disk.
- `fetch` now checks that each file opens as its type, retries once, sends per-download headers (the ABS API's Accept header), and names the repository in the client name (PLAN §6.7–6.8).
- Each source's `parse()` returns one tidy table with text codes. Session 3.1a narrows those tables to metrics.
- `ozciv audit` rewrites the generated section of `docs/DATA_AUDIT.md`: files, a per-source profile (key, code format, rows, regions matched, nulls), the reconciliation, Data by Region coverage, and the go/fallback/cut table. The rulings come from `data/curated/source_rulings.csv`, one row per source, each with a source link. It exits 1 if the reconciliation fails, and takes about 3 minutes.
- New pipeline dependencies, all on the PLAN §4.4 list: `pandas`, `openpyxl`, `geopandas`. Their transitive dependencies are numpy, pyogrio, pyproj, shapely, python-dateutil, tzdata and et-xmlfile. `pip-audit` found no known vulnerabilities in the 23 locked packages, and all of them resolve from pypi.org.
- Verified from a fresh clone of the branch: `uv sync --locked`, `ozciv --help` lists `audit`, and pytest passes 64/64 with no network. The site is untouched; Prettier ignores `docs/`, `data/` and `scripts/`.
- The previous handoff is in `docs/handoff-archive/2026-11-28-after-1.1.md`.

## Frozen artifacts
None yet. The first freeze is `data/frozen/grid.v1.json`, at session 2.2.

## Next session
**2.1 — Grid generator** · Opus · effort high. The kickoff is the default prompt in `docs/PHASES.md` §1; the spec is in §4.
- It reads A1 (`a1-sa3-boundaries` parse: 340 rows with `has_geometry`) and the A7 1 km grid (`apgr25_1_0_0.tif` inside `data/raw/a7-regional-population/population_grid_geotiff.zip`).
- It will add `ortools`, `rasterio` and `matplotlib`, all on PLAN §4.4.
- Run `ozciv fetch` first if `data/raw/` is empty.

## Tier-tagged open items
- **Opus-ready:**
  - Session 2.1.
  - For 3.1a: choose between the A8 Table 1 and Table 5 columns (field notes), and build the bridge on `a3-mesh-blocks` parse (`persons` is the weight).
  - For 3.1b: drop the drought item from layers and panel. C1 is cut, and PLAN marks drought "if kept", except in the §8.3 Hazards sub-choice line.
  - For 3.1b: B2 uses `attribute_source_date`, because `feature_source_date` is mostly null. Filter out the 10 decommissioned stations.
- **Still-needs-Fable:** nothing. No decision was overturned. C1 was cut by rule: Tier C is optional and PLAN names no fallback.
- **Renzo-only:**
  - Push the branch, open the PR, and merge once "Site" and "Pipeline" pass. This also lifts the 1.0 licence gate on pushing derived data for every source except the two below.
  - **BOM Köppen (B9):** BOM refuses script clients, including its copyright page. Read https://www.bom.gov.au/other/copyright.shtml in a browser and confirm reuse is allowed. Then download the Köppen 1991–2020 NetCDF by hand before session 3.1b.
  - **NASA FIRMS (C2):** confirm the terms. Its terms page also refuses script clients. Until then, no derived fire-activity data ships.

## Gate status
Session 1.2 acceptance (PHASES §3), checked on 2026-11-28:
- **Every Tier A source is in the manifest with a checksum: pass.** 17 entries cover all 8 source ids and every declared file. Each sha256 is 64 hex characters and was recomputed from the file on disk, 17/17.
- **SA3s with geometry equal PLAN §5.1 (340): pass.** `ozciv audit` reports "SA3s with geometry: 340" from the A1 shapefile.
- **Census population within 0.05% of the national count: pass.** G01 `Tot_P_P` summed over all 358 codes gives 25,422,730. ABS QuickStats 2021 AUS gives 25,422,788. The difference is −58 (−0.0002%). The 18 non-spatial codes hold 52,920 people. All of this is logged in DATA_AUDIT.
- **Every source has a row in DATA_AUDIT.md: pass.** A1–A8 appear in Files, Sources and the rulings table. B1–B10 (B9 split three ways), C1 and C2 appear in the rulings table: 22 rows.
- **Failed sources swapped to their PLAN fallback and logged: pass.**
  - B9 Köppen falls back to the manual download PLAN §6.6 planned; the file itself waits on Renzo.
  - C1 is cut, because the licence is CC BY-NC 4.0 and the data stops at 2020.
  - Every other source is go.
- **Phase 1 → 2 HANDOFF gate: pass.** The manifest is complete, `DATA_AUDIT.md` has real row counts, the go/no-go table is filled, and nothing is still-needs-Fable.

Reviews: a two-axis review (code quality, security and spec, on Sonnet subagents) ran on the diff.
- **Fixed:**
  - Audit now exits non-zero on a failed reconciliation.
  - Mesh-block merges validate that each side is unique.
  - Data by Region refuses a unit multiplier or status flag rather than dropping it.
  - A missing Census table gets a clear error.
  - The rulings file is read BOM-safe.
  - Spec gaps: the profile now has key, code format and null rate; rulings are one row per Tier A source; every ruling has a source link.
- **Accepted, not fixed:**
  - The parsers assume fixed sheet layouts. They fail loudly but don't say which sheet moved.
  - `render` is over the 50-line function limit.
  - A gzip-encoded response skips the length check.
  - No size limit on downloads or archives. Zip-bomb risk is low: the URLs are hard-coded HTTPS government hosts.
  - Checksums are recorded but not pinned. A changed upstream file shows up as a manifest diff in review.

## Gotchas found this session
- Data quirks are in the DATA_AUDIT field notes for 2026-11-28, session 1.2.
- Once `SOURCES` is filled, any test that runs `fetch` without ids downloads everything. Monkeypatch `cli.SOURCES` in such tests.
- `ozciv audit` spends about 2.5 minutes in openpyxl reading the mesh-block workbooks. Cache it if that starts to hurt.
- Bash-tool heredocs with nested quotes failed twice. Write edit scripts to the scratchpad and run them (papercuts log).
