---
status: accepted
date: 2026-11-28
decided-in: session 1.0 (D5)
---

# A Python pipeline run by hand, with its outputs committed

The data is prepared by a Python pipeline in `scripts/` that runs on Renzo's machine, and the files it writes to `public/data/` are committed. Vercel builds the site only: no Python, no network calls and no secrets. Two languages in one repository, and data files in git, both look odd. The reasons are tooling and cost. The geometry, raster and network-flow libraries the grid needs (GeoPandas, Shapely, rasterio, OR-Tools) are far stronger in Python. Committing the outputs makes a data refresh an ordinary commit that can be reviewed, and it keeps the deploy free and offline. Raw downloads are not committed; `data/raw/manifest.json` is, because Receipts are generated from it.

## Considered options

- A TypeScript pipeline: rejected. The tooling for geometry, rasters and network flow is much weaker.

## Consequences

- `public/data/` must rebuild byte for byte from the raw cache (PLAN §13.1), so every pipeline step has to be deterministic.
- CI has no raw data and no network. Pipeline tests therefore run on small synthetic inputs, and the full run happens on Renzo's machine.
