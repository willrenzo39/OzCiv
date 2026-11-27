# OzCiv — Build Phases

Companion to [PLAN.md](PLAN.md). PLAN says *what* is being built and why; this file says *who builds it, in which session, with which skill, and how we know a step is finished*.

Written 2026-11-28 by the Fable planning session. Section references like "PLAN §5" point into PLAN.md.

---

## 1. How the work is routed

Routing follows the `fable-orchestration` skill: **architect + delegate**. Fable makes a judgment call once, writes it down, and never touches it again. Opus does the token-heavy work from that written artifact. The seam between the two is always a file.

| Tier | Used for | Share of work |
|---|---|---|
| **Fable** | Calls where taste or a hard tradeoff decides the outcome: the hex-grid sign-off, scoring calibration, visual direction, the end-to-end audit | 4 short sessions, about 10–15% of tokens |
| **Opus** | Everything with a clear spec: pipeline, ingestion and joins, scaffolding, components, tests, performance, deployment | 13 sessions |
| *Sonnet-eligible* (marked **S**) | Routine tail inside an Opus session: curated CSV rows, commits, doc filing, README | Opus stays the accountable owner |

Two notes on the tiers:

- You asked for a Fable-or-Opus owner on every task, so every task has one. The skill itself describes three tiers; tasks marked **S** are the ones it would hand to Sonnet. Run them as Sonnet subagents from the Opus session when you want the saving, or leave them with Opus.
- The skill text names "Opus 4.8" and "Fable 5" because it was verified in July 2026. Read "Opus" here as the current Opus tier and "Fable" as the current Fable tier. Its two "re-check at use time" items still apply: the reroute behaviour below is undocumented and may have changed.

### Session rules (apply to every session)

1. **One model, one effort level per session, chosen at the top.** Both are part of the prompt-cache key; switching mid-session re-reads everything uncached. A different tier means a different session.
2. **Scope fits in half a context window.** Each session below is sized for that. If context passes ~50% early, stop at the next task boundary and hand off; do not push on.
3. **Every session ends the same way:** `checkpoint` → overwrite `HANDOFF.md` (template in §9) → three lines in `docs/retro.md` → `/clear`.
4. **Fable sessions** start with the skill's pre-run checklist and end with a tier-tagged list: each open item marked *Opus-ready*, *still-needs-Fable*, or *Renzo-only*. Fable applies verification discipline inline and does **not** invoke the `verification-discipline` skill (your global config notes it has rerouted Fable to Opus). No prompt to Fable asks it to explain or show its reasoning step by step, for the same reason.
5. **Opus build sessions** work test-first (`tdd`); `renzo-code-quality` and `renzo-testing` fire on their own. Before any "ready" claim: `verification-discipline`, then `review` plus a `renzo-security` pass.
6. **Look up the library before coding against it.** Context7 for Next.js, GeoPandas, Shapely and OR-Tools at the start of any session that uses them.
7. **Subagent fan-out is by dimension, at most 5, cost stated first** (your compute-budget rule). Parsers split by source family, not by table.
8. **One-way doors wait for Renzo:** adding a dependency outside PLAN §4.4, creating the GitHub repo, any deploy, any public post, and changing a frozen artifact (`grid.v1`, `badges.config.json`).
9. **Git (approved 2026-11-28, session 1.0):** one branch per session named `p<phase>/<session>-<slug>`; the session commits to its branch at the end. Approving this file is the standing request for those commits. Pushes and merges to `main` stay with you.

OzCiv is its own track. It is not a GUVNOR queue item, and it is public-facing, so the review and security gates apply before anything ships.

Sessions with a judgment call have their own kickoff prompt below. For every other session the kickoff is:

```
Read HANDOFF.md, then session <id> in docs/PHASES.md and the PLAN.md sections it cites.
Do that session only, to its acceptance checks, then hand off.
```

### Standing blocks for the project `CLAUDE.md` (written in session 1.1)

Taken from the skill's prompt kit, so kickoff prompts can stay short:

```
When you have enough information to act, act. Give a recommendation, not a survey.
Do the simplest thing that works; no features, refactors or abstractions beyond the task.
Before reporting progress, check each claim against a tool result from this session; say so when something is unverified.
PLAN.md and the frozen artifacts are the spec. If the spec is wrong or silent, stop and write the question into HANDOFF.md as still-needs-Fable; do not improvise a design decision.
```

---

## 2. Phase map

| Phase | Goal | Sessions | Fable gate |
|---|---|---|---|
| 1 | Ratify decisions, scaffold, prove every data source downloads | 1.0, 1.1, 1.2 | — |
| 2 | The hex grid: Australia that looks like Australia, every region seated | 2.1, 2.2 | **2.2** grid sign-off |
| 3 | Metrics, yields and badges from real data | 3.1a, 3.1b, 3.2, 3.3 | **3.2** scoring calibration |
| 4 | Visual direction and the map renderer | 4.1, 4.2 | **4.1** visual direction |
| 5 | Inspect, compare, receipts, share pages | 5.1, 5.2 | — |
| 6 | Audit, performance, deploy, launch kit | 6.1, 6.2, 6.3, 6.4 | **6.2** end-to-end audit |

Order is strict except: 4.1 (visual direction) needs only PLAN.md and can run any time after 1.0, in parallel with phases 2–3.

---

## 3. Phase 1 — Foundations and source recon

**Why first:** the plan stands on roughly a dozen public downloads. Proving they fetch, parse and reconcile before any design depends on them is the cheapest risk reduction available.

### Session 1.0 — Ratify the decisions · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Walk Renzo through decisions D1–D10 (PLAN §1) and record each as accepted or changed | Opus | The hard calls are already written; this is a structured interview against a document | `grill-with-docs` | `docs/decisions/ADR-001…` one per changed or contested decision |
| 2 | Seed the glossary from PLAN §3 | Opus **S** | Filing | `grill-with-docs` | `docs/GLOSSARY.md` |

`grill-with-docs` is used in place of `grill-me` because the answers must land in the glossary and ADRs, which is what that skill does.

- **Acceptance:** every decision in PLAN §1 carries a status and date; no term in the glossary has two meanings.
- **If a decision is overturned** (most likely D2, the hex strategy): mark the affected PLAN sections *still-needs-Fable* in HANDOFF.md and book one Fable session to re-plan only those sections before session 2.1.

```
Kickoff: Read docs/PLAN.md §1–§3. Use grill-with-docs to interview me on decisions D1–D10, one at a
time, recommending an answer for each. Record outcomes as ADRs and seed docs/GLOSSARY.md. No code.
```

### Session 1.1 — Scaffold · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | `git init`, first commit of `docs/`, `.gitignore` (raw data, caches), project `CLAUDE.md` with the standing blocks above | Opus **S** | Mechanical | `writing-for-agents` | repo, `CLAUDE.md` |
| 2 | Next.js app at repo root: TypeScript strict, Tailwind, static export, lint and format, Vitest, Playwright, one placeholder page | Opus | Standard scaffolding to a known layout | `renzo-architecture`, `renzo-testing`, `/setup-lint` | app skeleton, `npm run lint`, `typecheck`, `test`, `build` |
| 3 | Python pipeline project in `scripts/` (uv, pinned lockfile): CLI entry `ozciv`, the `Source` interface, the fetch module with manifest (PLAN §4.2), pytest | Opus | Well-specified module with one interface | `tdd`, `renzo-architecture` | `scripts/ozciv/…`, `data/raw/manifest.json` format |
| 4 | Dependency audit of both lockfiles | Opus | Checklist work | `renzo-security` | note in HANDOFF.md |

- **Acceptance:** `npm run build` emits a static `out/`; `uv run --project scripts ozciv --help` lists `fetch`, `grid`, `build`, `audit`; all four web checks and `pytest` pass; no dependency outside PLAN §4.4.
- `/setup-project` is deliberately not used: it scaffolds a SaaS (auth, database) that this static site does not need.

### Session 1.2 — Source recon · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Implement a fetcher per Tier A source (PLAN §6.1); download once, record URL, bytes, sha256, licence, retrieved date | Opus | Ingestion | `tdd` | `data/raw/*`, manifest |
| 2 | Profile each file: row counts, key column, null rate, code formats; reconcile the Census population total and the SA3 count against the published figures | Opus | Bulk verification | `verification-discipline` | `DATA_AUDIT.md` generated section |
| 3 | Probe every Tier B and C source (PLAN §6.2–6.3) and rule each one go, fallback, or cut | Opus | Rule is mechanical: PLAN names the fallback for each | `verification-discipline` | go/no-go table in `DATA_AUDIT.md` |
| 4 | Field notes: anything surprising, dated | Opus **S** | Prose filing | `checkpoint` | `DATA_AUDIT.md` field notes |

May fan out up to 4 Sonnet subagents by source family (ABS, Geoscience Australia, hazards, curated lists), roughly US$4.

- **Acceptance:** every Tier A source is in the manifest with a checksum; the number of SA3s with geometry equals the figure in PLAN §5.1; the Census population summed over every SA3 code in the pack, non-spatial ones included, is within 0.05% of the national count published by ABS, with the exact difference and the non-spatial head-count logged (ABS randomly adjusts small cells, so it will not match to the person); every source has a row in `DATA_AUDIT.md`; any failed source has been swapped to its PLAN fallback and logged.

**HANDOFF gate, Phase 1 → 2:** manifest complete; `DATA_AUDIT.md` has real row counts; the go/no-go table is filled; nothing in the tier-tagged list is *still-needs-Fable* unless a decision was overturned.

---

## 4. Phase 2 — The hex grid

**Why it has a Fable gate:** whether the result reads instantly as Australia, and whether the enlarged cities look deliberate, is a judgment made by eye. The algorithm is specified exactly in PLAN §5, so building it is Opus work.

### Session 2.1 — Grid generator · Opus · effort high

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Hex maths module: axial coordinates, neighbours, hex↔point, edge masks; property tests | Opus | Pure functions with a textbook spec | `tdd` | `scripts/ozciv/hexmath.py` + tests |
| 2 | Land mask: projection, lattice, land-fraction rule, origin search, island and override handling (PLAN §5.2–5.3) | Opus | Specified step by step | `tdd` | `scripts/ozciv/grid/landmask.py` |
| 3 | Seating: overlap table, cost function, min-cost flow, contiguity repair, seat hex, per-hex population (PLAN §5.4–5.5) | Opus | Heavy but fully specified | `tdd`, `renzo-code-quality` | `scripts/ozciv/grid/seating.py` |
| 4 | Sweep hex width 32, 40 and 48 km; for each write the metrics in PLAN §5.6 and a contact sheet (national, each capital, Tasmania, Top End) | Opus | Batch execution | `verification-discipline` | `reports/grid/<width>/metrics.json`, `*.png` |

- **Acceptance (hard invariants, all three widths):** every hex belongs to exactly one region; every region on the main map has at least one hex; two runs produce byte-identical output; every metric in PLAN §5.6 is present in `metrics.json`.
- Effort is high because the flow model and repair pass are the one place where a subtle bug produces a plausible-looking wrong map.

### Session 2.2 — Grid sign-off · **Fable** · effort high · short

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Read the three contact sheets and metrics; choose the hex width | Fable | Legibility against recognisability is a taste tradeoff | `fable-orchestration` | decision in `ADR-grid.md` |
| 2 | Rule on overrides: forced land and water cells, island handling, shape of each enlarged city (at most 25 overrides, each with a reason) | Fable | Cartographic judgment | `fable-orchestration` | `scripts/ozciv/grid/overrides.json` |
| 3 | Adjust cost weights if the cities look wrong; at most two re-runs, each run by an Opus subagent | Fable decides, Opus re-runs | Fable's tokens go to the decision, not the run | — | final metrics |
| 4 | Freeze the grid and record its hash | Fable | Sign-off | — | `data/frozen/grid.v1.json` |

- **Acceptance:** every item on the silhouette checklist (PLAN §5.6) ticked; soft targets met or each miss accepted in writing; `grid.v1.json` hash recorded in HANDOFF.md.
- Fable edits only `overrides.json` and config constants in this session. Any code change it wants goes into the tier-tagged list as *Opus-ready*.

```
Kickoff: Read docs/PLAN.md §5 and reports/grid/*/metrics.json, then open the contact sheets in
reports/grid/. Choose the hex width, rule on overrides, and freeze grid.v1. Delegate re-runs to an
Opus subagent. End with the tier-tagged hand-off list.
```

**HANDOFF gate, Phase 2 → 3:** `grid.v1.json` frozen with hash; `ADR-grid.md` written; the "cities enlarged" factors per capital recorded (the UI must disclose them).

---

## 5. Phase 3 — Metrics, yields and badges

**Why it has a Fable gate:** badge thresholds and composite weights decide whether the map says true and interesting things. They can only be set well against the real distributions, which exist after session 3.1.

### Session 3.1a — ABS core · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Census parsers: medians, population, labour force, industry, qualifications, tenure and rent, dwellings (PLAN §6.1) | Opus | Ingestion and joins on a shared key | `tdd` | tidy tables keyed by SA3 code |
| 2 | Population estimates, growth, income release | Opus | Same | `tdd` | same |
| 3 | The mesh-block bridge (PLAN §6.4) with tests against ABS totals | Opus | One deep module reused by every non-ASGS join | `tdd`, `renzo-code-quality` | `scripts/ozciv/bridge.py` |
| 4 | Generated audit tables: rows in, rows out, match rate, suppressed or missing cells per source | Opus | Mechanical | `verification-discipline` | `DATA_AUDIT.md` |

### Session 3.1b — Points, hazards, curated lists · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Mines and power stations: point-in-region on true geography, then per-hex placement | Opus | Ingestion | `tdd` | region and hex tables |
| 2 | Hazards: cyclone tracks per hex, disaster declarations through the bridge, fire and drought if they passed recon | Opus | Ingestion | `tdd` | hazard tables |
| 3 | Curated CSVs: wonders (PLAN §10), universities and research sites (PLAN §6.2); every row cites its source | Opus **S** | Careful transcription with citations | `verification-discipline` | `data/curated/*.csv` |
| 4 | Terrain per hex | Opus | Raster summary | `tdd` | hex terrain table |
| 5 | Distribution report: per metric the min, p10, median, p90, max, the top and bottom five regions, and the null count; plus the litmus regions from PLAN §9.4 | Opus | Prepares exactly what the Fable gate needs and nothing more | — | `reports/distribution_report.md` |

- **Acceptance (3.1a + 3.1b):** every metric in PLAN §8 is present for at least 98% of regions or its gap is explained in `DATA_AUDIT.md`; ten spot values match the ABS website (list in PLAN §13.1); every curated row has a source URL; a full rebuild is deterministic.

### Session 3.2 — Scoring calibration · **Fable** · effort high · short

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Set final thresholds and priority for each badge against the real distributions | Fable | Scoring-model tradeoff | `fable-orchestration`, `why-when-what` | `data/frozen/badges.config.json` |
| 2 | Set the composite weights for Science and Production; confirm the yield scale | Fable | Same | `fable-orchestration` | `data/frozen/yields.config.json` |
| 3 | Check the litmus regions and the coverage limits (PLAN §9.3–9.4); write down every threshold changed from the PLAN draft and why | Fable | The honesty of the map depends on these being defensible | — | `ADR-scoring.md` |

- Input is `reports/distribution_report.md` and PLAN §8–§9 only. Fable does not open raw data; that is how the session stays short.
- **Acceptance:** all litmus regions land on their expected badge or the miss is explained; coverage limits hold; both config files frozen with hashes.

```
Kickoff: Read docs/PLAN.md §8–§9 and reports/distribution_report.md. Calibrate badge thresholds and
yield weights against the real distributions, check the litmus regions, freeze both config files and
write ADR-scoring.md. End with the tier-tagged hand-off list.
```

### Session 3.3 — Scoring and export · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Badge and yield evaluator driven only by the frozen configs; golden tests for the litmus regions | Opus | Implementation of a frozen spec | `tdd` | `scripts/ozciv/score.py` |
| 2 | Export every artifact in PLAN §7 with schema validation; write `sources.v1.json` from the manifest | Opus | Mechanical | `tdd` | `public/data/*.json` |
| 3 | Review before hand-off | Opus | Required gate | `review`, `renzo-security`, `verification-discipline` | findings fixed or listed |

- **Acceptance:** all artifacts validate against their schemas; golden tests pass; total data payload within the PLAN §7 budget; `uv run --project scripts ozciv build` reproduces identical files from the raw cache.

**HANDOFF gate, Phase 3 → 4:** artifacts committed in `public/data/`; both configs frozen; `DATA_AUDIT.md` complete enough to write the first build-in-public post from.

---

## 6. Phase 4 — Visual direction and the map renderer

### Session 4.1 — Visual direction · **Fable** · effort high

Can run any time after session 1.0.

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Visual language: terrain palette, layer colour ramps that survive colour-blindness, typography, banner and badge iconography, motion | Fable | Taste; the difference between a data viz and something people share | `frontend-design`, `fable-orchestration` | `docs/DESIGN.md` |
| 2 | Decide what the inspect panel shows first, second and never, on desktop and on a phone | Fable | Product judgment about what a visitor needs | `why-when-what` | panel spec in `docs/DESIGN.md` |
| 3 | One self-contained static mock of the key screen (map, one selected tile, panel open) and one share-card design | Fable | A picture is the least ambiguous hand-off for taste | `frontend-design` | `design/mock.html`, `design/share-card.html` |

- **Acceptance:** every token the renderer needs has a value; the mock shows the terrain view and one data layer; desktop and phone layouts both specified; the "cities enlarged" disclosure has a designed home.
- The mock is a reference, not the app. Session 4.2 matches it; it does not import it.

```
Kickoff: Read docs/PLAN.md §2, §8, §11. Using frontend-design, write docs/DESIGN.md and build one
static mock (design/mock.html) and one share card. End with the tier-tagged hand-off list.
```

### Session 4.2 — Map renderer · Opus · effort high

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Read the renderer in the open-source EarthCiv fork of Karpathy's map for technique (cached static layer, per-frame overlays); take notes, copy nothing | Opus | Reading for a known pattern | — | notes in HANDOFF.md |
| 2 | Data loading with schema checks; pure modules for scales, hex geometry, hit-testing and URL state | Opus | Pure functions | `tdd` | `src/lib/*` |
| 3 | Canvas map view (PLAN §11.2): terrain, territory and state borders, coast, city banners, icons, pan/zoom/pinch with bounds | Opus | Component implementation against a mock | `frontend-design`, `renzo-code-quality` | `src/components/map/*` |
| 4 | Layer switching, legend with national-median tick, hover and select | Opus | Same | `tdd` | same |
| 5 | Frame-time harness and first performance pass | Opus | Measurement and fixes | `renzo-performance` | `tests/perf/*`, numbers in HANDOFF.md |

- **Acceptance:** frame-time targets in PLAN §13.4 met in the harness; Playwright smoke test (load, pan, zoom, select a tile, switch layer) passes; screenshots at three zoom levels attached for Renzo to compare with the mock.
- **Renzo-only checks:** (a) eyeball the screenshots against `design/mock.html`. If it reads wrong, book a 20-minute Fable fidelity session before Phase 5 rather than building the panel on a base that will change. (b) Pan and pinch the branch build on your own phone.
- **Fallback trigger:** if the frame-time targets are still missed after the cached-layer approach is in place, stop and report. Moving to a WebGL library is a new dependency and needs your yes; it is not a call for the session to make.

**HANDOFF gate, Phase 4 → 5:** renderer on a branch, performance numbers recorded, Renzo's eyeball check done.

---

## 7. Phase 5 — Inspect, compare, receipts, share

All Opus: the design is fixed in `docs/DESIGN.md` and the data in `public/data/`.

### Session 5.1 — Inspect and compare · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Inspect panel (desktop side panel, phone bottom sheet): stats, yields, national median, percentile | Opus | Component implementation | `tdd`, `frontend-design` | `src/components/panel/*` |
| 2 | "Why this badge" block rendered from the same config the pipeline used | Opus | Single source of truth, no judgment | `tdd` | same |
| 3 | Compare mode and chart; nearest wonders | Opus | Same | `tdd` | same |
| 4 | Search and keyboard navigation | Opus | Same | `renzo-testing` | same |

### Session 5.2 — Receipts and share · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Data & Sources drawer from `sources.v1.json`; About page with method, caveats and acknowledgement | Opus | Rendering known data | `tdd` | `src/components/sources/*` |
| 2 | Accessible table of all regions; static page and share image per region | Opus | Static generation | `renzo-testing` | `/regions`, `/r/[slug]` |
| 3 | End-to-end tests for the five core journeys (PLAN §13.3) | Opus | Test writing | `renzo-testing` | `tests/e2e/*` |
| 4 | Review before hand-off | Opus | Required gate | `review`, `renzo-security`, `verification-discipline` | findings fixed or listed |

- **Acceptance (5.1 + 5.2):** all five journeys pass in Playwright on desktop and phone viewports; every number in the panel carries its source and year; every badge shows its formula, thresholds and the tile's own values; the sources drawer lists every entry in the manifest; the static build contains one page and one share image per region.

**HANDOFF gate, Phase 5 → 6:** feature-complete on a branch; open findings from `review` listed by severity.

---

## 8. Phase 6 — Audit, performance, deploy, launch kit

### Session 6.1 — Performance and hardening · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Performance pass to the PLAN §13.4 budgets; Lighthouse as the median of three runs with nothing else driving the browser | Opus | Measurement and fixes | `renzo-performance` | numbers in HANDOFF.md |
| 2 | Architecture pass: propose first, change only what Renzo approves | Opus | Mechanical once approved | `improve-codebase-architecture` | proposal, then changes |
| 3 | Security pass: headers, dependencies, no secrets, no third-party calls at runtime | Opus | Checklist | `renzo-security`, `/audit` | findings fixed |

### Session 6.2 — End-to-end audit · **Fable** · effort high · fresh session

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Use the site as a stranger arriving from X on a phone, then on desktop: does it read as Australia, is it obvious what to do, is anything misleading | Fable | End-to-end visual and product judgment with fresh eyes | `fable-orchestration` | punch list |
| 2 | Two-axis review of the whole branch against PLAN.md and the standards | Fable orchestrates; the skill's sub-agents do the reading | Judgment on what matters; reading is delegated | `review` | same punch list |
| 3 | Spot-check 15 tiles' numbers against the ABS website | Sonnet subagent, Fable reads the result | Fact-checking is not Fable work | — | table in punch list |

- **Output:** `docs/AUDIT.md`, each finding with severity and a tier tag (*Opus-ready* / *still-needs-Fable* / *Renzo-only*).
- **Acceptance:** no finding of the "misleading" kind left open; every *still-needs-Fable* item resolved in this session, not deferred.

```
Kickoff: Fresh eyes. Read docs/PLAN.md §2 and §13, then use the running app on a phone viewport and
desktop before reading any code. Run the review skill against the branch. Write docs/AUDIT.md with
severity and tier tags. Delegate the numeric spot-check to a Sonnet subagent.
```

### Session 6.3 — Fixes and deploy · Opus · effort medium

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Fix every *Opus-ready* finding; re-run the full test suite | Opus | Execution | `tdd`, `verification-discipline` | green suite |
| 2 | Deploy wiring: GitHub repo, Vercel project, preview deploy | Opus, each step after Renzo's yes | Mechanical, but each is a one-way door | `renzo-deploy`, `/pre-deploy` | preview URL |
| 3 | Check share previews for the home page and three region pages | Opus | Verification | `verification-discipline` | screenshots |

- **Acceptance:** preview URL passes the Playwright suite; share previews render correctly; Renzo has opened it on his own phone (**Renzo-only**) before production.

### Session 6.4 — Launch kit · Opus · effort low

| # | Task | Model | Why this model | Skills | Output |
|---|---|---|---|---|---|
| 1 | Product profile for OzCiv, then an X thread and a LinkedIn post drawn from the field notes in `DATA_AUDIT.md` | Opus **S** | Drafting from existing material | `marketing` | `docs/launch/*.md` |

Posting is yours. Drafts only; nothing is sent from a session.

---

## 9. `HANDOFF.md` template

Overwrite, never append. Under 150 lines. Older states move to `docs/handoff-archive/`.

```markdown
# HANDOFF — <date> — after session <id>

## State now
<3–6 lines: what exists and works, verified how>

## Frozen artifacts
| File | Hash | Frozen in |

## Next session
<id, model, effort> — kickoff prompt is in docs/PHASES.md §<n>

## Tier-tagged open items
- Opus-ready: …
- Still-needs-Fable: …
- Renzo-only: …

## Gate status
<each acceptance check for the phase: pass / fail / not run, with the evidence>

## Gotchas found this session
<one line each; data quirks go to DATA_AUDIT.md field notes, tooling ones to papercuts>
```

A phase gate is passed only when every acceptance check in that phase is listed under "Gate status" as pass with its evidence, or as an accepted miss with Renzo's name against it.

---

## 10. Skills: used and not used

| Skill | Where |
|---|---|
| `fable-orchestration` | This plan; start and end of every Fable session (2.2, 3.2, 4.1, 6.2) |
| `grill-with-docs` | 1.0 |
| `writing-for-agents` | 1.1 (project `CLAUDE.md`) |
| `renzo-architecture` | 1.1 |
| `tdd` | Every Opus build session |
| `renzo-code-quality`, `renzo-testing` | Fire on their own in build sessions; named where they carry the task |
| `verification-discipline` | Opus sessions only, before any "done" claim |
| `review` | 3.3, 5.2, 6.2 |
| `renzo-security` | 1.1, 3.3, 5.2, 6.1 |
| `why-when-what` | 3.2, 4.1 |
| `frontend-design` | 4.1, 4.2, 5.1 |
| `renzo-performance` | 4.2, 6.1 |
| `improve-codebase-architecture` | 6.1 |
| `renzo-deploy` | 6.3 |
| `marketing` | 6.4 |
| `checkpoint` | End of every session |

Not used, on purpose:

- `write-a-prd` — PLAN.md is the PRD.
- `grill-me` — superseded here by `grill-with-docs`, which also writes the glossary and ADRs.
- `prd-to-issues` — only worth it if you want GitHub issues per session; this file already is the work breakdown. Optional after 1.1.
- `prompting-standards` — OzCiv has no LLM at runtime.
- `renzo-api-design`, `renzo-database` — no API and no database.
