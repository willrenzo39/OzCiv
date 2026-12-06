# OzCiv

A hex-grid strategy-board map of Australia, built from public data. Each of the 340 ABS SA3 regions (2021 boundaries) is a territory of hexes you can click to see its statistics, its yields and its specialty badge, with a source for every number.

> **Status: live.** The map is at [oz-civ.vercel.app](https://oz-civ.vercel.app). The repository has been public from day one and the build happened in the open. [`docs/PHASES.md`](docs/PHASES.md) shows where the work is up to.

## What it does

- **Explore.** Pan and zoom a map that looks like a strategy game, and switch between data layers (income, population, production, hazards, housing and more).
- **Compare.** Open any region, see how it sits against the median region, and put a second region beside it.
- **Trust.** See where every number came from, how every badge was decided, and where the map bends the truth. Cities are enlarged so that small regions stay clickable, and the map says by how much.

Nothing is invented. A missing value is shown as missing, with the reason.

## How it works

```
public sources ──▶ Python pipeline (scripts/) ──▶ static JSON (public/data/) ──▶ Next.js static site
```

- **`scripts/`**: a Python pipeline that downloads each public dataset, checksums it, records it in `data/raw/manifest.json`, builds the hex grid, and scores and exports the site data. It runs on a maintainer's machine; a data refresh is a commit.
- **The site**: a Next.js static export with a Canvas 2D map renderer. There is no server, no database, no account and no analytics.

The full design is in [`docs/PLAN.md`](docs/PLAN.md), and the agreed vocabulary is in [`docs/GLOSSARY.md`](docs/GLOSSARY.md).

## Run it locally

You need Node.js 22.19 or later and [uv](https://docs.astral.sh/uv/).

```bash
npm ci
npm run dev              # site at http://localhost:3000
npm run lint && npm run typecheck && npm test && npm run build

uv run --project scripts ozciv --help
uv run --project scripts pytest scripts/tests
```

## Contributing

Corrections are very welcome, especially data corrections backed by a source. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) first. To report a security problem, follow [`SECURITY.md`](SECURITY.md) rather than opening a public issue. Everyone taking part agrees to the [code of conduct](CODE_OF_CONDUCT.md).

## Licence and data

- **Code**: [MIT](LICENSE).
- **Data**: every dataset keeps its publisher's licence, mostly Creative Commons Attribution 4.0. Each source, its licence and its retrieval date are listed in `data/raw/manifest.json` and in the site's Data & Sources drawer. The credit each publisher asks for is in `public/data/sources.v1.json`.

OzCiv's figures are based on those datasets. OzCiv has aggregated, re-allocated and summarised them, so they are not the publishers' own figures, and no publisher endorses OzCiv. Each dataset remains the copyright of its publisher and is used under the licence shown for it, subject to that licence's disclaimer of warranties: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY 3.0 AU](https://creativecommons.org/licenses/by/3.0/au/), [CC BY 2.5 AU](https://creativecommons.org/licenses/by/2.5/au/) or [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The cyclone tracks carry no Creative Commons licence; their publisher asks for the citation shown with them.

## Credits

- Inspired by Andrej Karpathy's Civilization-style map of the United States. Hex tiles and yields are a genre convention; the artwork, icons and layout here are original, and nothing is taken from the Civilization games.
- Built by Renzo Will, with [Claude Code](https://claude.com/claude-code) as an AI pair programmer. Commits it helped write carry a `Co-Authored-By: Claude` line.
- Statistics from the Australian Bureau of Statistics, Geoscience Australia, the Bureau of Meteorology and the other publishers listed in the manifest.
