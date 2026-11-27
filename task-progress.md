# Task Progress Checkpoint

**Last Updated:** 2026-11-28 09:30
**Project:** OzCiv
**Branch:** p1/1.1-scaffold

---

## Current Task Understanding

Session 1.1 (Scaffold) of the OzCiv build: repo, project `CLAUDE.md`, a Next.js static-export site and a uv Python pipeline, each with passing checks. Next is session 1.2 (source recon), which fills the pipeline's empty source registry.

---

## Progress Made This Session

- `0f94106`: `git init`, `.gitignore`, project `CLAUDE.md`, first commit of `docs/`.
- `d0fd77a`: the site and pipeline scaffold (the commit message lists what's in it).
- Final commit: e2e server path guard, `HANDOFF.md`, retro, this file.
- Every acceptance check passed from a fresh clone of the branch (evidence in `HANDOFF.md` Gate status).

---

## What's Left To Do

- [ ] Renzo: approve or reject the three scaffold-implied npm packages (`HANDOFF.md`, dependency audit).
- [ ] Renzo: decide what to do with the untracked `fable-plan-prompt.md` at the root.
- [ ] Renzo: `npx playwright install chromium` so `npm run test:e2e` runs without the Chrome-channel workaround.
- [ ] Session 1.2.

---

## Important Decisions Made

| Decision | Rationale |
|----------|-----------|
| Source declares `downloads()` + `parse()`; `fetch.py` does all network, checksum and manifest work | One place writes the manifest, so the Receipts drawer can't cite a file that didn't pass through it |
| `Download(manual=True)` for hand-downloaded files: fetch checksums them in place, or fails with the URL and target path | PLAN §4.2 manifest records script vs hand download |
| Manifest is `{"schema": 1, "entries": [...]}`, sorted by file, upserted per file | Deterministic diffs on a committed file |
| e2e tests serve the built `out/` with a 40-line Node server | Tests exactly what deploys; no extra dependency |
| Dropped `next/font/google` and the template's `cacheComponents` / `partialPrefetching` | Build must be offline (PLAN §4.1); simplest config for static export |
| Python pinned to 3.12 | Safe wheel coverage for geopandas, rasterio and ortools on Windows |

---

## Notes for Next Session

See `HANDOFF.md` Gotchas. Register each new source in `scripts/ozciv/sources/__init__.py` `SOURCES`; `pandas` gets added to `scripts/pyproject.toml` with the first parser.

---

## Skills likely useful next session

- `tdd`: one fetcher and parser per Tier A source
- `verification-discipline`: reconciling SA3 counts and the Census total

---

## Commands to Resume

```bash
cd OzCiv   # repo root
git switch p1/1.1-scaffold   # or main, once Renzo merges
npm ci
uv sync --project scripts
```
