# HANDOFF — 2026-11-29 — after session 3.3b (Opus) — the map files built; 3.3c can start once this is merged

## State now
- **Session 3.3b is built** on branch `p3/3.3b-map-files`, from `main` at `c27ca28`. Not pushed; no pull request.
- **`ozciv build [--raw-dir] [--out]`** (default `public/data`) calls `export.build`. It parses every source as `ozciv audit` does (about 5 to 6 minutes), checks that the region table it builds equals the committed `reports/region_metrics.csv` byte for byte (ruling 2), checks the insets (ruling 4), validates all three documents, and only then writes. On any failure it prints `build: FAILED …`, writes no file and exits 1. `cli.PENDING` is now empty.
- **`scripts/ozciv/export.py`**: `load`, `number`, `validate`, `dumps`, `write`, `check_region_table`, `inset_cell`, `check_insets`, `hexes_doc`, `points_doc`, `map_doc`, `placed_insets`, `documents`, `build_from`, `build`. `Inputs.table` is the region table read with `score.read_table`, so 3.3c can take its columns from there.
- **Schemas** `scripts/ozciv/schemas/{hexes,points,map}.v1.schema.json` (draft 2020-12, `additionalProperties: false` everywhere). `validate` also checks every hex array has `count` entries.
- **`scripts/ozciv/grid/insets.json`**: each entry gained `short_name` and `truly` (ruling 4's second table); nothing else changed.
- **Site files** (committed):

  | File | Bytes | gzip -9 | sha256 |
  |---|---|---|---|
  | `public/data/hexes.v1.json` | 293,583 | 21,198 | `c51c35fa2b7768240623592e583a488af81f481d3c934abde1287743143b2f46` |
  | `public/data/points.v1.json` | 103,095 | 18,094 | `649f978bf5c7c19a6e8db2b6eb96541bbfbf14a9a6d8356ceb888de4d5ccc5a2` |
  | `public/data/map.v1.json` | 4,362 | 1,387 | `269cc113c95fc3c6982b3bfccab3a8a0aa9941da999515583dfb4752583aa0a6` |

  The three together come to 40,679 bytes gzipped (the ticket measured 40,627 on its mock; the limit is 60,000). The hexes match the measured 21,198 exactly.
- Tests: 391 pass. New: `scripts/tests/test_export.py` (made-up inputs) and `scripts/tests/test_site_files.py` (committed files, ticket literals). `test_cli.py`'s "build is pending" test was replaced by three build tests.
- The previous handoff is `docs/handoff-archive/2026-11-29-after-3.3a.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` | session 3.2 (PR #17); the Remote Country sentence changed on Renzo's yes (PR #19), 2026-11-29 |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` | session 3.2 (PR #17), 2026-11-29 |

None was touched in this session (checked by `sha256sum` after the finish line).

## Next session
- **3.3c** (Opus, effort medium): the region files. It can start once `p3/3.3b-map-files` is merged. Kickoff: `docs/PHASES.md` §1. Add its documents to `export.documents` and its schemas beside these three.
- Then **3.3d**. **3.1f** when Renzo's three files are in place; **3.3e** after 3.1f, 3.3d and the Bureau's terms.

## Tier-tagged open items
- **Opus-ready:**
  - 3.3c once this branch is merged; 3.3d after it. 3.3e when its three blockers clear. 3.1f once the three files are in place.
  - Carried: caching in `ozciv audit` (and now `ozciv build`); the place checks exercised only by the real-data audit; the names against the gazetteers; a test pinning `grid.v1.json`'s hash; long functions; input hashes against `manifest.json`.
- **Still-needs-Fable:**
  - 4.2's readiness pass, which must say what the terrain view draws if 3.3e is still blocked.
  - 5.1's readiness pass (carried from the 3.3 readiness pass, listed in `docs/PHASES.md`).
  - 3.3e, only if 3.1f is built differently from its ticket.
  - Carried: readiness passes for phases 5 and 6; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Renzo-only:**
  1. Review and merge the pull request for `p3/3.3b-map-files` when you want it pushed.
  2. **Judgment calls in this session you may want to overrule:**
     - The twelve cities (name, short name, and whether a capital city or an SA4 names its regions) are a constant, `export.CITIES`, copied from ruling 7's table. No existing module held the short names.
     - `trueAreaHexes` divides by the unrounded hex area (678.9637… km²), not the written 678.96. `factor` uses unrounded parts and `enlarged` the unrounded factor, as ruling 7 says.
     - `validate` also refuses a hex array whose length is not `count`, and a `points` list whose length is not `count`. A schema cannot express either check, and the ticket did not ask for them.
     - The schemas go a little beyond the TypeScript types: `widthKm` is the constant 28, `kind` is one of 0 to 3, `blackSummer` runs from −1 to 1,000, codes are five digits, and `sourceUrl` starts `https://`.
     - `build` also stops if `insets.json` names other regions than the grid's `inset_regions`.
     - `ozciv build` turns pyproj's network off, as `ozciv grid` does.
  3. Public wording to read on 3.3c (ruling 7, the 97 labels) and 3.3d (ruling 3, titles and credits), as before.
  4. **The Bureau's terms** hold up only 3.3e (field note in `docs/DATA_AUDIT.md`, as before).
  5. Carried from earlier handoffs: three files for 3.1f; salt lakes; ADR-0011; retro fixes in `docs/retro.md`; `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`; the builders' judgment calls of 3.1b to 3.1e.

## Gate status
Session 3.3b: **done.** Not a phase gate.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | The grid's ids are kept | pass: 12,064; 11,329 / 729 / 2 / 4; first 12,059 `q`, `r` equal the grid | `test_3_3b_1_*` |
| 2 | The inset hexes | pass: 12059 to 12062 as ruling 4's table | `test_3_3b_2_the_inset_hexes` |
| 3 | The sea wonders | pass: 4700 and 12063 (15, 76), `kind` 2; both reefs point there | `test_3_3b_3_*` |
| 4 | People | pass: 27,613,654; each of 340 regions equals `population` | `test_3_3b_4_people` |
| 5 | Hazards | pass: 5,504 / 31 / 24,869; 1,316 / 117 / 167,632; the spot hexes | `test_3_3b_5_*` |
| 6 | Points | pass: 863 = 347 + 412 + 41 + 23 + 40; 860 / 2 / 1 (`mine-586` on 12060); `mw` 71,043.1, 21 null; 26 natural, 14 built | `test_3_3b_6_*` |
| 7 | The cities | pass: all twelve rows value for value; 210 regions, none twice | `test_3_3b_7_the_cities` |
| 8 | Landmasses and insets | pass | `test_3_3b_8_*` |
| 9 | Schemas | pass: the three files validate; extra key, missing array and NaN refused | `test_3_3b_9_*`, `test_export.py` |
| 10 | Sizes | pass: hexes 21,198 < 30,000; total 40,679 < 60,000 | `test_3_3b_10_sizes` |
| 11 | The inset rules can fail | pass: on the grid, 3 steps from it, 3 steps apart, on a sea wonder | `test_export.py` |
| 12 | Rebuild is deterministic | pass: second `ozciv build` changed no byte | finish line `git diff --exit-code` exit 0 |

**Not checked:**
- The `review` and `renzo-security` skills were not invoked; an inline adversarial read and security pass were done instead (no input from outside the repo, no secrets, no new dependency). That read found one gap, now fixed: a schema failure raised a traceback rather than a `build: FAILED` line.
- The ticket's 40,627 total was not traced to its 52-byte difference from 40,679. Hexes match exactly; the difference is in points or map, and both limits hold.

## Gotchas found this session
- `ozciv build` took 5 min 45 s, then 5 min 7 s. While developing, `export.load`'s result was pickled into the scratchpad once (5 min 40 s), and `export.build_from` ran on it in seconds.
- In `point_hexes`, `cell_kind` is a nullable `Int64`, so `== value` masks hold NA; use `.isin([...])`.
