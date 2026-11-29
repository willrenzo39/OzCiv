# HANDOFF — 2026-11-29 — after session 3.1b, second part (Opus)

## State now
- **Written:** `data/curated/universities.csv` (43 rows), `data/curated/research_facilities.csv` (21 rows), and the Bunda Cliffs row of `wonders.csv` re-pinned to Q5689386 at (131.159, −31.4936). Every coordinate was read by script from Wikidata with the honest client.
- **Universities:** the register lists **44 providers in "Australian University", read on 2026-11-29** from Renzo's saved pages (first list only on each page). 43 have a row. Eight are `go8`, Adelaide University among them. The University of Adelaide and the University of South Australia keep their rows (ruling 5).
- **Research facilities:** 21 of 23 have a row. Every operator page was read with the honest client except Pawsey and AIMS, which come from the browser copies as ruling 7 settles. 14 rows use the facility's own item and 7 use the locality.
- **Tests:** checks 4, 5 and 7 written first. Checks 4 and 5 no longer skip. Suite: **194 passed, 1 failed**. Check 4 fails only on the count (43, not 44).
- Branch `p3/3.1b-two-lists`, from `main` at `e8e9159`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.1b-rulings.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched.

## Next session
A short Fable ruling on the three questions below, then whoever builds it adds the rows (minutes of work). After that: 3.1c, 3.1d and **3.2** (Fable), as before.

## Tier-tagged open items
- **Still-needs-Fable:**
  1. **Australian University of Theology** (Q4824013, `https://www.teqsa.gov.au/provider/australian-university-theology-limited`). Its item has no coordinate (P625) and no headquarters location (P159); it has only P276 "location" = Sydney (Q3130). Ruling 5 says stop and list it, so it has no row, and check 4 (44 rows) fails. Choose: allow P276 as a fallback, accept 43 and change check 4, or another route.
  2. **Lindfield, Sydney** (CSIRO page `.../state-locations/NSW/Lindfield`, address Bradfield Road, West Lindfield NSW 2070). There is no facility item, and the only "West Lindfield" item (Q7985755) is a disambiguation page, not a suburb. Ruling 6 cannot be followed, so it has no row. Choose: use the Lindfield suburb item, the disambiguation page's point, or leave it out.
  3. **Werribee.** CSIRO has two Werribee pages: `.../VIC/Werribee-Sneydes-Road` (Food Innovation Centre, 671 Sneydes Road) and `.../VIC/Werribee-South-Road` (6 South Road). Both are in Werribee 3030, so the locality item would be the same; only `source_url` differs. Ruling 6 does not say which, so it has no row.
  - Carried: session 3.2; readiness passes for 3.3 onward; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Opus-ready:**
  - Once the three are ruled, add up to three rows and re-run the suite.
  - Carried: check the eleven names with standing against the gazetteers in a browser, and the fifteen landmass names; a test pinning `grid.v1.json`'s hash; five functions over 50 lines; input hashes against `manifest.json`; `ozciv audit` takes about 3 minutes.
- **Renzo-only:**
  1. Review and push this branch and open the PR, once the three questions are settled (or now, to merge the 21 + 43 rows as they are).
  2. **Judgment calls in this session you may want to overrule.**
     - Waite Campus uses Urrbrae (Q7901120): the "Waite campus" item (Q56433517) is the University of Adelaide's campus and has no coordinate.
     - The OPAL reactor uses Q989491, the reactor's own item, which DATA_AUDIT B4 had said did not exist.
     - NCI cites `https://nci.org.au/contact` as ANU's page for the facility.
     - Mount Stromlo's visitor centre, and Tidbinbilla's visitor centre and café, are shut. Both facilities are counted as open, because their operators' pages say they operate.
  3. Carried from earlier handoffs: three files for 3.1f; the Bureau's terms; salt lakes; ADR-0011; retro fixes in `docs/retro.md` (one more added today); `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`.

## Gate status
3.1b: **not passed**. Six of seven checks pass; check 4 waits on question 1.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Wonders are the 40 | pass | `pytest scripts/tests`, this session |
| 2 | Wonders are in Australia | pass | same |
| 3 | Names with standing | pass | same |
| 4 | Universities | **fail**: 43 rows, not 44. The eight `go8`, the name and the bounds parts pass | same; see question 1 |
| 5 | Research facilities | pass, no skip (21 names, all from the 23) | same |
| 6 | Every row cites its source | pass, over all three files | same |
| 7 | Bunda Cliffs at the Head of the Bight | pass | same |
| — | `uv sync --locked`, `npm run format:check` | pass | this session |
| — | Fresh clone of the branch | same result: 194 passed, 1 failed | this session |
| — | Ruling 10, nearest region per wonder | not re-run | Fable measured the Head of the Bight 3.05 km off region 40601 on 2026-11-29 |
| — | Session rule 5 (`review`, `renzo-security`) | not run | data-only change; no code beyond the test file |

## Gotchas found this session
- `python -I` ignores `PYTHONIOENCODING`, so a scratch script printing page text crashes on Windows' cp1252 console. Call `sys.stdout.reconfigure(encoding="utf-8")` in the script.
- CSIRO's site pages all sit under `https://www.csiro.au/en/about/locations/state-locations/<STATE>/<Site>`. The state pages list them all and accept the honest client.
- Wikidata's labels search does not find "The University of Notre Dame Australia"; without "The", it finds Q1887921.
