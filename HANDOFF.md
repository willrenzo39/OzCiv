# HANDOFF — 2026-11-29 — rulings after session 3.1b (Fable)

## State now
- **Session 3.1b is part done and merged** (PR #11, `e14a136`): `data/curated/wonders.csv` (40 wonders), the loader `scripts/ozciv/curated.py` and its tests. The universities and research facilities lists are not written: TEQSA, Pawsey and the Australian Institute of Marine Science refuse the pipeline's client. I confirmed that again on 2026-11-29: TEQSA and AIMS never answer, Pawsey returns 403, and the Group of Eight page returns 200.
- **Three rulings, made on 2026-11-29.** No code changed. They are in `docs/PHASES.md`, session 3.1b.
  1. **A site that refuses the client** (ruling 7). The page is read once in Renzo's browser, by him or by Claude at his request, and a copy goes into `data/interim/curated/`. The builder reads the copy, never the live site, and the row cites the page's public address. This is the by-hand route ADR-0010 already names.
- **Read by Claude in Renzo's Chrome on 2026-11-29**, after he said to: Pawsey's centre and contact pages, and AIMS's contact page. Both show the facility as open and give its address. The copies are in `data/interim/curated/pawsey/` and `data/interim/curated/aims/`. TEQSA's `robots.txt` disallows `/national-register` for every client, so Claude did not open the register.
- **Saved by Renzo on 2026-11-29:** TEQSA's register, its front page and results pages 1 to 5, in `data/interim/curated/teqsa/`. I read the saved copies: the summary table says 44 Australian Universities, and the results hold 44 distinct providers, each with a link to its register entry. Ruling 5 now says how to read them, how to write each `name`, and which eight are Group of Eight members.
  2. **Wonders on water** (rulings 3 and 10). Eight wonders sit just outside every region. Session 3.1c, ruling 5, already attaches a wonder to its nearest region, so no rule changes for seven of them. The Bunda Cliffs are re-pinned to the Head of the Bight (Q5689386): the cliffs' own item puts its point 41.4 km out to sea. The region is the same either way, Eyre Peninsula and South West (40601).
  3. **The Budj Bim pin** stays Q85749368, "Budj Bim heritage areas". The volcano (Q260465) is about 2 km away, and both points are in Warrnambool (21704).
- **Measured for these rulings**, by a scratch script with the honest client against the boundary file: each wonder's distance outside its nearest region (32 are inside; outside by 0.06, 0.20, 0.94, 3.16, 4.36, 4.97, 24.5 and 41.4 km); the Head of the Bight at (131.159, −31.4936), 3.05 km off region 40601.
- **3.1b now has a "Second part"** at the end of its ticket: the two lists, the re-pin, and a seventh acceptance check. 3.1c's check 9 gained a limit: no land wonder more than 10 km outside its region.
- Branch `p3/3.1b-rulings`, cut from `main` at `e14a136`. Committed. Not pushed. The previous handoff is `docs/handoff-archive/2026-11-29-after-3.1b.md`.

## Frozen artifacts
| File | Hash (sha256) | Frozen in |
|---|---|---|
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` | session 2.2, 2026-11-28 |

Nothing under `data/frozen/` was touched.

## Next session
**3.1b, second part** (Opus, effort low). Nothing blocks it once this branch is merged: the three browser copies are in `data/interim/curated/` on this machine. Branch `p3/3.1b-two-lists`, from `main`. Read the 3.1b ticket's rulings 5, 6 and 7 and its "Second part".

Then 3.1c, 3.1d and **3.2** (Fable). 3.1e can run any time after 3.1c. 3.1f runs after 3.1e, once Renzo's terrain files are on disk.

## Tier-tagged open items
- **Renzo-only:**
  1. **This branch.** Push `p3/3.1b-rulings`, open the PR and merge it. The second part starts from `main`.
  2. **Nothing to save.** The Pawsey, AIMS and TEQSA copies are all in place.
  3. **Rulings you may want to overrule**, all Fable's: the three above; from the readiness pass, the fire limit at 20°S, the 34-knot rule and the 23 research facilities.
  4. **Still open from earlier handoffs:** three files for 3.1f; the Bureau's terms, before session 3.3; salt lakes; the data licence rule (ADR-0011, proposed); the proposed retro fixes in `docs/retro.md` (two added on 2026-11-29); `ruff` as a dev dependency; two stale lines of rule text; ADR 0009 and 0010 to read; the proposed **Look** line for `CLAUDE.md`.
- **Opus-ready:**
  - 3.1b's second part, once item 2 is done.
  - Check the eleven names with standing against the gazetteers in a browser (none has a `gazetteer` link), and the fifteen landmass names (carried; Sonnet, needs the web).
  - Carried: a test pinning `grid.v1.json`'s hash; five functions over 50 lines; input hashes against `manifest.json`; `ozciv audit` takes about 3 minutes.
- **Still-needs-Fable:**
  - Session 3.2, after 3.1d. PHASES "Carried from the 3.1b readiness pass" lists what it must look at.
  - Readiness passes for 3.3 onward. The 5.1 pass writes the 40 wonder descriptions.
  - A ship-loop retro entry after each build session.
  - A short look if 3.1f fails DESIGN.md §4.4 check 3 or check 5.
  - Compare mode is specified in words only (DESIGN.md §5.7), and search results not at all.
  - A fidelity pass after 4.2, only if Renzo's comparison with the mock says the build reads wrong.

## Gate status
3.1b: **part done**. The second part is ready.

| Check | Result | Evidence |
|---|---|---|
| The first session's report | confirmed | 192 tests pass and 2 skip; `wonders.csv` has 40 rows, 40 ids, a coordinate on each; this session |
| The three refusals | confirmed | One request each with the honest client, 25 s timeout; this session |
| Pawsey and AIMS pages | read | In Renzo's Chrome, after reading each `robots.txt`; this session |
| TEQSA's saved pages | 44 distinct providers, matching the summary table's 44 | Scratch script over the saved copies; this session |
| The Group of Eight page | eight members, each a register name | Read with the honest client; this session |
| The wonders' distances and the two re-pin candidates | measured | Scratch script, this session |
| `pytest scripts/tests` | 192 passed, 2 skipped | this session, on this branch |
| `npm run format:check` | pass | this session |
| Rulings 5 and 7, as rewritten, read by a second agent as the builder | **not done** | I parsed the saved pages myself with a scratch script, so the steps are known to work once |

## Gotchas found this session
- Ruling 7 tells the builder to stop if a saved page states no address.
- A page saved from Chrome as "Webpage, Complete" does carry `saved from url=` near the top; all eight saved pages have it.
- Chrome names every results page the same, so one save replaced another. The fix was a count: 34 providers where the summary table says 44.
- TEQSA's register still lists the two universities that merged into Adelaide University. Session 3.2 decides whether all three count.
- `data/interim/` is ignored by git, so the three copies exist on this machine only.
- The curated lists are not sources, so "every source was read" in the readiness pass did not cover the pages their rows cite.
- `docs/` is in `.prettierignore`, so the format check does not cover these files.
