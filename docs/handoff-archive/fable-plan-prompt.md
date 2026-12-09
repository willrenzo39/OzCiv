I want to plan **OzCiv**, an interactive, Civilization-style hex-grid map of all of Australia built from real public Australian data — inspired by Andrej Karpathy's "Civ-style US map" — that I can share publicly on X and LinkedIn and actually explore.

Your job in this session is **planning and architecture only** (do not write application code yet). Produce a clear, build-ready specification (`docs/PLAN.md`) and a phased build roadmap (`docs/PHASES.md`) that splits execution cleanly between **Fable** and **Opus** in separate, context-managed sessions.

## Core Vision
- Every region of Australia (choose the best unit: ABS SA3 regions ~358 tiles, or LGAs ~547 tiles — justify the tradeoff between recognisability, data join reliability, and clean hex tessellation) becomes a clickable hex tile on an interactive pan-and-zoom map of Australia (including Tasmania and major populated islands).
- Real public Australian data drives Civ-style metrics and map layers:
  - **Gold:** median household income / GRP / wage levels (ABS Census + ATO taxation stats)
  - **Population / Workers:** population, workforce size, and top industry mix (ABS Census)
  - **Production / Resources:** mining, agriculture, manufacturing, energy/renewables (Geoscience Australia / ABS)
  - **Science / Campuses:** universities, STEM/tech workforce concentration, research hubs (e.g., Group of Eight, CSIRO hubs)
  - **Wonders:** iconic natural and built landmarks pinned to their real hexes (Great Barrier Reef, Uluru, Sydney Opera House, Daintree, Ningaloo, Cradle Mountain, etc.)
  - **Disasters / Hazards layer:** bushfires, cyclones, floods, drought history (BOM / NEMA / Geoscience Australia)
  - **Housing / Cost of Living layer:** median house price or rent-to-income stress (ABS Census / public state datasets)
- **City / Region Identity:** Deterministic, data-driven rules that assign each tile a nickname/specialty badge based on real statistical outliers (e.g. Mining Hub, Science Campus, Tourism Coast, Ag Heartland, FIFO Outpost) — with the exact formula and threshold shown when you click a tile.
- **Compare & Inspect:** Clicking any hex opens a clean side panel with its real stats, specialty badge, nearest Wonders, and a comparison chart against the national median and any second tile the user picks.
- **Show the Receipts:** A built-in "Data & Sources" drawer listing every public dataset used, its year, URL, and any missing-data handling so nothing looks fabricated.

## Technical Constraints
- Static-first web app (Next.js or Vite + React + TypeScript + Tailwind) deployable for free on Vercel, with all public data pre-fetched, cleaned, and joined into static JSON/GeoJSON build artifacts by a repeatable Python or TypeScript data pipeline (`scripts/`).
- No paid APIs, no runtime database, no secret keys required to run the site.
- Smooth 60fps pan/zoom rendering on desktop and mobile (evaluate SVG vs Canvas/WebGL/Deck.gl/MapLibre and pick the simplest stack that stays crisp).
- Include a "Build in Public" log structure (`docs/DATA_AUDIT.md`) so the data pipeline records real row counts, failed joins, and quirks I can later write about on LinkedIn and X.

## Model Routing: Fable vs Opus
In `docs/PHASES.md`, explicitly assign **either Fable or Opus** as the responsible model for **every phase and each task inside it**, with a one-line reason why:
- Use **Fable** where high-level taste, visual/UX design, tricky spatial/hex-tessellation geometry, scoring-model tradeoffs, or end-to-end visual/code quality audits actually pay off.
- Use **Opus** for heavy execution: data-pipeline scripts, ABS/BOM/Geoscience ingestion & joins, TypeScript scaffolding, component implementation, automated tests, performance fixes, and Vercel deployment wiring.
- Keep each session scoped so it finishes well before ~50% context and writes a `HANDOFF.md` checkpoint before `/clear`.

## My Installed Claude Code Skills
I have the following active skills installed. Use `fable-orchestration` to structure the multi-model workflow, and in `docs/PHASES.md` explicitly specify **which skill(s) each phase/task should invoke** (only include skills that genuinely fit — don't pad):
- **Planning & Orchestration:** `fable-orchestration`, `write-a-prd`, `prd-to-issues`, `grill-me`, `grill-with-docs`, `checkpoint`, `why-when-what`, `prompting-standards`, `writing-for-agents`
- **Design, Build & Quality:** `frontend-design`, `tdd`, `verification-discipline`, `review`, `improve-codebase-architecture`
- **My Engineering Standards:** `renzo-architecture`, `renzo-code-quality`, `renzo-testing`, `renzo-performance`, `renzo-security`, `renzo-deploy`, `renzo-api-design`, `renzo-database`
- **Launch / Distribution:** `marketing`

## Deliverables to Write
1. `docs/PLAN.md` — Architecture, region unit choice (SA3 vs LGA), exact hex-grid generation strategy (so Australia's coastline and Tasmania still look unmistakably like Australia), exact list of free public Australian datasets with direct URLs/formats, tile data schema, deterministic specialty-badge rules, Wonders list, UI/UX layout, and verification criteria.
2. `docs/PHASES.md` — 5 to 6 self-contained build phases with:
   - Assigned model (**Fable** or **Opus**) per phase and per task, plus why
   - Exact installed skill(s) to invoke for each phase/task
   - Exact file outputs, acceptance checks, and `HANDOFF.md` checkpoint criteria between phases.

Keep the plan grounded, opinionated, and realistic — flag any Australian dataset that is notoriously painful to scrape or join and recommend the cleanest free alternative up front.
