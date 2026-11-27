# HANDOFF — 2026-11-28 — after session 1.1

## State now
- Git repo on branch `p1/1.1-scaffold`, which has 3 commits. `main` is unborn (it has no commits yet) and nothing has been pushed. Renzo creates the GitHub repo, pushes and merges.
- The Next.js 16.4.6 static export is at the repo root, with TypeScript strict, Tailwind 4, ESLint, Prettier, Vitest and Playwright, plus one placeholder page. `npm run build` writes `out/`.
- `scripts/` holds the uv project (Python 3.12, `uv.lock`). The `ozciv` CLI has `fetch`, `grid`, `build` and `audit`; only `fetch` is real, and the others exit 1 and name the session that builds them. The `Source` interface is in `scripts/ozciv/sources/base.py`. `scripts/ozciv/fetch.py` writes `data/raw/manifest.json` (schema 1, committed, no entries yet). The `SOURCES` registry is empty.
- Verified by a fresh clone of the branch into a scratch directory, followed by `npm ci` and every check below.
- Project `CLAUDE.md` holds the PHASES §1 standing blocks, pointers, one-way doors and the gotchas.

## Frozen artifacts
None yet. First freeze is `data/frozen/grid.v1.json` at session 2.2.

## Next session
**1.2 — Source recon** · Opus · effort medium. Kickoff is the default prompt in `docs/PHASES.md` §1; the session spec is in §3.

## Tier-tagged open items
- **Opus-ready:** session 1.2. Add `pandas` (approved) to `scripts/pyproject.toml` with the first parser. Register each source in `SOURCES`. 4.1 (Fable) can still run in parallel.
- **Still-needs-Fable:** nothing.
- **Renzo-only:**
  - Approve or reject the three scaffold-implied npm packages (see the dependency audit below).
  - Decide on `fable-plan-prompt.md`, which sits untracked at the root: commit it to `docs/` or delete it. `sa3.xlsx` is gitignored as raw data.
  - Run `npx playwright install chromium` once, so `npm run test:e2e` runs as configured.
  - Create the GitHub repo, then push and merge.

## Gate status
Session 1.1 acceptance, all run from the fresh clone on 2026-11-28:
- `npm run build` emits a static `out/`: **pass**. Both routes (`/` and `/_not-found`) were prerendered as static, and `out/index.html` is present.
- `uv run --project scripts ozciv --help` lists fetch, grid, build and audit: **pass**.
- Lint, typecheck, test and build: **pass**. ESLint is clean. `next typegen && tsc` passes. Vitest 1/1 (it asserts `output: "export"`). Prettier `format:check` is clean.
- pytest: **pass**, 15/15 (CLI, fetch, manual downloads and the manifest, with a mock HTTP transport and no network).
- No dependency outside PLAN §4.4: **pass, with one item for Renzo's nod** (see below).
- A commit on `p1/1.1-scaffold`: **pass**.
- Extra: Playwright e2e passed 2/2 (desktop and phone) against the served `out/`, using installed Chrome. That needed a scratch-config workaround, because the pinned Chromium build is not installed yet.
Phase 1 gate: not run (1.2 pending).

## Dependency audit (renzo-security, 2026-11-28)
- **npm** (`package-lock.json`, 490 packages): `npm audit` found 0 vulnerabilities. Every package resolves from registry.npmjs.org. The only install script is `fsevents`, which is optional and macOS-only, so it does not run on Windows or Vercel's Linux.
- **uv** (`scripts/uv.lock`, 13 packages plus ozciv): `pip-audit` (run once through `uvx`, not a project dependency) found no known vulnerabilities. Every package resolves from pypi.org. The direct dependencies are `httpx` and `pytest`; the rest are their transitive dependencies. The build backend is `uv_build`, which counts as uv tooling.
- **On-list direct dependencies:** next, react, react-dom, typescript, tailwindcss, eslint, prettier, vitest, @playwright/test; httpx, pytest. `zod` is approved but not installed until it is needed.
- **Implied by approved items, not on the list by name. These need Renzo's yes or no:**
  - `eslint-config-next`: Next's own ESLint preset.
  - `@tailwindcss/turbopack`: Tailwind's own integration, which Next 16's template uses to run Tailwind 4.
  - `@types/node`, `@types/react` and `@types/react-dom`: type definitions for TypeScript.
  - Each is from the same maintainers as the approved package. Removing them means hand-written ESLint rules and a PostCSS setup (`@tailwindcss/postcss`, which is equally off-list).
- No secrets in the tree. `.env*` is gitignored.

## Gotchas found this session
- The `create-next-app` 16.4.6 template adds `next/font/google`, which fetches over the network at build time, plus two experimental flags. All three were removed. The template also writes `AGENTS.md`, and `next dev` rewrites it, so it stays committed.
- `tsc` needs Next's generated `LayoutProps` type. That's why `typecheck` runs `next typegen` first.
- `.gitattributes` forces LF. `core.autocrlf=true` on this machine would otherwise break `prettier --check` and give different checksums on different machines.
- Session 1.2's licence gate still blocks pushing derived data (carried from 1.0).
