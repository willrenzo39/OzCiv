# Retro

## 2026-11-28 — planning session (Fable)
- **Went wrong:** guessed ABS URL patterns and SA3 table numbers from memory; several were stale (paths moved, rent stress is not a Census table, a new boundary edition exists).
- **Worked:** four Sonnet agents testing live URLs by source family while the architecture was drafted; one finding (Karpathy's renderer) reversed a stack decision before it cost anything.
- **Rule change to propose:** research briefs must say "identify yourself honestly; if a host refuses, report it and stop" — two agents retried blocked hosts with a browser-style client name, which was not asked for.

## 2026-11-28 — session 1.0, ratify decisions (Opus)
- **Went wrong:** `grill-with-docs` delegates to a `grilling` skill that is not installed. The interview ran inline, and its default paths (CONTEXT.md, docs/adr) didn't match this project's (GLOSSARY.md, docs/decisions).
- **Worked:** one decision per question, with the recommendation first. All ten were ratified quickly, and moving the glossary turned up three real term clashes (capital hex, site, territory) before any code used them.
- **Rule change to propose:** fix `grill-with-docs` so it either inlines the grilling loop or points at `grill-me`, and so it takes the glossary and ADR paths from the project.

## 2026-11-28 — session 1.1, scaffold (Opus)
- **Went wrong:** the Next 16 template brought in Google Fonts (a network call at build time), two experimental flags and a typecheck that fails on a fresh tree; and the Playwright browser cache was behind the pinned version.
- **Worked:** a fresh-clone run of every check before the handoff, which proves the committed tree passes and not just the working copy; the tests were written before the code, against a mock HTTP transport, so no network was needed.
- **Rule change to propose:** before writing the "Gate status" section, every Opus build session runs its acceptance checks in a fresh clone of its branch.

## 2026-11-28 — session 1.2, source recon (Opus)
- **Went wrong:** filling the source registry silently turned an old CLI test into a 200 MB download, and it was only caught because the suite got slower; the first rulings table also collapsed A1–A8 into one row until the spec review flagged it.
- **Worked:** three Sonnet probes by source family ran while the Tier A fetchers were built, and every decisive claim (licences, coverage, counts) was re-checked by hand before ruling; the two-axis review found real gaps (no failing exit code, unvalidated merges) that were fixed test-first.
- **Rule change to propose:** pipeline tests that call the CLI must run with an empty or fake `SOURCES` registry, enforced by a pytest fixture that blocks real HTTP, so a test can never reach the network.

## 2026-11-28 — session 2.1, grid generator (Opus)
- **Went wrong:** two real-data failures. Neither could show up on made-up test geometry. OR-Tools rejected the ticket's "large negative cost" at 28 km. Then lattice-isolated peninsulas (Shark Bay, the Cobourg Peninsula) hit a case that ruling 13 makes fatal. It took two full 10-minute sweeps to find them, one after the other.
- **Worked:** the three reviewers ran in parallel with the first sweep, and the code reviewer predicted both failures before the sweep reached them. Independent checks also held up. Overlaying hexes on polygons directly confirmed the surprising displaced seats. The metrics reproduced the readiness note's figures.
- **Rule change to propose:** before a long sweep, run one quick smoke test at the smallest candidate width with no pictures. Scale-dependent failures, such as solver ranges and lattice artefacts, sit at the small end.

## 2026-11-28 — session 2.2, grid sign-off (Fable)
- **Went wrong:** the grid that passed every check in session 2.1 drew state borders up to 150 km out of place, and the cause was a weight I wrote into the plan. The freeze brief also named three tests that pinned the old configuration when there were four, which cost one round trip.
- **Worked:** splitting one headline number (displaced hexes) by size of region. Twenty lines of read-only script found what 136 tests and three reviewers had passed. The freeze subagent stopped at the fourth test and asked, as its brief told it to.
- **Rule change to propose:** a gate reads the sweep's numbers split by where they fall (city or not, large region or small) before it looks at any total.

## 2026-11-28 — session 3.1a, ABS core (Opus)
- **Went wrong:** my first bridge checks were true by construction. Shares that sum to 1 and weights that sum to the mesh-block total pass on any parse, even a truncated one. The independent reviewer caught it; my own tests had only passing cases. The first real `ozciv audit` also crashed after 2.5 minutes of parsing, on one line the unit tests never exercised.
- **Worked:** caching every parsed source as a pickle in the scratchpad once (2.5 minutes) let each later real-data check run in seconds, including a copy of `audit.run` fed from the cache. All twelve rulings were mechanical in practice; the column names came straight from the metadata workbooks.
- **Rule change to propose:** every audit check in a ticket names one input that must make it fail, and has a test with that input.

## 2026-11-28 — session 4.1, visual direction (Fable)
- **Went wrong:** the first terrain glyphs put two dots over an arc, so every forested hill was a face; I saw it only because I rendered the mock and looked. The forest raster's zip is Deflate64 and would not unpack, so the forest threshold is set from the national table and not tested on hexes. I also patched files through shell heredocs and broke two of them, though `papercuts.md` already had that fix written down twice. And the session ran to about 67% of its context, past the 50% handoff line, because I never checked it at a phase boundary; Renzo had to ask. The natural stop was after his direction pick, with the mock built and `DESIGN.md` still to write.
- **Worked:** measuring before ruling. Elevation by height would have called northern NSW tableland "mountains"; relief on the real grid put them where a reader expects. Showing Renzo three directions on the real grid with real figures, in one mock with a switch, made the taste call one question.
- **Rule change to propose:** a gate that writes a rule for a pipeline session measures it on the real source first; where it cannot, it writes the check the builder must run and says so.

## 2026-11-28 — readiness pass for 3.1b (Fable)
- **Went wrong:** my first draft of the ticket failed an independent read as the builder, with eight blocking findings. It was three sessions' work in two tickets, one rule had two readings, and two checks could not fail: the same fault I had written a retro fix for after 3.1a, hours earlier. One tolerance was a guess, 5%, and the real gap was 15%. The plan's own definitions were wrong too: "cyclones within 100 km" counted tropical lows, and "Black Summer" counted the north's yearly burning. The pass also ran to about 62% of its context, past the 50% line.
- **Worked:** reading every source before writing its rule, which is how both false labels were found. Measuring each expected value with a separate script. Having the ticket read twice by an agent playing the builder: the second read found no blocker and re-derived the numbers.
- **Rule change to propose:** a ticket is not Opus-ready until an independent read as the builder finds no blocker, and the readiness pass reads each source the ticket names before it writes a definition from it.

---

# Ship-loop retro

Run by Fable on 2026-11-28, after session 1.2. The short entries above are each session's own notes and stay as written. The entries below put the same events into the ship-loop template: one root cause in the setup and one fix each. Every fix is `proposed` until Renzo approves it, and none has been committed.

## 2026-11-28 — planning session, plan and architecture (Fable)
- **What went wrong:** dataset addresses and table numbers were first written from memory, and several were stale. Two research agents then got past hosts that refuse script clients by sending a browser's client name, which nobody asked for.
- **Root cause in the setup:** the research brief said what to find and nothing about how to behave when a host says no. No standing rule covers the client name an agent gives.
- **The fix:** one line in the global `CLAUDE.md`, under Compute budget, that every research or fetch brief must carry: "Identify yourself honestly. If a host refuses, report it and stop."
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** `docs/DATA_AUDIT.md`, field note "Some government hosts refuse script clients" (planning reconnaissance); `docs/decisions/0010-honest-client.md`
- **Post seed:** Tried sending four agents to test every dataset link. Broke when two of them posed as a browser to get past a block. Fixed by writing the rule into the project and taking the slow route. Would do differently: put the rule in the brief before the first fetch.

## 2026-11-28 — session 1.0, ratify decisions (Opus)
- **What went wrong:** `grill-with-docs` tells the agent to call a `grilling` skill that is not installed, and it writes to `CONTEXT.md` and `docs/adr/` when this project uses `docs/GLOSSARY.md` and `docs/decisions/`. The interview ran inline and the paths were corrected by hand.
- **Root cause in the setup:** the skill hard-codes its file paths and depends on a second skill, and nothing checks that the second skill exists.
- **The fix:** edit `grill-with-docs` so it runs the interview itself (or points to `grill-me`) and takes the glossary and decision paths from the project, as the ship-loop paths table already does.
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** `~/.claude/skills/grill-with-docs/SKILL.md` line 10 (the call to `grilling`) and lines 28–52 (the fixed paths); there is no `grilling` folder in `~/.claude/skills/`
- **Post seed:** Tried running a decision interview from a packaged skill. Broke because the skill called a helper that wasn't there. Fixed by running the questions inline. Would do differently: test a skill's dependencies before a session leans on it.

## 2026-11-28 — session 1.1, scaffold: template defaults (Opus)
- **What went wrong:** the Next.js 16 template added Google Fonts (a network call at build time), two experimental flags and five packages that were not on the approved list. The packages needed a round trip to Renzo in the middle of the session.
- **Root cause in the setup:** the constraints lived in prose (PLAN §4.1 "no network calls", the §4.4 dependency list), and the list was written before the generator had ever been run. The ticket had no step that compared what the generator produced with those constraints.
- **The fix:** one line in the ship-loop readiness checklist: "A ticket that runs a generator lists what the generator adds (dependencies, flags, network calls) and checks it against the approved list before the first commit."
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** `docs/handoff-archive/2026-11-28-after-1.1.md`, "Gotchas found this session" and "Dependency audit"; commit `9f18bbb`
- **Post seed:** Tried scaffolding a static site from the standard template. Broke the "no network at build" rule on line one, because the template pulls a web font. Fixed by removing it and using system fonts. Would do differently: read what a generator adds before trusting it.

## 2026-11-28 — session 1.1, scaffold: works on my tree (Opus)
- **What went wrong:** the template's typecheck fails on a fresh tree, because it needs a type that Next generates. The Playwright browser cache was also behind the pinned version.
- **Root cause in the setup:** the acceptance commands ran only in the working copy, which carries generated files and caches that a fresh checkout does not have.
- **The fix:** one session rule in `docs/PHASES.md` §1: "Run the finish line in a fresh clone of the branch before writing Gate status." Sessions 1.1 and 1.2 both did this by choice.
- **Status:** dropped (Renzo, 2026-12-07): CI runs every pull request from a fresh checkout
- **Evidence:** `docs/handoff-archive/2026-11-28-after-1.1.md`, "Verified by a fresh clone" and the `next typegen` gotcha; commit `4da9171`
- **Post seed:** Tried the template's typecheck as it came. Broke on a fresh tree, where a generated type was missing. Fixed by making the typecheck generate it first. Would do differently: always run the checks from a clean clone.

## 2026-11-28 — session 1.2, source recon: a test reached the network (Opus)
- **What went wrong:** once the source registry was filled, an old test that runs `fetch` with no source ids began downloading about 200 MB on every run. It was noticed only because the suite got slower.
- **Root cause in the setup:** tests stay offline by convention only. Nothing fails when a test opens a connection, and there is no shared test setup (`scripts/tests/conftest.py` does not exist).
- **The fix:** one autouse fixture in `scripts/tests/conftest.py` that makes any real network connection fail the test. It needs no new dependency.
- **Status:** approved (Renzo, 2026-12-07); to be built after the launch
- **Evidence:** `docs/DATA_AUDIT.md`, field note "A test was downloading 200 MB"; `scripts/tests/test_cli.py` lines 35–36; commit `ee3d0e7`
- **Post seed:** Tried registering eight real data sources. Broke an old test, which quietly started downloading 200 MB each run. Fixed by emptying the registry in that test. Would do differently: block the network in tests from day one.

## 2026-11-28 — session 1.2, source recon: licence checks that a script cannot do (Opus)
- **What went wrong:** three licence questions ended the session unresolved. The rainfall grids were cut as "not open" under a rule nobody had written. Two terms pages (Bureau of Meteorology, NASA FIRMS) refuse script clients, so their checks landed on Renzo at the end.
- **Root cause in the setup:** PLAN §6 says "openly licensed" without a test, and the plan assumed a script could read every terms page.
- **The fix:** accept `docs/decisions/0011-data-licence-rule.md`, which states the test: anyone may reuse the derived data, commercially included.
- **Status:** approved (Renzo, 2026-12-07): ADR 0011 is accepted, with IBTrACS as its one named exception
- **Evidence:** `data/curated/source_rulings.csv`, rows C1, C2 and "B9 Köppen climate classes"; `docs/handoff-archive/2026-11-28-after-1.2.md`, Renzo-only items
- **Post seed:** Tried confirming every data licence by script. Broke on two government sites that block scripts, their copyright pages included. Fixed by reading those two by hand and writing down what "open" means. Would do differently: define the licence test before the first download.

## 2026-11-28 — ship-loop retrofit, readiness check before session 2.1 (Fable)
- **What went wrong:** the plan could not seat one region. Lord Howe Island is its own region, 564 km offshore, and seating only reaches 8 hex widths. The plan also said about half the regions are smaller than a hex, nearly all in capital cities. Measured: 64% at 40 km, with 35 of them outside the capital cities.
- **Root cause in the setup:** the plan was written before any data was on disk, so its geometry figures were estimates. No step re-checked them once the boundary file had been downloaded.
- **The fix:** one line in the ship-loop readiness checklist: "Figures a ticket depends on are measured from the data on disk, not carried over from the plan."
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** `docs/DATA_AUDIT.md`, field note "Readiness check before session 2.1"; `docs/decisions/0006-off-map-inset-hexes.md`
- **Post seed:** Tried handing the hex-grid ticket to a builder as written. Broke on paper first: one island region sits 564 km out to sea, beyond the reach of the seating step. Fixed by measuring the real boundaries before the build. Would do differently: re-measure a plan's estimates the day the data lands.

## 2026-11-28 — sessions 2.1 and 2.1b, grid generator: failures that only real data shows (Opus)
- **What went wrong:** two failures appeared only on the real boundaries, one full sweep apart. OR-Tools rejected the ticket's "large negative cost" at 28 km. Then Shark Bay and the Cobourg Peninsula hit a case that ruling 13 called a bug, so the session had to stop and hand off. A second session, 2.1b, applied the amended ruling.
- **Root cause in the setup:** the ticket's only run on real data was the full four-width sweep, which takes ten minutes and prints nothing until it ends. Its unit tests use made-up squares, and those cannot show a solver's number range or a peninsula the lattice cuts off. Ruling 13 was written by reasoning about geography; nobody had looked at a lattice.
- **The fix:** one line in the ship-loop ticket template, under "Finish line": "A ticket whose finish line has a long run on real data names a short one to run first: the smallest size, no pictures."
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** `docs/handoff-archive/2026-11-28-after-2.1.md`, "Gotchas found this session"; `docs/DATA_AUDIT.md`, field note "Shark Bay and the Cobourg Peninsula stop the 28 and 32 km grids"; `docs/PHASES.md` session 2.1, ruling 13 and its amendment
- **Post seed:** Tried sweeping four hex sizes in one ten-minute run. Broke twice at the smallest size, on things my toy test maps could never show. Fixed by ruling on the real case and running again. Would do differently: run the smallest size alone first, in two minutes.

## 2026-11-28 — session 2.1, grid generator: every check passed and the borders were wrong (Opus; found by Fable at 2.2)
- **What went wrong:** all four candidate grids passed their hard invariants and were handed to the gate with two soft-target misses. None of that showed the real defect. At 28 km, 1,109 of the 1,298 displaced hexes belonged to large outback regions, and the Northern Territory's borders were drawn as curves up to 150 km out of place. One term in the seating cost caused it. The builder built what the ticket said.
- **Root cause in the setup:** the ticket took its metrics from the targets table in PLAN §5.6. PLAN §5.4 also says "away from the cities nothing moves", and that sentence had no metric, so nothing measured it. The readiness checklist asks for acceptance "written as behaviour". It does not ask that every promise in the plan has a check. The readiness pass measured the boundary file and never put the largest region into the cost formula, where plain arithmetic (0.05 × 35²) shows the problem.
- **The fix:** one line in the ship-loop readiness checklist: "Each thing the plan says the build will do, or will not do, has a check in the ticket's acceptance."
- **Status:** approved (Renzo, 2026-12-07); the rule "every promise in the plan has a check"
- **Evidence:** `docs/decisions/0012-hex-width-and-grid-freeze.md`, "The centre weight"; `docs/DATA_AUDIT.md`, field note "The first grids bent the state borders"; the swept grids in commit `a4735e0`, `reports/grid/`
- **Post seed:** Tried trusting a hex map that passed 136 tests and every invariant. Broke on a ruler: the Northern Territory's straight borders were curves, 150 km out. Fixed by cutting one weight a hundredfold. Would do differently: turn every promise in the plan into a number before the build starts.

## 2026-11-28 — session 3.1a, ABS core: checks that could not fail (Opus; caught by an independent reviewer)
- **What went wrong:** the first checks on the mesh-block bridge were true by construction. "Each source unit's shares sum to 1" and "the weights sum to the mesh-block total" hold for any file the code can read, a truncated one included. The builder's tests for them had only passing cases. An independent reviewer caught it before hand-off, and the audit now compares the mesh-block total with the Census total, a number the bridge did not produce. Separately, the first run of `ozciv audit` on real data crashed after 2.5 minutes of parsing, on a line no unit test reached.
- **Root cause in the setup:** the ticket wrote those checks. Ruling 3 of session 3.1a lists them as the bridge's acceptance, and they are identities of the bridge's own arithmetic. The readiness checklist asks for acceptance "written as behaviour"; it does not ask whether a check can fail, or where its expected number comes from. The readiness pass that wrote ruling 3 was Fable's.
- **The fix:** one line in the ship-loop readiness checklist: "Each check in a ticket names an input that must make it fail, and takes its expected value from somewhere other than the code under test."
- **Status:** approved (Renzo, 2026-12-07); the rule "each check can fail"
- **Evidence:** the session 3.1a entry above ("my first bridge checks were true by construction"); `docs/handoff-archive/2026-11-28-after-3.1a.md`, "State now" (the bridge checks as they ended up) and "Gate status" (the reviewer's seven findings); `docs/PHASES.md` session 3.1a, ruling 3; `docs/DATA_AUDIT.md`, field note "Mesh-block counts and the Census pack differ by a few thousand people"
- **Post seed:** Tried checking a population lookup by asserting that its shares add up to 1. Broke nothing, ever: that check passes on half a file. Fixed by comparing its total with the Census, a number it did not make. Would do differently: for every check, name the input that fails it before writing the code.

## 2026-11-28 — session 4.1, visual direction: two layouts, checked at two sizes (Fable; found by Fable on the pull request)
- **What went wrong:** the session specified a desktop layout from 761 px and a phone layout up to 760 px, and rendered the mock at 1,440 × 900 and 390 × 844 only. Between those sizes neither layout held: at 1,024 px wide the desktop legend covered Victoria and Tasmania and the search hint wrapped onto three lines, and the phone sheet left a landscape window a map about 200 px tall. It was found by chance, when the orchestrating session opened the mock in a pane 800 px wide. The first fix proposed to Renzo, moving the breakpoint to 1,024 px, was also wrong, and was caught only because it was rendered before it was written down. Separately, the session ran to about 67% of its context, past the 50% handoff line.
- **Root cause in the setup:** the ticket's acceptance said "desktop and phone layouts both specified". It named two layouts and no widths, so two sizes were a fair reading of it, and the gate passed. The ticket was Fable's. The readiness checklist asks that a UI ticket record its prototype pick; it does not ask at which sizes a layout is checked.
- **The fix:** one line in the ship-loop readiness checklist: "A ticket with a layout names the window sizes its acceptance is checked at, including the width just either side of each breakpoint."
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** `docs/DESIGN.md` §8 ("Compact exists because neither of the other two works between those widths"); `HANDOFF.md`, gate status, the row "Desktop and phone layouts both specified"; the commit on PR #9 that adds the compact layout to `design/mock.html`; the session 4.1 entry above for the context overrun
- **Post seed:** Tried signing off a map design at a desktop size and a phone size. Broke at every width in between: the legend sat on top of Victoria. Fixed with a third layout built from parts of the other two. Would do differently: open the mock at the awkward widths before writing a single breakpoint down.

## 2026-11-29 — session 3.1b, curated lists (Opus)
- **Went wrong:** two of three lists could not be built: TEQSA hangs for the honest client (even on `robots.txt`) while answering a plain request in 0.1 s, and Pawsey returns 403 and AIMS hangs. The readiness pass checked Wikidata and the Go8 page but never the register the universities list rests on.
- **Worked:** wonders went cleanly: pins read by hand, coordinates by script, every pin had a coordinate, and the map check put all 40 in their state on the first run.
- **Rule change to propose:** a readiness pass opens every page a ticket's rows must cite, with the honest client, before the ticket is called Opus-ready.

## 2026-11-29 — session 3.1b, curated lists: the readiness pass never opened the pages the rows cite (Fable)
- **What went wrong:** the ticket was called Opus-ready, and two of its three lists could not be built: TEQSA and AIMS never answer the pipeline's client and Pawsey returns 403. A second gap was smaller: ruling 10 asked that every wonder "falls in" a region, when eight sit on water just outside one.
- **Root cause in the setup:** the readiness pass read every Tier B source with the honest client, and took "source" to mean the datasets. The curated lists are not sources, so the pages their rows cite were never opened. Ruling 7 said to stop on a refusal and gave no route, so the builder could only stop.
- **The fix:** one line in the ship-loop readiness checklist: "Every page a ticket's rows must cite has been opened with the project's own client, and a refusal has a written route."
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** `docs/handoff-archive/2026-11-29-after-3.1b.md`, "Stopped by ruling 7"; PHASES, session 3.1b, ruling 7 as rewritten on 2026-11-29. The second part then stopped on three more rows for the same reason: no one had tried each row end to end (a university with no coordinate, a locality with no item, an operator with two pages).
- **Post seed:** Tried handing an agent a list to build from a public register. Broke on the first request: the register silently drops any client that names itself. Fixed with a page saved by hand and cited. Would open every cited page before calling a ticket ready.

## 2026-11-29 — session 3.1b, second part (Opus)
- **Went wrong:** the spec fixes 44 universities but ruling 5 also says to stop on a provider with no coordinate and no P159; one provider is exactly that, so check 4 cannot pass as written. Two facility rows hit the same kind of gap (a disambiguation item; two operator pages).
- **Worked:** reading the saved register by script gave the 44 names in one pass, and CSIRO's own state-location index gave every lab's page and address, so 21 of 23 facilities were confirmed with the honest client.
- **Rule change to propose:** a readiness pass that fixes an exact count should also confirm every row can meet the coordinate rule, or say what happens to a row that cannot.

## 2026-11-29 — session 3.1c, hazards and facilities (Opus)
- **Went wrong:** the fire polygon is invalid as served, so the first real run crashed in a union; the ruling's "cut, then repair" order only works with a cut that tolerates invalid input. One ruling (3) defines the agricultural Joins row two ways that cannot both hold.
- **Worked:** every acceptance value was measured outside the code, so the first real run could be checked number by number; all ten rows matched, most exactly, with no tuning.
- **Rule change to propose:** a readiness pass that measures a polygon should note whether it is valid as served, and how it was repaired to get the number.

## 2026-11-29 — session 3.1d, the distribution report (Opus)
- **Went wrong:** the first draft of the checks took their expected counts from the code (190 columns, 95 sections), so a dropped metric would have shrunk the expectation with it; the spec review caught it.
- **Worked:** every acceptance value was measured outside the code, so the first real run matched all six rows and all 17 pass counts exactly, with no tuning.
- **Rule change to propose:** an audit check states its expected count as a literal from the ticket, never as `len()` of the thing it checks.

## 2026-11-29 — session 3.1e, per-hex hazards and where points are drawn (Opus)
- **Went wrong:** the first determinism check hashed the rows in reverse order through a function that sorts before hashing, so it could never fail; two reviewers caught it. The ticket's "nearest cell by centre distance" for wonders at sea does not say distance from what.
- **Worked:** a probe script on the real files before wiring the audit showed every acceptance value matching the ticket (all nine cyclone counts exact, fire within 0.001), so the audit wiring needed no tuning.
- **Rule change to propose:** a determinism check must be able to fail: state the bad output it would catch, and make sure no sort or normalisation sits between that output and the comparison.

## 2026-11-29 — session 3.2, scoring calibration (Fable)
- **Went wrong:** the plan's margin rule divided by a median absolute deviation that is 0 for power generation, and its Science formula let one of three parts run three times as far as the others. Neither had been run on a number before this gate.
- **Worked:** the region table from 3.1d: every rule could be tried in a few lines, so the session opened no raw data. A scratch evaluator, outside the pipeline, now gives 3.3 a golden test for all 340 regions.
- **Rule change to propose:** below, in the ship-loop template.

## 2026-11-29 — ship-loop, after session 3.2 (Fable)
- **What went wrong:** two formulas in the plan failed on real data at the gate that was meant to freeze them: a margin that divided by zero, and a composite that one part dominated. The gate caught both, but it had to redesign them instead of tuning thresholds.
- **Root cause in the setup:** the 3.1d ticket asked for the distribution of every metric and each rule's pass count, but not for the plan's own formulas run on those metrics. The report showed every input to the margin and never the margin.
- **The fix:** one line in the ship-loop readiness checklist: "A ticket that prepares a gate runs every formula the gate will freeze on the real data, and reports its range."
- **Status:** approved (Renzo, 2026-12-07); the rule "run what will be frozen on the real data"
- **Evidence:** `docs/decisions/0014-scoring-calibration.md`, "What the draft rules did on the real data"; `reports/distribution_report.md` has no margin or spread unit in it.
- **Post seed:** Tried to score 340 regions by how far past a threshold each one is. Broke: the yardstick was zero for power stations, so every power region won. Fixed with a yardstick that cannot be zero. Would do differently: run the formula on real numbers before the day it is frozen.

## 2026-11-29 — readiness pass for 3.3 (Fable)
- **Went wrong:** my first draft of the five tickets failed the independent read as the builder. One acceptance row would have failed on correct output, because it compared a figure rounded twice (seven regions). Four rulings had two readings: where a broken config raises, which files have a schema, which ids a cross-file check covers, and how a credit is split. Five checks could not fail, the fault I have now written into a draft twice. I had also quoted two numbers without measuring them, and found them only by re-measuring everything the tables state. The pass ran to about 60% of its context, past the 50% line; the natural stop was after the measuring, with the tickets written in a second session.
- **Worked:** one cached run of the pipeline's own functions made every later measurement take seconds, and it matched the committed outputs byte for byte before anything was built on it. A second evaluator written from the two configs alone. Mocking every site file from the real data before ruling its shape. Reading the tickets' own tables back out of the page by script. The independent read re-derived twenty figures and all matched.
- **Rule change to propose:** below, in the ship-loop template.

## 2026-11-29 — ship-loop, after the 3.3 readiness pass (Fable)
- **What went wrong:** a sentence frozen at the 3.2 gate prints "0.00 people live on each square kilometre here" for a real region, Blue Mountains – South. The gate wrote 20 sentence templates and six number formats and froze them without filling one for every region. This pass found it by filling all 340.
- **Root cause in the setup:** the fix proposed after 3.2 says a gate runs every formula it will freeze on the real data. A sentence with a placeholder and a format is a formula too, and nobody read it that way: the 3.2 acceptance checked badges, coverage and litmus regions, and no row asked for the wording to be filled and read. The gate was Fable's.
- **The fix:** one line in the ship-loop readiness checklist, beside the one proposed after 3.2: "Public wording with placeholders is filled for every case it will be shown for, and its lowest and highest outputs are read, before it is frozen."
- **Status:** approved (Renzo, 2026-12-07); folded into "run what will be frozen on the real data"
- **Evidence:** `docs/DATA_AUDIT.md`, field note "A frozen sentence that reads wrongly"; `data/frozen/badges.config.json`, the `remote_country` fallback badge; `HANDOFF.md` of this date, Renzo-only item 2.
- **Post seed:** Tried freezing one plain sentence per badge to say why a place earned it. Broke on the emptiest region in the country: "0.00 people live on each square kilometre here". Fix proposed: a sentence that needs no tiny decimal. Would do differently: fill every sentence with every real value before freezing a word.

## 2026-11-29 — session 3.3a, scoring (Opus) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** a `sed -i` edit to a test fixture silently matched nothing in Git Bash, so 13 tests failed for the wrong reason until I read the file back.
- **Worked:** writing `score.py` from the two configs and the rulings alone: the golden test passed on the first run, and every expected hash in the ticket matched byte for byte, so nothing needed tracing.
- **Rule change to propose:** after any scripted edit, assert the replacement happened (count the matches) instead of trusting the exit code.

## 2026-11-29 — session 3.3b, the map files (Opus) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** I edited `export.py` while the finish line was running in the background, so the first `ozciv build` may have run the code from before the edit. The success path did not change, and the second build and the test run after it used the final code.
- **Worked:** caching `export.load`'s result in the scratchpad turned each 6-minute build into a few seconds; with the ticket's literals as tests, all 22 site-file checks passed on the first real build.
- **Rule change to propose:** freeze the code before starting a background finish line; any edit after that restarts it.

## 2026-11-29 — session 3.3c, the region files (Opus) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** the security reviewer subagent stalled on a Bash permission prompt that nobody was there to answer, so I had to stop it and do the security pass inline. A shell heredoc that appended the acceptance tests also failed, though it wrote nothing.
- **Worked:** running the review before the finish line, not after. Its fixes (failure tests for the build, the SA2 join guard, all 97 ids and 19 division names as literals) went in while the code could still change, and the finish line ran once on frozen code. A script that expanded ruling 7 straight from PHASES.md confirmed the labels CSV with 0 differences.
- **Rule change to propose:** in an unattended session, give review subagents only read tools (no Bash), or tell them in the brief to use Read and Grep only, so that none can block on a prompt.

## 2026-11-29 — session 3.3d, Receipts (Opus) — status: dropped (Renzo, 2026-12-07): covered by "every count states its rule"
- **Went wrong:** two shell heredocs mangled my edits: one turned a `
` in a test string into a real newline, and I first wrote a garbled assertion for the B8 note. Both were caught by the test run, not by reading.
- **Worked:** caching `export.load` once and running `build_from` on the pickle; a script that diffed `receipts.csv` against the ticket's tables (0 differences); the read-only reviewer ran before the finish line, and its cheap fixes landed while the code could still change.
- **Rule change to propose:** a ticket that sets a size limit should say "gzip -9" next to the number, not only by reference to another ticket's ruling (3.3d ruling 6 reads like raw bytes until you open 3.3b ruling 8).

## 2026-11-30 — session 3.1f, terrain (Opus) — status: dropped (Renzo, 2026-12-07): covered by measuring from the data on disk
- **Went wrong:** the attribute table's header is `VALUE *` (with a BOM), not the `VALUE` the ticket names, and one finish-line fetch timed out; both surfaced only on the real files.
- **Worked:** fetching and parsing the real files before writing `terrain.py`, and a scratch run that filled the forest cache while the audit was written; the read-only reviewer ran before the final finish line and caught a check that could never report.
- **Rule change to propose:** a ticket that names a published file's columns should quote its header line as read, so a marker like `VALUE *` is in the spec, not a builder's call.

## 2026-11-30 — session 3.3e, the terrain file (Opus) — status: approved (Renzo, 2026-12-07); the rule "a ticket lists the earlier tests and pictures it touches"
- **Went wrong:** ruling 4 expected a `DATA_AUDIT.md` diff from `fetch`'s date stamp, but fetch ran the same day as 3.1f's, so there was none; a test counting `read_receipts()` rows was not in the ticket's list.
- **Worked:** acceptance row 2 read its hash from the Terrain table rather than a literal, so the file was proven against the audit with no copied number.
- **Rule change to propose:** a ticket that adds rows should name every test that counts them (grep for the old count when ruling it).

## 2026-11-30 — the 4.2 readiness pass (Fable) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** two expected values in the new tickets (a view's scale and a blended pixel) were first written from mental arithmetic and were wrong; a script caught both before the tickets were committed.
- **Worked:** working out every golden number from the committed site files by the design's rules, so each acceptance row has a value a builder's code must reproduce; splitting one thin ticket into four before anyone built from it.
- **Rule change to propose:** a readiness pass writes no number into an acceptance row unless a script printed it in that session.

## 2026-12-01 — session 4.2a, the data loader and the pure modules (Opus) — status: dropped (Renzo, 2026-12-07): covered by "run what will be frozen on the real data"
- **Went wrong:** two of my own extra assertions failed, not the ticket's: a same-region border check that forgot a region can span two landmasses, and DESIGN.md's prose "0.35 at 50 people" (the formula gives 0.355).
- **Worked:** every golden number in the fifteen rows came out of the code first time; writing each row as a test named `acceptance row N` made the gate table a copy of the test output.
- **Rule change to propose:** a design document's worked examples in prose should be printed by the same script as the acceptance values, so prose and rows cannot drift.

## 2026-12-01 — session 4.2b, the map canvas (Opus) — status: dropped (Renzo, 2026-12-07): superseded by Fable's check of 4.2b
- **Went wrong:** two of my own tests were wrong, not the code: row 3's "drag far past the grid" dragged 80 map units where 97 were needed, and a second `-` pressed mid-animation compounded off the in-between view until the step aimed at the running step's target.
- **Worked:** grouping land fills by their written colour (a few hundred fill calls instead of 12,000) and moving the cached base with a CSS transform kept the slowed phone's longest frame near 22 ms against a 50 ms limit, with no dependency; all six Playwright rows passed on the first build.
- **Rule change to propose:** a frame-time ruling should say whether rasterisation counts; Chromium records canvas commands in the callback and rasterises later, so "callback time" alone can pass on a phone that still stutters.

## 2026-12-01 — Fable's check of session 4.2b — status: approved (Renzo, 2026-12-07); the rule "one performance rule"
- **Went wrong:** the ticket's frame-time ruling timed the map's frame callback, so the perf run passed (longest 23 ms) while the gap between frames at each base redraw was 50 to 150 ms on the slowed phone without a graphics card.
- **Worked:** measuring a second way (gaps between animation frames, input faster than frames, with and without the graphics card) and matching each long gap to a redraw the map had recorded.
- **Rule change to propose:** a performance ruling gates what the visitor sees (the gap between frames), and its harness says whether it ran with a graphics card.

## 2026-12-01 — session 4.2c, names and markers (Opus) — status: approved (Renzo, 2026-12-07); folded into "one performance rule"
- **Went wrong:** the first perf run with names on put the slowed phone's longest frame at 40 to 51 ms (limit 50): the first time a string is drawn it costs about 10 ms more than later, and the inset labels first appeared inside a forced redraw mid-gesture.
- **Worked:** timing each part of the names redraw inside the perf run found the cause in one pass; measuring every fixed-size string once at load brought the longest frame back to 23 to 25 ms, against 20 to 23 ms with `names=0`.
- **Rule change to propose:** a perf ruling should say whether the run starts warm or cold; first-use costs (fonts, shaped text) land in whichever redraw happens to come first, so a cold start can fail or pass by luck.

## 2026-12-01 — session 4.2d, layers and the legend (Opus) — status: approved (Renzo, 2026-12-07); folded into "a ticket lists the earlier tests and pictures it touches"
- **Went wrong:** putting the rail beside the map narrowed the map element, which broke two older tests that had assumed it filled the window (the home page's box, and twelve wheel turns reaching `s` = 90 on the phone); and script edits on Windows wrote CRLF, failing `format:check` on the first finish-line run.
- **Worked:** writing rows 1 to 5 against `hexFill` and the site files, so every expected pixel and legend number came from 4.2a's code, not from copying; all five passed on the first build.
- **Rule change to propose:** a ticket that changes the map element's size should list the earlier tests that depend on it, as it lists the files it touches.

## 2026-12-01 — Fable's check of session 4.2d — status: approved (Renzo, 2026-12-07); folded into "one performance rule"
- **Went wrong:** the ticket's frame-time run (Fable's ruling) covered Terrain and Gold only, and its gestures never redraw the whole country. Population took 195 ms a redraw and Badges 80 ms, and the build passed: 4.2b fills each colour as one path, and the layers with the fewest colours have the largest paths.
- **Worked:** timing a change of layer for every layer, then a stand-alone benchmark that showed the cause and the fix (paths of 128 hexes: 203 ms to 18 ms) and counted seam pixels before the fix was ruled.
- **Rule change to propose:** a performance ruling names the worst case it must hold on (here: every layer, at the national view), not a representative one.

## 2026-12-01 — session 4.2e, the three layouts (Opus) — status: dropped (Renzo, 2026-12-07): covered by "every count states its rule"
- **Went wrong:** the e2e spec for rows 1 to 3 was written before the components but not run red first, so its first run was already against the build; and a `<header>` inside `<main>` is not a banner landmark, which only the home test caught.
- **Worked:** putting the bands in one pure module (`layout.ts`) that the controller, the e2e helper and the CSS widths all follow, so every older view test followed the new layouts by changing one helper line.
- **Rule change to propose:** a size gate should say whether `nomodule` scripts count; here they are 39.5 KB of the 196.7 KB, and the answer decides whether Phase 5 has 3 KB or 43 KB of room.

## 2026-12-01 — Renzo's phone check of 4.2e, and ticket 4.2f (Fable) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** on Renzo's iPhone the pill's legend card could be closed only by its 60 px strip. Fable's ruling gave two ways out, the strip and `Esc`, and a phone has no `Esc`; Fable's check tapped the strip by its coordinates, so it could not miss the way a thumb does. Then 4.2f's own ruling squeezed the Hazards buttons beside the new close button, and "Declared disasters" ran out of its box; the build's test compared boxes, not text, and passed.
- **Worked:** a copy of the built page that posted what each tap landed on back to the PC. One try from the phone showed the strip toggling every time and three map taps leaving the card open, and ruled out three guessed causes (double tap, page zoom, overlap). Fable's check measured every line of text in the card, in three fonts, and found the overflow.
- **Rule change to propose:** a ruling that opens anything over the map says how it closes by touch alone, with a target of at least 36 px or a tap outside, and has an acceptance row for it.
- **Evidence:** the tap log of 2026-12-01 (in `HANDOFF.md`'s account of the phone check); `e2e/legend-close.spec.ts`.
- **Post seed:** Tried a legend card that opens from a small colour strip. Broke on a real phone: no Esc key, so the strip was the only way out. Fixed with tap-outside and a close button. Would do differently: write the way out into the ruling before the way in.

## 2026-12-01 — session 4.2f, closing the legend card by touch (Opus) — status: dropped (Renzo, 2026-12-07): too narrow to keep as a rule
- **Went wrong:** the ticket said the card's first row must clear the close button, but on Badges the second row reached 3.2 px under it and on Hazards at 1,024 px the narrowed row was 1 px short; and acceptance row 1 as written could not catch a missing `lastTap = null`, because its closing click was the first click after load. My fix for Hazards (`min-w-0`) passed row 5, which compared boxes only, while the label ran out of its button under the cross; Fable's check caught it.
- **Worked:** row 5's geometric check (box overlap, `Range` rects, `elementFromPoint`) over twelve cases at three sizes found both layout misses on the first green run; a mutation run proved the added ruling-1 test catches the double click.
- **Rule change to propose:** a ruling that adds a guard line (`lastTap = null`) names the input sequence that needs it; and an overlap check covers the text inside boxes (a `Range` per text node), not only the boxes.

## 2026-12-01 — session 4.2f, the chip row (Opus) — status: approved (Renzo, 2026-12-07); folded into "a ticket lists the earlier tests and pictures it touches"
- **Went wrong:** the chip row's rulings met two older promises head on: the right arrow's box covers the point where 4.2e's chip-scroll test starts its drag, and the phone pictures show the row, so "pictures unchanged" could not hold; and a 4.2e test had been flaky (2 in 12) all along.
- **Worked:** repeating the suspect test on the previous build before blaming the new code, which showed the flake was older and pointed at the `matchMedia` race.
- **Rule change to propose:** a ticket that adds anything to a control the pictures show says whether the pictures are re-taken, and lists the earlier tests whose pointer paths cross the new element.

## 2026-12-01 — Renzo's check of the merged 4.2f, and ticket 4.2g (Fable) — status: approved (Renzo, 2026-12-07)
- **What went wrong:** a finger could not scroll the layer chips on Renzo's iPhone, in 4.2e and in 4.2f. The row had `pointer-events: none` so the map showed through round the chips (Fable's ruling), and an iPhone will not scroll such a container. Every test ran in Chromium, which does. Fable's first guess at the cause, the new fade, was wrong.
- **Root cause in the setup:** all automated checks use one desktop engine; nothing in a ticket said which behaviours that engine cannot vouch for, and the real-phone check came after the merge, not before it.
- **The fix:** a ticket that changes how touch scrolls, pans or taps names a real-phone check as a gate before its pull request is opened, not after the merge.
- **Status:** approved (Renzo, 2026-12-07)
- **Evidence:** the four-version table in 4.2g's ticket (`docs/PHASES.md`); `e2e/chips.spec.ts`.
- **Post seed:** Tried a chip row that lets the map show through by ignoring touches. Broke on an iPhone only: it will not scroll a container that ignores touches. Fixed by letting the row take touches while it scrolls. Would do differently: test the guess on the real device before fixing; mine was wrong.

## 2026-12-01 — session 4.2g (Opus) — status: dropped (Renzo, 2026-12-07): too narrow to keep as a rule
- **Went wrong:** acceptance row 3 named a test point (2 px below the row) inside Chromium's touch-adjustment reach, so it failed on the code before the change and after it, and time went on a red that was not the fault's.
- **Worked:** logging `pointerdown`/`pointercancel` targets at a few offsets on both builds, which showed the browser moving the touch, not the code.
- **Rule change to propose:** a touch test that starts next to a control starts at least 12 px from it, or the ticket says why it must be closer.

## 2026-12-02 — the Phase 5 readiness pass (Fable) — status: approved (Renzo, 2026-12-07); folded into "run what will be frozen on the real data"
- **What went wrong:** two of DESIGN.md's own statements were false on the real data and would have been built as written: "the highest" from 99.5% calls the second lowest of 340 regions "the lowest", and the mock's Bondi and St Kilda examples for Receipts do not hold on the frozen grid. My own first draft of the About page had four sentences a script could contradict ("to 2025", "nothing else", "no data", "every figure"). And nine tickets written in one sitting still left four gaps that would have stopped a build; the read as the builder found them, not me.
- **Root cause in the setup:** a design document's thresholds and worked examples are prose. They were written before the data was frozen, and nothing runs them again afterwards. The readiness pass checked the numbers it wrote into acceptance rows, and not the sentences it wrote for the page.
- **The fix:** a readiness pass runs every threshold, example and public sentence it cites or writes against the committed data by script, the design document's and its own, before a ticket points at them.
- **Status:** approved (Renzo, 2026-12-07); folded into "run what will be frozen on the real data"
- **Evidence:** PHASES 5.1a ruling 2 and 5.2a ruling 4; the amendments in DESIGN.md §5.3 and §6; `docs/copy/about.md`; the five builder-read reports summarised in `HANDOFF.md`.
- **Post seed:** Tried handing a build agent a design rule: the top 0.5% is "the highest". Broke on 340 regions: the second lowest would read "the lowest". Fixed by wording a region's standing from counts, not cut-offs. Would do differently: run every example in the design against real data the day the data freezes.
- **Worked:** five Opus reads as the builder, each made to work the expected values out again from the site files: about 230 values matched and about eighty questions came back before any code was written; a throwaway build outside the repository settled how a static export makes a share image before the question went to Renzo.

## 2026-12-02 — session 5.1a (Opus) — status: approved (Renzo, 2026-12-07); folded into "every count states its rule"
- **Went wrong:** row 15's literal check ("no string contains null") failed on real names (Cronulla, Nullarbor), and ruling 11's "round to one decimal; from 10.0 a whole number" reads two ways, which differ on three regions no row covers.
- **Worked:** every acceptance value was right the first time the code ran; a parallel spec read caught the factor ambiguity and a missing field that the tests alone did not.
- **Rule change to propose:** a ticket's rounding rule gives one worked example on each side of every threshold it names, taken from the committed data where one exists.

## 2026-12-02 — session 5.1b (Opus) — status: approved (Renzo, 2026-12-07); the rule "a movement or state names what interrupts it"
- **Went wrong:** the first build passed all fourteen rows, yet the code review found four real faults no row reached: a keep-in-view pan kept running after Esc or a new selection, a double click could select a second region mid-pan, a waiting re-check survived the visitor's own drag, and the panel's breakpoint was read two ways. My first fix for the double click then swallowed a quick first click on a cold-opened panel.
- **Worked:** writing all fourteen rows red before any code (13 went green on the first build), and running the full e2e suite early, which listed exactly the earlier tests ruling 10 had predicted.
- **Rule change to propose:** a ticket that adds an animation the map runs by itself names what stops it (a new selection, a band change, the visitor's gesture) and has a row for each.

## 2026-12-02 — session 5.1c (Opus) — status: approved (Renzo, 2026-12-07); folded into "a movement or state names what interrupts it"
- **Went wrong:** all eleven rows passed, yet the code review found that a drag cut short (the sheet closed or the phone turned mid-drag, a second finger) left the dragged height stuck on the page; and the spec read found three rows tested more loosely than written (one sample of `data-cx` per drag, Close tapped at one height, the box not re-read after the turn back).
- **Worked:** writing all rows red first (ten of eleven went green on the first build), and keeping the arrangement to one media query held equal to its constant by a unit test, so the CSS, `data-sheet` and the bands never disagreed in any test.
- **Rule change to propose:** a ticket that adds a drag names what happens when the drag is cut short (the element goes away, a second pointer, a lost capture) and has a row for it.

## 2026-12-02 — session 5.1d (Opus) — status: approved (Renzo, 2026-12-07); the first half folded into "a new way in is tried with each existing one", the second folded into "one performance rule"
- **Went wrong:** all sixteen rows passed, yet the code review found that after one search result every later selection pulled the focus into the panel, so the arrow keys stopped after one press; no row ran a search and then the keys. Separately, the phone fly run misses 4.2b's target because a fly has about ten frames, so its 95th percentile is its slowest frame.
- **Worked:** rows 1 to 3 written from the ticket's own expected values went green on the first run, and the `names=0` switch split the slow fly frame into names (49 ms) and the selection's redraw (35 ms) in two runs.
- **Rule change to propose:** a ticket that adds a second way to select (search, keys) has a row that uses it and then each earlier way in turn; and a frame-time target for an animation under about 30 frames is set on its longest frame, not its 95th percentile.

## 2026-12-02 — session 5.1e (Opus) — status: approved (Renzo, 2026-12-07); folded into "a movement or state names what interrupts it"
- **Went wrong:** all eleven rows passed, yet the reviews found four faults no row reached: a row lost its "national median" line when A had no value (row 2 only tested B missing); on a phone B was kept in view against the peek's bands before the sheet rose; starting to pick stopped the pan keeping A in view; and closing the compare view dropped the focus to the page. First phone runs also failed on taps read while the sheet was still moving.
- **Worked:** rows 1 and 2 written from the ticket's numbers went green on the first run, and keeping B, picking and `vs` in the controller next to the selection meant the Esc ladder, the keys and the address needed no new wiring in the page.
- **Rule change to propose:** a ticket that adds a state on top of the selection (picking, a second region) has a row that enters it while the last move is still animating, and one that leaves it with the focus inside what goes away.

## 2026-12-03 — session 5.2a (Opus) — status: dropped (Renzo, 2026-12-07): too narrow to keep as a rule
- **Went wrong:** all thirteen rows passed, yet the quality review found Tab stuck at the first closed "Files and checksums" — row 6 walked Tab only on the second tab, which has no `<details>`, and checked "inside the drawer", which a stuck focus also satisfies.
- **Worked:** one context for "open the drawer" kept every link a two-line change, and stopping keys natively at the drawer's root made row 12 pass with no change to the controller.
- **Rule change to propose:** a focus-trap row walks Tab across every tab of the dialog and asserts that each press moves the focus, not only that it stays inside.

## 2026-12-03 — session 5.1f (Opus) — status: approved (Renzo, 2026-12-07); folded into "a movement or state names what interrupts it"; "run the e2e suite twice" dropped
- **Went wrong:** all ten rows passed, yet the quality review found that my resize change cut a search result's fly short (no row resizes during a fly), and an earlier double-click test failed only on its second full run, because its clicks now land on a sliding map.
- **Worked:** carrying the slide as px still to move (`slideBy`) and folding it into shared ruling 4's check gave "one move" by construction, and rows 2 and 4 read it exactly (view text back to the same digits; `cx` never turns back).
- **Rule change to propose:** a ticket that adds a new movement of the map lists each running animation (pan, fly, zoom step) and says whether a resize or a selection made during it stops, carries or ignores it; and the finish line runs the e2e suite twice when a ticket changes when the map moves.

## 2026-12-03 — planning session, 5.1e to 5.1f (Fable) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** a test of 5.2a's fix failed in CI because Fable's note to the build gave it a pill height in px to assert; and across three checks, eleven of Fable's own checks failed first for faults in the script, not the build.
- **Worked:** writing the check script from the ticket before the build hands off, and tracing each failure before reporting it, kept every false alarm from reaching Renzo; one real fault (browser keys swallowed) and two ticket gaps were caught before the phone check.
- **Rule change to propose:** a fix Fable sends back to a build names what to assert, never a measured number in px; and Fable's check script reads the site's own constants (the cell box, the largest zoom) from the source rather than restating them.

## 2026-12-03 — session 5.2b (Opus) — status: approved (Renzo, 2026-12-07); the rule "a new way in is tried with each existing one"
- **Went wrong:** every acceptance row passed on the first build, yet the quality review found the menu staying open under a drawer opened by the keyboard (so `Esc` closed the wrong thing), and the spec review found `Esc` reaching the menu before the search list; neither row combines the menu with anything else that opens.
- **Worked:** building the table from `panelModel` and sorting by the site file's own values made row 1 and every sort order pass at once, and a word-for-word unit test of About (with one word changed to watch it fail) guards the copy the e2e row only samples.
- **Rule change to propose:** a ticket that adds a rung to shared ruling 8 has a row that opens it together with each rung beside it (the one above and the one below) and presses `Esc` twice.

## 2026-12-03 — session 5.2c (Opus) — status: approved (Renzo, 2026-12-07); folded into "each check can fail"
- **Went wrong:** a `review:` test of the share notice's `Esc` rung passed with the rung's `stopImmediatePropagation` removed, because the focus sat in the field and the map's own `Esc` skips text fields; only a planted fault showed the test proved nothing.
- **Worked:** probing that Turbopack writes a route handler's PNG before building on it, and pixel checks read from `out/` (row 9), turned the share images from "looks right" into numbers a test holds.
- **Rule change to propose:** every `review:` test that guards behaviour already built is run once against a planted fault before it is counted, and the hand-off says which fault.

## 2026-12-04 — Fable's check of 5.2c — status: approved (Renzo, 2026-12-07)
- **Went wrong:** the ticket's five pictures were chosen by fame and by one long name, and none had a long city note, so text set `nowrap` in the card's fixed strip ran off the edge on 7 cards and nobody could see it by looking; one planning session also ran from 5.2b's check into this one, past the 50% hand-off line.
- **Worked:** reading every generated page and card from `out/` (340 of each) instead of a sample found the fault in one pass, and planting faults showed which passing checks could fail.
- **Rule change to propose:** a ticket that generates one picture or page per data row names its sample by the data's extremes (the longest value of each string set on one line), and its acceptance has one row that reads all of them.

## 2026-12-04 — session 5.2d (Opus) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** my first honesty run failed on the test's own guess at the cities' names (`name` where the drawer uses `shortName`); reading the model the page renders from, before writing the expectation, would have saved the run.
- **Worked:** the gate's 112 rows were built by a script from PHASES.md's tables and the finish line's own log, so each "pass" points at a test that ran, and the one row with no test stood out by itself.
- **Rule change to propose:** a phase-review ticket names its parallel reads (quality, security, spec) and asks each to verify against code before reporting, so the hand-off lists findings already checked, not leads.

## 2026-12-04 — Fable's check of 5.2d — status: approved (Renzo, 2026-12-07); folded into "every promise in the plan has a check"
- **Went wrong:** PLAN §13.5 ("no number lacks a source and a period") was never turned into a row of any Phase 5 ticket, so the yields, the badge's values and "On this map" shipped without one and only the phase review saw it; Fable's finish-line wrapper, called by a relative path, skipped every step and still printed DONE.
- **Worked:** seeing each review finding in the browser before ruling it (the arrow key really does change the region), and checking the gate's 112 rows against Fable's own run log, not the build's.
- **Rule change to propose:** at a phase's readiness pass, every line of PLAN's acceptance sections (§13) is mapped to a named acceptance row of a ticket, or marked out of scope with Renzo's name.

## 2026-12-04 — session 5.3, the fidelity pass (Fable) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** the picture review covered 48 states and the two worst faults were in none of them: a region page on a phone before its script runs, and a legend card taller than a sideways window. Both were known lines in old hand-offs, read as small because nobody had looked at them.
- **Worked:** opening each carried item in a browser before ruling it (JavaScript off, a short window, a held key) turned two "left for the fidelity pass" notes into tickets and let sixteen others be left with a reason seen, not guessed.
- **Rule change to propose:** a ticket that builds a page as HTML has one picture of it with JavaScript off at the phone's size, and a picture list names the states it does not show.

## 2026-12-04 — session 5.3a (Opus) — status: dropped (Renzo, 2026-12-07): too narrow to keep as a rule
- **Went wrong:** my first fix for the compare view's small targets (padding that negative margins take back) could not work: a block `<button>` shrinks to its text and the row is taller than it. The probe of the boxes showed it at once; I had reasoned from the CSS instead of measuring first.
- **Worked:** the three reviews ran while the finish line ran, and Fable's message set the fixes' limits (no box changes, the pictures unchanged) before I touched them, so the second run proved both fixes left every panel and compare picture byte-identical.
- **Rule change to propose:** a ticket that adds a pressable element to an existing look names its target (the whole cell, the whole block), so the builder does not find the size question in review.

## 2026-12-04 — session 5.3b (Opus) — status: dropped (Renzo, 2026-12-07): covered by "each check can fail"
- **Went wrong:** Python's text-mode write on Windows turned five LF files into CRLF, and `format:check` failed on files whose content was right. The Edit tool, or `newline="\n"`, would have kept them.
- **Worked:** replacing `lazy()` with a loader driven by the drawer's own state made rulings 3 and 4 one piece of code (load, cancel, retry, key guard), and the guard's hand-over to the drawer's handlers falls out of React's effect order.
- **Rule change to propose:** a ticket row that names a key list for a guard says which of the keys the row's own setup already stops elsewhere (here `ArrowUp`, stopped by ruling 1 and by comparing), so a row does not carry a check that cannot fail.

## 2026-12-04 — session 5.3c (Opus) — status: approved (Renzo, 2026-12-07); folded into "a ticket lists the earlier tests and pictures it touches"
- **Went wrong:** my first scroll wrapper for the legend card put its heading inside the scrolling box, and 4.2f's row 5 (every child of the card but the heading starts below the Close button) failed in the full run. I had run only the new rows before the finish line.
- **Worked:** keying the panel on a count bumped only by a real change of arrangement (the server's arrangement does not count) kept the built panel through hydration with no change to 5.1c's behaviour, and row 3's watcher proved both halves.
- **Rule change to propose:** before the full finish line, run every earlier spec that touches the files changed (here `legend-close.spec.ts` for `Legend.tsx`), so a structural assumption in an earlier test shows in minutes, not after a full run.

## 2026-12-04 — session 5.3c, Fable's check — status: dropped (Renzo, 2026-12-07): too narrow to keep as a rule
- **Went wrong:** ruling 5 said a card that fits is "exactly as it is today", but no row tested what is drawn outside a box (a focus ring, a name that overhangs), so the build's scrolling box cut them and its own rows and review passed.
- **Worked:** taking a picture of every legend card on the site before and on the build (132 cards, and the focus ring of the first and last button) and comparing them found it in one run.
- **Rule change to propose:** a ticket that puts content in a box that clips or scrolls carries a row for the focus ring of a button at each edge of that box.

## 2026-12-05 — the Phase 5 → 6 gate, and 5.3c's CI fix (Fable) — status: approved (Renzo, 2026-12-07); the rule "text rows hold in a wider font"
- **Went wrong:** ruling 7's rows held a box to its text, and every check of them ran in Bahnschrift, the narrow font only this PC has; CI's wider font failed them after the pull request was open and Renzo's phone check was done.
- **Worked:** widening the text with `letter-spacing` gave a row that fails in any font before the fix, and the same measure under five fonts checked the fix before CI did.
- **Rule change to propose:** a ticket that sizes, clips or scrolls a box around text has one row run with the text made wider, and Fable's check of it runs under a second font before the pull request.

## 2026-12-05 — session 6.0, Phase 6's readiness pass (Fable) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** PLAN §13.4 set a largest-paint target and a Lighthouse target on 2026-11-28, and no ticket in five phases measured either. The first measure, taken as the deploy comes into view, misses by about a second, and the cheap fix does not close it.
- **Worked:** measuring the built site before cutting a ticket. A first probe in plain Arial found faults no real phone has (the label font list is condensed on a Mac and a phone), and a one-rule prototype settled the yields' strip in four fonts before the ticket was written.
- **Rule change to propose:** every target in a plan's verification table names the command that measures it, and a target with no command is listed as unmeasured in every hand-off until it has one.

## 2026-12-05 — session 6.0, Lighthouse's own reading (Fable) — status: approved (Renzo, 2026-12-07); the rule "a ruling names its tool"
- **Went wrong:** shared ruling 4 and two of 6.1d's levers were written from a stand-in (a real browser slowed down) before Lighthouse was run. Lighthouse estimates the load from the order of the requests, so one lever bought nothing, the ruling's reasoning was wrong, and 2.5 s on its own line turned out to be out of reach.
- **Worked:** a prototype in a scratch clone before the ruling. It showed that the faster design for a slow visitor scores 86 and the slower one 96, which no reading of the code would have, and it put the trade-off in front of Renzo as two numbers.
- **Rule change to propose:** a ruling that rests on a measured number names the tool and the line it was measured on, and a ruling on a tool's score is not written until that tool has been run.

## 2026-12-05 — session 6.1a (Opus) — status: dropped (Renzo, 2026-12-07): too narrow to keep as a rule
- **Went wrong:** my first `withRegion` read "a region is selected" as `r=` anywhere in the query, so `?layer=hazards` waited for a sheet that never came; two red tests failed on the test, not the site, and I had to re-run red to get a clean record.
- **Worked:** one rule over every text on every page found a fifth text the probe had not (the panel's long figure names, in the narrow font too), and ruling 5's two remedies fixed it without a new decision.
- **Rule change to propose:** a ticket whose test reads the page's address names the parameter it reads (`r`), so a substring test does not stand in for it.

## 2026-12-05 — session 6.1a, CI's failure on pull request 56 (Fable) — status: approved (Renzo, 2026-12-07); the first half folded into "a ruling names its tool", the second folded into "text rows hold in a wider font"
- **Went wrong:** the ticket's prototype read the strip's own box, which keeps its width while the cells inside run past it, so "holds in four fonts" was recorded for a layout that fails in Verdana at 320 px. And the wide run on this PC draws the names in DejaVu Sans Condensed, narrower than a machine without that face. CI found the fault after the pull request was open.
- **Worked:** the failing line gave both numbers (299.2 px against 284 px), so the cause was read from the log; a style over the built site settled the second-row answer in eight fonts before any code changed; an independent read found that the new test's crowded run could pass without crowding.
- **Rule change to propose:** a prototype's measure asserts the same quantities as the acceptance row it stands for, and a stand-in font is named by the face the browser drew (read from the browser), not by the family asked for.

## 2026-12-05 — session 6.1b (Opus) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** my first fix to the URL test timed the stillness from the last pointer move and still failed under load, because Next.js echoes every `replaceState` about 50 ms later; I had reasoned about the race instead of logging it, and a timeline in a throwaway copy of the test settled it in one run. My first picture check also compared the shift in the wrong direction.
- **Worked:** an artificial load (16 busy CPU loops) reproduced the picture fault 3 of 3 where five quiet runs showed nothing, and the planted faults showed each rewritten test still fails for the fault it is there for.
- **Rule change to propose:** before fixing an unsteady test, log a timeline of the events it counts from one failing run, and write that into the hand-off as the race.

## 2026-12-05 — session 6.1c (Opus) — status: approved (Renzo, 2026-12-07); folded into "each check can fail"
- **Went wrong:** Git Bash's `grep -P` refused to run without a UTF-8 locale and printed no count, so the first secrets log read like nothing was found when nothing had been searched. And a Python edit turned `\b` into a backspace in a test's pattern.
- **Worked:** writing each row's test red before its code, and planting a policy without `'unsafe-inline'`, showed the rows fail for the fault they are there for. A self-test of the search patterns on made-up samples made "0 lines" mean something.
- **Rule change to propose:** a search whose pass is "no lines found" ships with a self-test that each pattern matches one sample, run in the same shell.

## 2026-12-05 — session 6.1d (Opus) — status: dropped (Renzo, 2026-12-07): covered by "a ticket lists the earlier tests and pictures it touches"
- **Went wrong:** `npm run shots` was first run in the finish line, after the code was committed, so six changed pictures surfaced at the end, and an hour went on a cause that could not be found (identical DOM, CSS, boxes and canvases; different anti-aliasing).
- **Worked:** building `main` in a separate worktree on the same PC split "the change did it" from "the machine did it" in minutes, and each ruled row was seen red on main's build before its code.
- **Rule change to propose:** run `npm run shots` once as soon as a ticket touches the load or the page's order of rendering, not only in the finish line.

## 2026-12-05 — session 6.1d, Fable's check (Fable) — status: dropped (Renzo, 2026-12-07): a code change, and the processor sample was refused twice
- **Went wrong:** the picture test had been recording what the browser kept from earlier in a load, so a ticket that changed the load's order on purpose looked like it changed six pictures. And `npm run lighthouse` failed on a page the ticket does not touch, because three stuck language servers each held a processor core.
- **Worked:** running the same test on `main`'s build and on the new one, after one change to the test, showed the two give the same pictures; reading `main`'s build with Lighthouse at the same moment showed the low figure was the PC's.
- **Rule change to propose:** `npm run lighthouse` samples the PC's processors before its first run and says so, and stops, if a process is holding a core.

## 2026-12-06 — session 6.2, the audit (Fable) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** every test since Phase 4 ran in Chromium, so Safari downloading seven files twice (6.1d's preloads) and a canvas over Safari's limit on a large iPad (the map's since Phase 4) went unseen until this audit; and "national median" passed every review because each checked the number and none checked the name against the publisher's own figure of that name.
- **Worked:** using the built site as a stranger before reading any code; readers split by dimension, with each claim checked against the code or the data before it was carried (one reader's "21 sources" was 20); a prototype counted in three engines before the ticket was written, which found that React puts a removed preload link back.
- **Rule change to propose:** before a gate that ships to the public, run the e2e suite once in WebKit and once in Firefox and read the failures; and a ticket that names a figure to a visitor checks the name, not only the number, against the publisher's figure of that name.

## 2026-12-06 — session 6.3a-1, what a visitor is told (Opus) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** ruling 10 edits `.claude/skills/triage/SKILL.md`, and a hook stops a build session from editing `.claude/`, so the ticket could not be finished from the session it was routed to. Separately, `next build` type-checks the test files, so this branch's red build stopped before writing `out/`.
- **Worked:** writing the rows against the site files first, with the singular and three-region cases built from modified copies of the real data; running the e2e red against `main`'s build; opening every changed picture before listing it.
- **Rule change to propose:** a ticket that edits anything under `.claude/` names the session that applies that edit (the planning session or Renzo), and the build session leaves that row to it.

## 2026-12-06 — session 6.3a-2, Safari's double requests, a large tablet's canvas and a failed load's keys (Opus) — status: approved (Renzo, 2026-12-07); the second half only: edits that hold backslashes go through Write or Edit
- **Went wrong:** two language servers held a processor core each for the whole session, so the Lighthouse run could not count; and an inline script that wrote test edits lost its backslashes to the shell, which cost three rounds of repair.
- **Worked:** a row that is a guard on `main` (row 3: the preloads already ask early) was made red by building the middle step, the preload removed and no script yet, so each row was seen to fail for the reason it names.
- **Rule change to propose:** a build session stops the language servers it started (or asks Renzo to) before `npm run lighthouse`, instead of finding them at the end; and file edits that hold backslashes go through the Write or Edit tools, never an inline script.

## 2026-12-06 — session 6.3a-4, the yields strip, lined up (Opus) — status: approved (Renzo, 2026-12-07); folded into "a ticket lists the earlier tests and pictures it touches"
- **Went wrong:** an inline Python edit on Windows wrote the component back with CRLF line ends; caught by a `git show | grep -c $'\r'` check before `format:check`, not by a tool.
- **Worked:** Fable's measured mechanism in the ticket made the build one class and one test; the test's failure message printed the six starts, so red showed the 6 px for the reason the row names.
- **Rule change to propose:** a ticket that hands over a measured mechanism also names the pictures `npm run shots` is expected to change, so row 2 is checked against a list, not judged picture by picture.

## 2026-12-06 — session 6.3a-3, the Other Territories' disasters (Opus) — status: approved (Renzo, 2026-12-07); folded into "a ticket lists the earlier tests and pictures it touches"
- **Went wrong:** ruling 6 asked a test that runs without raw data to compare with a function of the raw data, and row 8's picture list missed the Data & Sources drawer that ruling 3's own line changes; both left as questions for Fable.
- **Worked:** a scratch worktree of `main`, built once at the start, gave row 7 its red runs and the share-image diff without leaving the branch; and a script compare of the three site files against `main` checked rows 3 to 5 field by field.
- **Rule change to propose:** a ticket that changes a figure also lists every earlier picture and every committed-file test that shows it, found by grepping the shots and the tests for the figure's words before the ticket is cut.

## 2026-12-06 — session 6.3 part c, the deployed site, checked (Opus) — status: dropped (Renzo, 2026-12-07): goes with the processor sample, which is dropped
- **Went wrong:** the processor sample before `npm run lighthouse` was refused by the permission classifier again, so row 7's numbers carry a caveat no ticket can remove from inside a build session.
- **Worked:** fetching the host's files with `curl` and comparing them with `cmp` against a local build of the same commit turned rows 4 and 5 into byte checks, and extended for free to all ten data files.
- **Rule change to propose:** a ticket that needs a processor sample names Renzo to take it (or drops it), instead of asking a build session, which was refused in 6.3a-3 and here.

## 2026-12-06 — session 6.3a-6, the intro line and Whole map (Opus build, Fable check) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** Fable had told Renzo the yields strip does not say which scores mean pressure when the panel already says it, found only when the ticket was being cut; and Fable's check first failed 15 times in WebKit for the check's own reasons (WebKit does not Tab to links; the control follows the address by a frame).
- **Worked:** recording 114 boxes from the host, which serves `main`, before the build handed off turned "nothing else moves" into a half-pixel comparison in three engines.
- **Rule change to propose:** before answering Renzo about what the site says or lacks, Fable greps `src` for the words; a recalled reading of the page is not a source.

## 2026-12-06 — session 6.4, launch kit (Opus) — status: approved (Renzo, 2026-12-07); folded into "every count states its rule"
- **Went wrong:** post 6 came out at 323 against 280 on the first count, and a plain word scan flagged "first", "only" and "most" used in their ordinary sense, so three sentences were reworded after drafting.
- **Worked:** reading each figure from the built page's text (and the badge note's figure lines in the page's payload) before writing its sentence, then checking every trace quote against `out/` with one script.
- **Rule change to propose:** a ticket with a character limit and a banned-word list ships its counting and scanning script with the ticket, so builder and checker run the same one.

## 2026-12-07 — Fable's check of session 6.4, the launch kit — status: approved (Renzo, 2026-12-07); the rule "every count states its rule"
- **Went wrong:** nine of my script's checks failed on a build that had one real fault. Eight were my parser: the ticket fixed the trace table's columns but not a cell's form, so a cell named two pages or quoted a source note kept in the page's data. The real one was a count: ruling 10 said "characters" without saying a link counts in full, and the build used X's 23.
- **Worked:** trying the limits on sample posts before the build. All eight fit in 280, so the ticket was known to be one a builder could meet.
- **Rule change to propose:** a ticket that fixes a table for a checker to read fixes each cell's form too (one page and one quote to a row), and gives every count its rule in the same sentence.

## 2026-12-07 — loose ends before the launch post (Fable) — status: approved (Renzo, 2026-12-07)
- **Went wrong:** the check of the cyclone tracks' terms, deferred at session 1.2, was made nine days later with the layer already live, and it found a "Terms of Use" paragraph the ruling never recorded. The Grid table sits in the block `ozciv audit` rebuilds, so the row filled by hand lasts only until the next run. Deleting 60 merged local branches was refused by the permission classifier until Renzo asked for it in his own words. The list also asked for a pull request that was already merged (73).
- **Worked (and the log of what was done):** the repository's description set to Renzo's words; Dependabot alerts and security updates turned on and read back; `numpy`, `shapely` and `pyproj` declared with no locked version changed and 604 pipeline tests passing; the Grid row written by a script that first checks each value against `grid.v1.json` and the 28 km `metrics.json`; five official pages read for the IBTrACS field note in `DATA_AUDIT.md`. Then, on Renzo's decisions: ADR 0011 accepted with its exception, 54 retro entries approved and 16 dropped, the approved rules gathered in `docs/retro-rules-draft.md`, and ticket L1 cut for the Grid row.
- **Rule change to propose:** a licence check that a ruling defers is made before the layer it covers goes public, and the hand-off carries it with a date until it is.

## 2026-12-07 — the retro rules' second pass, and a context window read wrong (Fable) — status: proposed
- **Went wrong:** the planning session paced itself on the token countdown the model sees, which ran down from 1M. Its real window was 400K. It reported "about 36% used" at 360K, was compacted at 92% of the real window, and learned of it only when Renzo sent a screenshot of the app's Context panel. Asked whether a 40% limit was set, it confirmed the 50% flag from the status line script and never asked what the percentage was a share of.
- **Worked:** Renzo's rule changes went into `docs/retro-rules-draft.md` with four amendments he accepted (26 rules, every rule with the file it would go to); `get_usage` gave the window, the share used and where compaction starts in one call.
- **Rule change to propose:** rule 25 of the draft says where to read the figure: "from the session's own gauge". At the start of a session the planning session calls `get_usage` once and writes the window's size into its first report.

## 2026-12-09 — ticket L2 through to merge, and the rulings on the audit's open items (Fable) — status: proposed
- **Went wrong:** `/handoff` was refused at 54% of the session's window, because a hook on it measured against the 1M countdown and read 22%; the rule that says "the gauge is the figure" and the hook that enforces the line disagree. Each documents-only pull request also left `HANDOFF.md` stale the moment it merged ("not pushed", "merge is Renzo's"), so the next pull request began by correcting the last.
- **Worked:** a fresh planning session checked the build cold and attacked it (16 scratch tests, six broken copies of the fixture) while this one stayed small; Renzo's word was passed to it quoted, with the question it answered; one read of a commit's `status` and `check-runs` gave CI and the deploy without polling.
- **Rule change to propose:** the `/handoff` hook reads the same gauge as the rule (`get_usage`, the session's window). And a hand-off written before a push words its own branch as "this branch's pull request", not "not pushed", so a merge does not make it false.

## 2026-12-09 — tickets L3 and L4 cut, and the gauge read late (Fable) — status: proposed
- **Went wrong:** the planning session read its context gauge for the first time after the first ticket was written, and it stood at 82% of the 400K window: the reading for two tickets (the hand-off, the audit, two tickets as the standard, four modules, the pipeline's `run` and `build`) had filled it. The second ticket was written past the line and has had no read as the builder. And ticket L2's finish line named `npm run format:check` "for this file and `HANDOFF.md`", which `.prettierignore` leaves out: a check that could not fail, unnoticed through build and check.
- **Worked:** both tickets' figures came from scripts that read the committed JSON and none of the code under test; a real audit run with its output sent to a temporary folder showed, without touching the repository, that the run removes the hand-written Grid row and changes nothing else, which settled the order L1 then L4.
- **Rule change to propose:** rule 25 gains a second reading point: the gauge is read after a session's reading and before its first write, not only at task boundaries. And a finish line names a formatter or a linter only for files that tool reads; the planning session checks with the tool's own "is this file ignored" answer when it cuts the ticket.

## 2026-12-09 — L4's open ruling settled, the ticket not rewritten (Fable) — status: proposed
- **Went wrong:** the session opened at 32% of the 400K window before it read anything of the task, and the reading the brief asked for (`fetch.py`, `audit.run`, `export.load`, the ticket, two notes) took it to 51%. It ruled the question and stopped at the line, so the ticket's fold-in needs one more session.
- **Worked:** the gauge was read before the first edit and again before the writing; the gap was shown by a run on a copy of the raw files with one row changed, and rows 7 and 8 were measured, all in a temporary folder with the tree clean after each.
- **Rule change to propose:** a planning brief on this repository asks for one of two things, the reading and a ruling, or the writing of a ticket from a ruling already made; a brief that asks for both names the files it may read whole. And a session's opening load (32% here) is looked at: the tools and skills a planning session never uses could be left out of it.

## 2026-12-10 — ruling 8 folded into ticket L4 (Fable) — status: proposed

- **Went wrong:** the session was summarised at 56% and read 33% afterwards, so it went on; the code it had to open again and one long agent report took it to 62% before the commit. And ruling 8 was written without reading ticket L1, which gives the audit one more file.
- **Worked:** a separate reader (one Opus agent, read only, about 200,000 tokens) read the rewritten ticket against the code, found the L1 file and twelve places to guess, then read the changes again.
- **Rule change proposed:** a ticket that depends on an earlier unbuilt ticket is read against that ticket's rulings before it is called ready; and a gauge reading taken just after a summary is not a reason to start a new piece of work.

## 2026-12-10 — ticket L1 built (Opus) — status: proposed

- **Went wrong:** the ticket said how the line under the table gets its width (ruling 1) but not how `render`, which never sees the grid, learns it; a second argument was added, and the row on a failed metrics check was left out, both choices noted for Fable.
- **Worked:** the ticket's literal row and the two-runs-unchanged check made acceptance mechanical; the audit run left `docs/DATA_AUDIT.md` byte for byte the same.
- **Rule change to propose:** a ticket that adds an argument to a function names every argument it adds, and says what is written when its own check fails.

## 2026-12-10 — ticket L4 built (Opus) — status: proposed

- **Went wrong:** the long-run script kept only the last lines of each command, which cut off the line where row 8(b)'s audit names the spot value; one more 8-minute audit run outside the repository was needed to see it.
- **Worked:** ruling 7's fourteen literal hashes and row 6's planted faults made acceptance mechanical; the real audit wrote exactly ruling 7's mark first time, and each planted fault reddened exactly one test.
- **Rule change to propose:** a ticket row that says a command "names" something gives the literal line to grep for, so the builder's log captures it rather than a tail.

## 2026-12-10 — tickets L1 and L4 through to merge (Fable) — status: proposed

- **Went wrong:** the pull request template's first box ("The checks in CONTRIBUTING.md pass locally") could not be ticked for L4: the ticket leaves the Site checks out, since no file the Site job reads changed, and the box asks for every check. It was left unticked with a note. And the session was summarised at 51% of its window, read 36% afterwards and did this documents pass itself, against the rule it had proposed the same day.
- **Worked (and the log of what was done):** L1 and L4 each checked before their push (the diff against the rulings, the pipeline's tests, `ozciv audit` run again on the real files); both pushed on Renzo's word and merged by him (pull requests 85 and 86); CI on `main` and the live site read once after each merge. Ruling 7's fourteen literal hashes made L4's build and its check mechanical: the checker's own run of the real commands took 16 minutes and no reading. Then this branch: both merges recorded in `docs/PHASES.md`, D1 and F3 closed in `docs/AUDIT.md`, the hand-off rewritten.
- **Rule change to propose:** a ticket whose finish line leaves out a check that CONTRIBUTING.md names says so in the words the pull request body will use.

## 2026-12-10 — ticket L3 built (Opus) — status: proposed

- **Went wrong:** the first planted-fault runs piped through `head -8`, which cut row 1's result from two of them; each had to be run again alone to see row 1 go red.
- **Worked:** ruling 4's literal figures and row 1's sha256 made acceptance mechanical; every figure came out of `main`'s code unchanged, and each planted fault reddened the row meant to catch it.
- **Rule change to propose:** a planted-fault check is run with `-t` on the row it is meant to redden, not read off a truncated full-suite log.

## 2026-12-10 — ticket L3 checked and recorded as merged (Fable) — status: proposed

- **Went wrong:** the check session opened at 37% of its window before any work, so the check and this documents pass ended at 47%, with no room for a look at the running site.
- **Worked:** a scratch test that put `main`'s three files beside the branch's showed "no visible change" on the whole name index, not only the twelve figures the ticket rules; and a planted fault at each caller, not in the shared function, found what row 3 cannot see.
- **Rule change to propose:** a row's "it must fail on" is tried with the smallest fault of its kind (one hex, not every list) before the ticket is called ready.

## 2026-12-12 — Renzo's ruling on L3's test gaps, and ticket L5 cut (Fable) — status: proposed

- **Went wrong:** the session read 47% of its 400K window after its reading and before its first write (21 points of that were tools, skills, memory and the system prompt, there before any work), so the ticket, the hand-off and this entry were written past the 50% line (55% at the hand-off), and no separate reader read the ticket as the builder. And the brief's fix for gap 1, "compare full hex lists", could not be built as worded: the names give a city's `x` and `top` and no list, which showed only when the code was open.
- **Worked:** a prototype of the four tests, written into the real test files and taken out again, let each row's "it must fail on" be tried with one hex or one cell before the ticket was called ready, and turned up two things a builder would have hit cold: `npm run lint` and `npm run format:check` both fail in the main checkout for causes outside the repository (another session's worktree, an untracked file in the root).
- **Rule change to propose:** a fix proposed for a test gap names what the code under test returns, read from the code, before the proposal goes to Renzo. And a ticket's finish line is run once, whole, in the checkout the builder will use, when the ticket is cut.

## 2026-12-12 — ticket L5 built (Opus) — status: proposed

- **Went wrong:** nothing failed; but the build was close to a copy of the ticket's own prototype, so it adds no independent read of the rulings, which the readiness note had named as missing.
- **Worked:** one planted line reading the hex id from an environment variable served all five of row 2's drops (11169, 188, 120, 153, 154) in one loop, and every fault went red exactly as the ticket's table says.
- **Rule change to propose:** when a ticket ships with a prototype, the Fable check compares the build with the rulings, not with the prototype.

## 2026-12-12 — ticket L5 checked (Fable) — status: proposed

- **Went wrong:** the check read 49% of its 400K window at the documents pass (18 points of that were tools, skills, memory and the system prompt), so the record was written at the hand-off line; and one fault of the story's own kind (a `kind` test that drops sea wonders alone) passes all 59 tests, which the ticket's readiness note could not see because every fault it tried was the one rejected filter.
- **Worked:** faults the ticket did not name, planted one at a time by a script that restores the file and prints the tree's state after each, found the sea-wonder gap in a few minutes; and row 1's fault, never planted before, went red in three forms.
- **Rule change to propose:** when a story says "a test of X put back gives a red test", the ticket's fixture is tried against each value of X the code names, not only the one filter that was rejected.

## 2026-12-12 — Renzo's ruling on the seven proposals, and tickets L6 and L7 cut (Fable) — status: proposed

- **Went wrong:** the session read 64% of its 400K window before the hand-off (17 points of that were tools, skills, memory and the system prompt), so the hand-off and this entry were written past the 50% line, and neither ticket had a read as the builder. And proposal 6's fix as worded, `.claude/` in ESLint's ignore list, would have stopped the lint of a committed hook (`.claude/hooks/triage-reminder.mjs`), which showed only when `git ls-files .claude` was run.
- **Worked:** each ticket's prototype was written into the tree, run against planted faults by a script that restores the file after each (thirteen for L6, seven for L7), saved as a patch that passes `git apply --check`, and taken out again; the finish lines were run whole in the checkout the builder will use, so the counts in the tickets are measured.
- **Rule change to propose:** a proposal to ignore a path names what is committed under that path (`git ls-files <path>`) before it goes to Renzo. And two tickets are cut in two planning sessions, or the second is cut only if the gauge reads under 40% when the first is done.

## 2026-12-12 — ticket L6 built (Opus) — status: proposed

- **Went wrong:** the last hand-off still said its own branch was unpushed after pull request 95 had merged it, so the build started from a stale "State now"; nothing broke, but the session had to reconcile `main`'s log against the hand-off before trusting it.
- **Worked:** the ticket gave every file, name, grid cell and expected literal, so the build was written from the rulings alone and every value came out on the first run; one script planted all thirteen faults, ran the finish line's first command whole, restored the file and printed the tree, so the red rows were read off one output.
- **Rule change to propose:** a ticket that lists planted faults ships its fault script beside the prototype patch in the notes folder, so the builder and the checker run the same faults rather than retyping them.

## 2026-12-12 — ticket L6 checked (Fable) — status: proposed

- **Went wrong:** nothing in the build. The check's e2e run and the wait for it were the long part, for a change that touches nothing the e2e suite reads; and the builder's retro proposal (ship the fault script beside the patch) would have the checker run the builder's faults, where this check found its value in writing them again in another shape.
- **Worked:** the ticket's table of what each fault gives (ruling 7) let the check read "red for the right reason" off the received values, not only off the names of the failing tests; a second script, with the callers' faults placed on the list and not in the loop, gave the same rows red.
- **Rule change to propose:** a ticket whose rows are planted faults carries a table of the value each fault gives, as L6's ruling 7 does, and the check compares received values with it. The checker writes its own fault script and reads the builder's only afterwards.

## 2026-12-12 — ticket L7 built (Opus) — status: proposed

- **Went wrong:** the fault script restored `audit.py` with Python's `write_text`, which on Windows writes CRLF; git's warning caught it and the file was put back to LF before any test counted, but a restore that changes line endings could have shipped as a whole-file diff.
- **Worked:** ruling 7's table gave each case's change and expected `{fixed}`, so the fifteen cases were written once and matched on the first run; one script planted the six faults of rows 1 to 4 and printed the red test names, which read straight against the acceptance table.
- **Rule change to propose:** a fault script restores the file byte for byte (`read_bytes` / `write_bytes`), and checks `git diff --stat` after the last restore.

## 2026-12-12 — ticket L7 checked (Fable) — status: proposed

- **Went wrong:** nothing in the build. The ticket ruled "no other exception is caught" and gave no row for it, so widening either `except` passes every test; and its new `OSError` arm quietly took the teeth out of an L1 test that had asserted only the path. The builder's carriage-return check (`grep -c $'\r'`) prints the line count in Git Bash here and proves nothing.
- **Worked:** faults the ticket does not name, planted against the earlier tests as well as the new ones, found the weakened L1 test; `grid_audit` run on made-up files in a temporary folder found the two inputs that still give a traceback without a real audit run.
- **Rule change to propose:** a ticket that adds a `try` gives one row for what must still be raised, and names the earlier tests whose planted faults the new handler could now hide; the planning session plants those faults again with the prototype in place.

## 2026-12-12 — ticket L8 cut: L7's four gaps (Fable) — status: proposed

- **Went wrong:** the session's fixed load (tools, skills, memory, prompts) and the reading of L6 and L7 as models left little room: the gauge read 47% when the prototype was done, so the ticket and the hand-off were written across the 50% line, and there was no read as the builder. One planted fault stayed green (`is_file` replaced by `exists`) and is a question for Renzo, not a row.
- **Worked:** probing `grid_audit` on made-up files before ruling showed where each exception is raised (the parse, never the row, for deep nesting), so each `except` got one name and not both; the fault script was saved beside the patch, with the faults named as the ticket's table names them.
- **Rule change to propose:** a planning session that cuts one small ticket reads the one earlier ticket it amends, not two as models, and reads the gauge before the prototype, not after.

## 2026-12-12 — ticket L8 built (Opus) — status: proposed

- **Went wrong:** the first fault script's regex for failed test ids stopped at the first space, and four of the ticket's ids have spaces ("lists, never closed"); caught before any fault ran, but a parser that drops ids would have read as "no unexpected reds".
- **Worked:** the rulings gave every name, case and assertion, so the tests were written once and red on exactly row 8's four cases; one script planted the twelve faults of rows 1 to 7 and compared each run's red set with the table's, then wrote `audit.py` back byte for byte.
- **Rule change to propose:** a fault script compares the set of red test ids with the expected set (not a count), so a dropped or extra red shows as a miss.

## 2026-12-12 — ticket L8 checked (Fable) — status: proposed

- **Went wrong:** nothing in the build. The ticket's rule "an exception the probes did not raise is not caught" rested on probes that tried one list for `capital_city` (names); a list of numbers raises `IndexError` in the row, which ruling 8 then pins as one that must come through. The check's gauge read 48% with the documents still to write: the diff, both hand-offs and the fixed load took most of it.
- **Worked:** a probe that walks each field through each JSON kind (true, null, list, object, empty string) and each depth, printing only row, failure or traceback, found the one traceback in a table of fifty lines; reading red test ids from pytest's JUnit file, not from its printed lines, made ids with spaces a non-issue.
- **Rule change to propose:** a ticket that rules "not caught" for an exception names the probe that looked for it; where a field is indexed or iterated, the probe tries a list of numbers as well as a list of names.

## 2026-12-12 — session 7.0, data-centre layer planning (Fable) — status: proposed

- **Went wrong:** the gauge read 51% before the first question to Renzo. The brief named six documents to read whole (PLAN is 694 lines, GLOSSARY 443), the app's fixed load was already about 67K of 400K, and the gauge was first read after all of it. The grill and stage 2 go to a fresh session.
- **Worked:** checking the research note's repo claims against the schema, `passmark.py` and the shipped points file found what it left out (a new curated list is unbound by the pass mark; Sydney's districts are one hex and show three markers then "+n"); the findings went to a note outside the repo, so the next session reads one page, not six documents.
- **Rule change to propose:** a planning brief names the sections to read, not the files, and the session reads the gauge after its first batch of reads, before the second.
- **Evidence:** `HANDOFF.md` of this date ("State now"); `get_usage` printed 203,308 of 400,000.
- **Post seed:** Tried to plan a new map layer in one sitting. Broke: reading the whole spec ate half the window before the first question. Fixed by parking the findings in one page. Would name sections, not files, in the brief.

## 2026-12-27 — ticket L9 built (Opus) — status: proposed

- **Went wrong:** the first review brief went out before the documents were written, so the reviewers saw the code only; the audit, hand-off and retro text had no second reader.
- **Worked:** one sha256 over the markup of all 9,860 rows and 340 compare bodies, taken before the first edit, proved "no visible change" in four seconds a run; the fault script restored each file byte for byte and compared the set of red tests with the expected set.
- **Rule change to propose:** a ticket that says "visitors see no change" gives the before-and-after render hash as its check, taken before the first edit.

## 2026-12-27 — Fable review of the game design (session 8.0) — status: proposed

- **Went wrong:** the design's board figures were measured from a stand-in hex for each capital, so two of them moved (717 to 722 hexes, Melbourne's suppliers from 2 hexes to 3) once the centre hexes were chosen; and the grill settled "par is a score at turn 20" without asking what then rewards an early move.
- **Worked:** measuring the start before arguing about the rules: 117 of 157 places are fully served before any move, which showed that income is nearly fixed and that turn order hardly matters under a last-turn score.
- **Rule change to propose:** a game or scoring design names, for each rule, what the player loses by doing the same thing one turn later; a rule with no answer goes back to the grill.

## 2026-12-27 — second review of the game design (session 8.0, Opus) — status: proposed

- **Went wrong:** the grill settled "income from served places" before anyone measured who is served at the start, so income was nearly fixed (398 of 587 Gold levels paid before the first move) through two write-ups.
- **Worked:** a small script that runs the sharing rule on the real board. In under a second it found three of the eight gaps: Science as the only shortage, routes that lower the score, and planners too slow to run.
- **Rule change to propose:** a design that names a search or a planner gives its number of candidates and the time for one evaluation before it is confirmed.

## 2026-12-30 — playing the game in chat (session 8.0, Opus) — status: proposed

- **Went wrong:** the text version went to Renzo tested by scripts only, and he stopped on turn 1; then I recommended two routes that a disruption I had just listed cut off the next turn.
- **Worked:** showing each turn as a few priced choices. He made two choices in two turns, after none on his own.
- **Rule change to propose:** advice in a game or a plan is priced through every event already announced, not only on today's figures.

## 2026-12-31 — turns 3 to 6 of the chat game (session 8.0, Opus) — status: proposed

- **Went wrong:** the resume prompt had a blank to fill in and came back blank, so turn 3 needed an extra question; and on turns 4 to 6 the choice taken was the first button each time, so the order I listed them in may have steered the game.
- **Worked:** pricing each choice on this turn, the next and three turns on; every result matched its price. It showed purchases that gain nothing today and pay next turn.
- **Rule change to propose:** a resume prompt never has a blank; it tells the next session to ask.

## 2027-01-01 — turns 7 to 9 of the chat game (session 8.0, Opus) — status: proposed

- **Went wrong:** the route search stopped at 10 money, so it missed the 14-money way round Rockhampton that was worth 5.8 points; a second search without the limit found it.
- **Worked:** numbered choices, cheapest first, with no buttons. His three picks were no longer the first one listed, and a script compared the log with the choice before each turn was ended.
- **Rule change to propose:** a search with a cost limit prints the limit beside its results.

## 2027-01-01 — turns 10 to 13 of the chat game (session 8.0, Opus) — status: proposed

- **Went wrong:** the choice lists stop at the money in hand, so the Tasmania link (38, about +5 points) appeared on turn 13 with no warning a turn earlier that it was worth saving for.
- **Worked:** the save's line count was checked before each purchase and the log after it, before `end`; all four turns matched the choice and every share came out as priced.
- **Rule change to propose:** a list limited by what can be paid for also names the next thing just out of reach, with its price.

## 2027-01-01 — turns 14 to 16 of the chat game (session 8.0, Opus) — status: proposed

- **Went wrong:** the turn 15 list priced the five Adelaide routes to turn 18 before turn 18's disruptions were known; on turn 16 Caloundra cut that figure, and the plan needed a detour it had not named.
- **Worked:** pricing plans over several turns with the real money rule. It showed that the later Adelaide routes could wait two turns at no loss.
- **Rule change to propose:** a plan over several turns is shown with its money left each turn and the first turn each purchase has any effect.

## 2027-01-01 — turns 17 to 20 of the chat game, to the end (session 8.0, Opus) — status: proposed

- **Went wrong:** a stray `node play.cjs 22 --help` ran without `OZCIV_GAMES`, so it pointed at Renzo's own save in `games/`. Nothing was written. A new plan search also overstated one plan (75.11, really 74.97) because it counted a later purchase from the first turn.
- **Worked:** every plan from the new search was priced again with the older script before it was shown, which caught that. Each turn was bought, checked in the log, then ended.
- **Rule change to propose:** a tool that can write to more than one save takes the save's folder as a required argument, with no default.

## 2027-01-01 — the two questions and the par decision (session 8.0, Opus) — status: proposed

- **Went wrong:** a check that played 100 games one after another hit its time limit and gave nothing; split by seed across eight processes it took 30 seconds.
- **Worked:** the answers were typed into a copy of the save first, and the spec edits were made by a script on a copy, shown to Renzo, then applied and compared with the copy shown.
- **Rule change to propose:** a check over many seeds is split by seed from the start, and each part writes its own results.

## 2027-01-01 — the game's look (session 8.0, Opus) — status: proposed

- **Went wrong:** shading every place by how well it is served was recommended without counting first; the sketch showed a map almost all green, and a count then gave 12 of 157 places short on turn 1 and about 5 later.
- **Worked:** one question at a time, each with a figure measured from the simulation; one still sketch on real numbers; the spec edits as a script that shows them first and applies the same text after the yes.
- **Rule change to propose:** before recommending what a screen colours or sorts by, count how the real values spread.

## 2027-01-01 — three rules settled and the build cut into tickets (session 8.0, Fable) — status: proposed

- **Went wrong:** the hand-off named the wrong tie as the open rule (a step against a route, which never happens); the one that moves par, two routes tied, was found only by counting. The first ticket list also put seeds 23 and 50, which Renzo is to play unseen, into a committed results file.
- **Worked:** each rule question came with a count from a copy of par's planner that was first shown to match the simulation on all 100 seeds, so "keep the simulation's reading" was a measured answer.
- **Rule change to propose:** a hand-off that lists an open rule says how often the case happens, or says that nobody has counted.

## 2027-01-01 — ticket G1, the engine and par (Opus) — status: proposed

- **Went wrong:** the first test that the page stays free would have passed on a page that froze, and the hand-made test for R4's place code passed with the rule deleted. Two reviewers found them by breaking the rules on a copy.
- **Worked:** the simulation's results file was made before any engine code, so the port was proved on 30 seeds at its first run.
- **Rule change to propose:** before a ticket's review, break each rule that the ticket's finish line names and see its own test fail.

## 2027-01-02 — ticket G2, the review (Opus) — status: proposed

- **Went wrong:** the built ticket's tests read what the page said it drew, so four faults in pointing, picking and naming on the map went unseen. Two cases of a "refuses a bad file" test were refused for another reason than the one they name.
- **Worked:** a reviewer drove the real map controller with stand-in canvases, and comparing canvases by pixel settled "the map did not change" in two minutes.
- **Rule change to propose:** a ticket that adds something to point at gets a test that clicks a known point and checks what was hit, and one that checks the view afterwards.

## 2027-01-02 — money in whole twentieths (Opus) — status: proposed

- **Went wrong:** a test written to prove that money no longer drifts passed on the old money too, because 19 decimal sums of 0.35 happen to land on the right total. It failed first time for its other assertion, so it looked proved. A reviewer undid the change in parts and found it.
- **Worked:** running the old simulation again first, and a new counting script on the old money first, so that every later difference could only be the money.
- **Rule change to propose:** see each assertion of a new test fail, not only the test.

## 2027-01-02 — ticket G3, part 1 (Opus) — status: proposed

- **Went wrong:** reading the spec, the engine, the page and its tests whole took the context to 52% before the first line of code, so the ticket needs a second session.
- **Worked:** breaking the new code in 13 places, one at a time. Two breaks went unseen by any test, and both tests are stronger now.
- **Rule change to propose:** a handoff names the files and parts of files the next ticket needs, and a session reads those only.

## 2027-01-02 — ticket G3, part 2 (Opus) — status: proposed

- **Went wrong:** the session opened at 40% after reading only what the hand-off named, so the page and its tests took it to 57% and the review went to another session.
- **Worked:** entering whole games through the page's own controls. The keyboard test found a route bought by the same Enter that priced it, which no unit test could see.
- **Rule change to propose:** a ticket with a page and a review is two sessions, planned as two: build and check, then review and fix.

## 2027-01-02 — ticket G3, the review (Opus) — status: proposed

- **Went wrong:** no test did anything after the end of a game, so a press that took the page down passed every check. The whole-game tests use games that end with too little money to show it.
- **Worked:** scanning all 81 routes in a browser before believing a finding. A double click looked harmless on the first seven pairs tried and lost the route on 23.
- **Rule change to propose:** a ticket that adds a button also tests it in the state where the button should do nothing.
