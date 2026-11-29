# HANDOFF — 2026-11-29 — after session 3.1b, curated lists (Opus)

## State now
- **Built:** `data/curated/wonders.csv` (the 40 of ruling 3), the loader `scripts/ozciv/curated.py` (`load(name)`, `make_id(name)`, `LISTS`) and `scripts/tests/test_curated.py`, test-first.
- **Stopped by ruling 7:** `universities.csv` and `research_facilities.csv` are not written. Their acceptance checks (4 and 5) skip, with a reason, while the files are absent; checks 1, 2, 3 and 6 pass on the wonders.
- **Read on 2026-11-29 with the honest client (`ozciv.fetch.USER_AGENT`):**
  - TEQSA (`www.teqsa.gov.au`, the National Register and even `robots.txt`): no answer in 40 to 60 s. The same host answers a plain `curl` request in 0.1 s, so it is refusing the client, silently. **The number of universities TEQSA lists could not be read.**
  - Group of Eight members page: 200 (redirects to `go8.edu.au/about`).
  - Pawsey (`pawsey.org.au`): 403. AIMS (`www.aims.gov.au`): no answer in 25 s.
  - ANSTO, NCI, CSIRO, ATNF, CDSCC, ANU RSAA: 200.
- **Wonders, pins.** Every pin was read by hand; every item had a coordinate, so no stand-in was used. Pins a reviewer may question:
  - Nitmiluk Gorge → Q21888499 "Katherine Gorge" (the gorge itself; it has a coordinate).
  - Kalgoorlie Super Pit → Q1892215 "Super Pit gold mine" (the Fimiston Open Pit).
  - Budj Bim eel traps → Q85749368 "Budj Bim heritage areas". Wikidata has no single item for the Budj Bim Cultural Landscape: the World Heritage id 1577 sits on the volcano and two National Heritage parts.
  - Port Arthur → Q38167031 "Port Arthur Historic Site". Kakadu → Q189657, the protected area.
- **Names with standing (ruling 4).** All eleven have an `agency` link; **none has a `gazetteer` link**. The Composite Gazetteer (`placenames.fsdf.org.au`) accepts the client but is a JavaScript app with no readable per-entry page; the WA and VIC registers did not resolve. Links: `uluru.gov.au` (Uluru, Kata Tjuta), Queensland Parks (K'gari), WA Parks (Purnululu, Karijini), SA Parks (Kati Thanda–Lake Eyre; the Ikara-Flinders Ranges page for Wilpena Pound (Ikara)), NT Parks (Nitmiluk Gorge, Karlu Karlu), UNESCO 1709 (Murujuga) and 1577 (Budj Bim). Each page was read and contains the name.
- **Last look on the map (ruling 10).** Scratch script against `SA3_2021_AUST_SHP_GDA2020.zip`, nearest region in EPSG:9473: **all 40 are nearest a region of their own `state`.** 32 fall inside a region, and both reefs' nearest region is in their state (GBR 24.5 km, Ningaloo 5.0 km). Six non-reef wonders fall just outside every region, on water: Twelve Apostles 60 m, Sydney Harbour Bridge 195 m, Wineglass Bay 943 m, Bay of Fires 3.2 km, Shark Bay 4.4 km, and **Bunda Cliffs 41 km out to sea** (Wikidata's point for the escarpment). 3.1c's audit check and 3.1e ruling 3 need to allow for these.
- Branch `p3/3.1b-curated-lists`, cut from `main` at `5d7a2d9`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-28-after-3.1b-readiness.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched.

## Next session
Not 3.1c yet: it matches universities and research facilities to regions, and those two lists do not exist. First Renzo decides the items below; then a short Opus session finishes 3.1b's two lists on this branch or a new one.

## Tier-tagged open items
- **Renzo-only:**
  1. **This branch.** Push `p3/3.1b-curated-lists`, open the PR, merge it, or hold it until the two lists are done.
  2. **Read in a browser, for the universities list:** TEQSA's National Register, category "Australian University". Note the count and the date, and each provider's register entry address. With that, a session can build the list (it still needs the Go8 page and Wikidata, which both accept the client).
  3. **Read in a browser, for the research facilities:** Pawsey's page for its centre (`pawsey.org.au`) and AIMS's page for Cape Cleveland (`aims.gov.au`): the address and whether each shows the facility as open.
  4. **Or decide another route** (still-needs-Fable below): ruling 7 says stop, and gives no route for a site that refuses.
  5. **Still open from earlier handoffs:** the rulings Fable made in the readiness pass (fire 20°S, 34-knot cyclones, the 23 facilities); three files for 3.1f; the Bureau's terms; salt lakes; the data licence rule (ADR-0011, proposed); proposed retro fixes in `docs/retro.md` (one more added today); `ruff` as a dev dependency; two stale lines of rule text; ADR 0009 and 0010 to read; the proposed **Look** line for `CLAUDE.md`.
- **Opus-ready:**
  - Finish the two lists once item 2 and item 3 are answered. Facilities are otherwise ready: 21 of 23 operator sites accept the client, and Wikidata items were found for the Synchrotron (Q4056104), Pawsey (Q19876890), NCI (Q6971742), ATCA (Q781318), MRO (Q6937554), Siding Spring (Q930096), Mount Stromlo (Q1310548), CDSCC (Q1032865), Parkes (Q148044) and CSIRO Marine Laboratories (Q139758980); not yet read in full. No item turned up for the OPAL reactor, ACDP, or Black Mountain.
  - Check the eleven names with standing against the gazetteers in a browser (none has a `gazetteer` link), and the fifteen landmass names (carried).
  - Carried: a test pinning `grid.v1.json`'s hash; five functions over 50 lines; input hashes against `manifest.json`; `ozciv audit` takes about 3 minutes.
- **Still-needs-Fable:**
  - **Ruling 7 has no route for a refusing site.** Is a list built from Renzo's browser reading (a manual read, like the Köppen download) acceptable as `source_url`, or is another publisher of the TEQSA register wanted? Same question for Pawsey and AIMS: leave the two facilities out, or cite another operator page?
  - **Ruling 10 assumed every land wonder falls in a region.** Six fall on water, Bunda Cliffs 41 km out. Allow a nearest-region rule with a distance limit for land wonders, or re-pin Bunda Cliffs to its stand-in, the Head of Bight (Q5689386)?
  - Budj Bim pin (above): accept Q85749368, or pin the volcano Q260465 that carries the World Heritage id?
  - Carried: session 3.2 after 3.1d; readiness passes for 3.3 on; the 5.1 pass writes the wonder descriptions; ship-loop retro entries; compare mode and search results; the 4.2 fidelity pass.

## Gate status
3.1b: **part done**: wonders and loader pass; universities and research facilities stopped by ruling 7.

| Check | Result | Evidence |
|---|---|---|
| Acceptance 1, 2, 3, 6 | pass | `pytest scripts/tests/test_curated.py`, this session |
| Acceptance 4, 5 | skipped | files not written (ruling 7) |
| `uv sync --project scripts --locked` | pass | this session |
| `pytest scripts/tests` | 192 passed, 2 skipped | this session, and again in a fresh clone of the branch |
| `npm run format:check` | pass | this session |
| Review and security pass (rule 5) | done inline | one new module reading committed CSVs, no network, no secrets, no new dependency; the scratch scripts that used the network are not in the repo |

## Gotchas found this session
- A site can refuse a client by never answering, not only with 403: TEQSA and AIMS just hang. Use a 25 s timeout and compare with a plain request before calling it a network fault.
- Wikidata's label search misses some items (the Three Sisters); `haswbstatement:P17=Q408` in the full-text search finds them.
- `ruff` is not installed in the project environment (carried).
