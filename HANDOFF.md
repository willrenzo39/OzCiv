# HANDOFF — 2026-11-29 — after session 3.1b, second part (Opus) — 3.1b done

## State now
- **Written:** `data/curated/universities.csv` (44 rows), `data/curated/research_facilities.csv` (23 rows), and the Bunda Cliffs row of `wonders.csv` re-pinned to Q5689386 at (131.159, −31.4936). Every coordinate was read by script from Wikidata with the honest client.
- **Universities:** the register lists **44 providers in "Australian University", read on 2026-11-29** from Renzo's saved pages (first list only on each page). All 44 have a row. The Australian University of Theology takes its location item, Sydney (Q3130), as ruling 5 now allows (Fable, `9d3bfdb`). Eight are `go8`, Adelaide University among them. The University of Adelaide and the University of South Australia keep their rows (ruling 5).
- **Research facilities:** All 23 have a row. Lindfield uses Lindfield (Q6552459) and Werribee cites the Sneydes Road page (671 Sneydes Road, Werribee Vic 3030) with Werribee (Q2563357), as ruling 6 now says. Every operator page was read with the honest client except Pawsey and AIMS, which come from the browser copies as ruling 7 settles. 14 rows use the facility's own item and 9 use the locality.
- **Tests:** checks 4, 5 and 7 written first. Checks 4 and 5 no longer skip; check 5 now expects all 23. Suite: **195 passed**, none skipped.
- Branch `p3/3.1b-two-lists`, from `main` at `e8e9159`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.1b-rulings.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched.

## Next session
3.1c (Opus, effort medium); then 3.1d and **3.2** (Fable). 3.1e after 3.1c; 3.1f after 3.1e and Renzo's terrain files.

## Tier-tagged open items
- **Still-needs-Fable:**
  - The three stopped rows are closed by Fable's rulings in `9d3bfdb`.
  - For session 3.2: whether The University of Adelaide, the University of South Australia and Adelaide University all count; and the research facilities list as a whole (ruling 6).
  - Carried: session 3.2; readiness passes for 3.3 onward; ship-loop retro entries; DESIGN.md compare mode and search results; the fidelity pass after 4.2.
- **Opus-ready:**
  - Carried: check the eleven names with standing against the gazetteers in a browser, and the fifteen landmass names; a test pinning `grid.v1.json`'s hash; five functions over 50 lines; input hashes against `manifest.json`; `ozciv audit` takes about 3 minutes.
- **Renzo-only:**
  1. Review and push this branch and open the PR.
  2. **Judgment calls in this session you may want to overrule.**
     - Waite Campus uses Urrbrae (Q7901120): the "Waite campus" item (Q56433517) is the University of Adelaide's campus and has no coordinate.
     - The OPAL reactor uses Q989491, the reactor's own item, which DATA_AUDIT B4 had said did not exist.
     - NCI cites `https://nci.org.au/contact` as ANU's page for the facility.
     - Mount Stromlo's visitor centre, and Tidbinbilla's visitor centre and café, are shut. Both facilities are counted as open, because their operators' pages say they operate.
  3. Carried from earlier handoffs: three files for 3.1f; the Bureau's terms; salt lakes; ADR-0011; retro fixes in `docs/retro.md` (one more added today); `ruff`; two stale rule lines; ADR 0009 and 0010; the **Look** line for `CLAUDE.md`.

## Gate status
3.1b: **passed**. All seven checks pass, none skipped.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Wonders are the 40 | pass | `pytest scripts/tests`, this session |
| 2 | Wonders are in Australia | pass | same |
| 3 | Names with standing | pass | same |
| 4 | Universities | pass: 44 rows, eight `go8` | same |
| 5 | Research facilities | pass, no skip: 23 rows, the 23 names | same |
| 6 | Every row cites its source | pass, over all three files | same |
| 7 | Bunda Cliffs at the Head of the Bight | pass | same |
| — | `uv sync --locked`, `npm run format:check` | pass | this session |
| — | Fresh clone of the branch | 195 passed | this session |
| — | Ruling 10, nearest region per wonder | not re-run | Fable measured the Head of the Bight 3.05 km off region 40601 on 2026-11-29 |
| — | Session rule 5 (`review`, `renzo-security`) | not run | data-only change; no code beyond the test file |

## Gotchas found this session
- `python -I` ignores `PYTHONIOENCODING`, so a scratch script printing page text crashes on Windows' cp1252 console. Call `sys.stdout.reconfigure(encoding="utf-8")` in the script.
- CSIRO's site pages all sit under `https://www.csiro.au/en/about/locations/state-locations/<STATE>/<Site>`. The state pages list them all and accept the honest client.
- Wikidata's labels search does not find "The University of Notre Dame Australia"; without "The", it finds Q1887921.
