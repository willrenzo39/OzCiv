# OzCiv

A static hex-grid map of Australia: each ABS SA3 region is a clickable territory carrying sourced public statistics. Next.js static export at the repo root; Python pipeline in `scripts/`.

## Standing blocks

When you have enough information to act, act. Give a recommendation, not a survey.
Do the simplest thing that works; no features, refactors or abstractions beyond the task.
Before reporting progress, check each claim against a tool result from this session; say so when something is unverified.
PLAN.md and the frozen artifacts are the spec. If the spec is wrong or silent, stop and write the question into HANDOFF.md as still-needs-Fable; do not improvise a design decision.

## Where things are

- **Start every session** by reading `HANDOFF.md`, then your session in `docs/PHASES.md` and the PLAN sections it cites. Session rules are PHASES §1.
- **Words**: `docs/GLOSSARY.md` is the vocabulary for code, tests, commits and docs. Seat hex (not capital hex); facility (not site); bare "territory" means a region's hexes.
- **Decisions**: `docs/decisions/`. **Data quirks**: `docs/DATA_AUDIT.md` field notes.

## Site gotchas

- Next.js is 16.x, newer than your training data: read the guide in `node_modules/next/dist/docs/` before writing Next code (`AGENTS.md` says the same; `next dev` rewrites that file, so leave it committed).
- The build must make no network calls (Vercel runs it offline from our data): system fonts, no `next/font/google`.
- `npm run test:e2e` serves the built `out/`, so run `npm run build` first.

## One-way doors (wait for Renzo)

A dependency outside PLAN §4.4; creating the GitHub repo; any push, merge to `main`, deploy or public post; changing a frozen artifact in `data/frozen/`. Pushing derived data waits until session 1.2 confirms the licences flagged in PLAN §6.

## Git

One branch per session, `p<phase>/<session>-<slug>`, committed at session end. `main` on GitHub is protected, so a direct push is rejected. When Renzo says to, push the branch and open a PR. Renzo merges it.

## Pipeline gotchas

- Run the CLI from the repo root as `uv run --project scripts ozciv <cmd>`; tests as `uv run --project scripts pytest scripts/tests`.
- `data/raw/` is gitignored except `manifest.json`, which is committed: the Receipts drawer is generated from it.
