# HANDOFF — 2026-12-02 — after the Phase 5 readiness pass (Fable)

## State now

- `main` is at `ed88fd3`: Phase 4's seven renderer tickets, 4.2a to 4.2g, are merged (PRs #29 to #35). The Phase 4 → 5 gate is passed (`docs/PHASES.md` §6, last lines).
- This pass is docs only, on branch `p5/5.0-readiness`, from `main`. **Not pushed**, no pull request. No code, no test, no site file and no frozen artifact changed.
- What it wrote: `docs/PHASES.md` §7 (nine build tickets, 5.1a to 5.2d, and the Fable fidelity pass 5.3) and §2 (the phase map and the readiness table); [ADR-0015](docs/decisions/0015-region-addresses-and-share-images.md); `docs/DESIGN.md` §5 to §8 amended and §5.8 (search) added; seven terms in `docs/GLOSSARY.md`; `docs/PLAN.md` §4.3, §4.4 and §13.4; `docs/copy/about.md`, the About page's words; a retro entry.
- The hand-off before this one is `docs/handoff-archive/2026-12-01-after-4.2g.md`: 4.2g's rows, its judgment calls, the eight frame-time runs and Fable's checks of 4.2f and 4.2g.

## Renzo's decisions in this pass (2026-12-01)

1. **A region's address is its page.** With a region selected the address bar shows `/r/<slug>`; an older `/?r=11703` still opens. Built in 5.2c.
2. **The build makes the share image, in Roboto Condensed**, from two font files Renzo downloads into `src/assets/fonts/`.
3. **The pictures go beside the mock after Phase 5**, in the fidelity pass (5.3), not before it.

## The Phase 5 tickets, in order

| Session | Builds | Before its pull request |
| --- | --- | --- |
| 5.1a | The panel's figures and words (pure modules); the size gate | — |
| 5.1b | The panel, desktop and compact | Renzo's phone, held sideways |
| 5.1c | The sheet (the panel on a phone) | Renzo's phone |
| 5.1d | Search, the arrow keys and `/` | Renzo's phone |
| 5.1e | Compare | Renzo's phone |
| 5.2a | Receipts: the Data & Sources drawer | Renzo's phone |
| 5.2b | About, All regions, the menu | Renzo's yes to the Acknowledgement; his phone |
| 5.2c | Region pages, the address, the share image | The two font files, before it starts |
| 5.2d | The five journeys at three sizes, pictures, review | — |
| 5.3 | The fidelity pass (Fable, with Renzo) | — |

Each is blocked by the one before it being merged.

## What Fable ruled (Renzo may overrule any of it)

- **The first-load gate** counts what a current browser downloads: 158.5 KB today, 198.1 KB with the `nomodule` polyfills. 5.1a changes `tests/size.mjs` first.
- **The panel lies over the map** and the map keeps its size. The bands gain `right`; the limits and the zoom keys follow the map area. The map moves only when the tile chosen would be hidden.
- **A region's standing is true to the letter.** DESIGN.md's rule ("the highest" from 99.5%) would have called the second lowest of 340 regions "the lowest". A value equal to the median sits exactly at the tick.
- **The panel shows 28 of the 97 metrics**, in seven groups, each with a number format.
- **A Close button** on the panel and the sheet: a tablet and a phone have no `Esc`.
- **The sheet** scrolls at half and at full; only its grabber moves it; one thing is open over a phone's map at a time.
- **Search** finds a region by its name, a place inside it or a wonder in it; an arrow key goes to the nearest seat hex in its quarter.
- **The compare view**, which DESIGN.md only sketched. The Indigenous population share is never in it.
- **Receipts' second tab says only what the data shows.** The mock's Bondi and St Kilda examples are false on the frozen grid and are gone.
- **Touch rules** from Phase 4's three iPhone faults are in every ticket (PHASES §7, shared ruling 6).

## The read as the builder

Five Opus sub-agents read the nine tickets as their builder would and worked the expected values out again from the committed site files. **Every value they checked matched: about 230, none wrong.** They raised about eighty points; four would have stopped a build. All are ruled in the tickets:

- 5.1b: the pan limit held the east coast under the panel; who owns the bands as the page loads.
- 5.1c: whether the sheet or the chips lie on top at full height.
- 5.1e: what search and the arrow keys do while comparing.
- 5.2c: Copy link had nowhere to answer on a phone (now the share notice).
- The reads also found four sentences in the About draft that were checkably wrong; they are rewritten.

## Numbers at the start of Phase 5 (from 4.2g's finish line, on `ed88fd3`'s code)

221 unit tests; 84 e2e passed and 46 skipped; 602 pytest; eight perf runs (desktop p95 0.2 ms, longest 6.0 ms; slowed phone p95 0.3 ms, longest 22.1 ms); first load 198.1 KB, 158.5 KB without the `nomodule` polyfills; sixteen pictures in `reports/renderer/`. This pass re-ran none of it: it changed no code.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched (hashes re-read this session).

## Next session

**5.1a, Opus, effort medium.** Kickoff: "Read HANDOFF.md, then session 5.1a in docs/PHASES.md and the PLAN.md sections it cites. Do that session only, to its acceptance checks, then hand off." It starts from `main` once this branch is merged.

## Tier-tagged open items

- **Opus-ready:** 5.1a now; 5.1b to 5.2d each when the one before is merged. Carried, pipeline: the list in `docs/handoff-archive/2026-11-30-after-3.3e.md`.
- **Still-needs-Fable:**
  - Fable's independent check of each Phase 5 build, as in Phase 4. The gap between frames is still recorded and not gated.
  - The fidelity pass, 5.3, with its carried list in the ticket.
  - Phase 6's readiness pass: `OZCIV_SITE_URL`, a sitemap, the share previews on X and LinkedIn; memory of the canvases at double density; other browsers; a real trackpad.
  - Not built, by ruling: search knows only region names, the 921 places listed inside them and the 40 wonders (a fuller list is a pipeline change); the panel shows a wonder's one name, not its fuller gazetted name.
  - Retro entries in the ship-loop template for 3.1f, 3.3e and 4.2a to 4.2e. Whether `fetch` retries a read timeout. The empty Grid table in `DATA_AUDIT.md`.
  - The flaky test environment: headless Chromium sometimes holds a page's first frame about 4.9 s; `openMap` waits 15 s.
- **Renzo-only:**
  1. Say when to push `p5/5.0-readiness` and open its pull request; then review and merge it.
  2. Before 5.2c: download Roboto Condensed (the static `RobotoCondensed-Regular.ttf` and `RobotoCondensed-Bold.ttf`) into `src/assets/fonts/`, with its licence text as `LICENSE.txt`.
  3. Before 5.2b's pull request: yes to the Acknowledgement of Country in `docs/copy/about.md`, or your own words.
  4. The phone checks in the table above, each before its pull request.
  5. On each pull request: the sentences the ticket put on the page. They are Fable's wording.
  6. The retro entries marked `proposed`, this pass's among them.
  7. Carried: the judgment calls of 4.2a to 4.2g (archived hand-offs); reading EarthCiv; `DATA_AUDIT.md` for the first build-in-public post; `legend-mapping.csv`; salt lakes; ADR-0011; `ruff`.

## Not checked

- **Turbopack and the share image.** The static export wrote `out/share/<slug>/card.png` in a test outside the repository with the webpack builder. Turbopack would not build there. 5.2c builds one card first.
- **The share card's layout.** The name's three sizes and the weights were set without a rendering. 5.2c looks at five cards and reports.
- **How the 4.2g build reached Renzo's phone.** The tickets say `node e2e/serve-out.mjs 4173` and the PC's address on the home network; no document records what was done last time.
- **Roboto Condensed's licence text.** It comes with the download; this pass did not read it.
- An iPhone, for anything in Phase 5: that is what the six phone checks are for.

## Gotchas found this session

- Turbopack does not follow a `node_modules` junction that points outside the project; `next build --webpack` does. Remove such a junction with `cmd /c rmdir`, never with a recursive delete.
- A static export writes `opengraph-image.tsx` to a file with no `.png`; a route handler in a folder named `card.png` writes a real one.
- A long `node -e` with a regular expression can trip the shell's safety check. Put the script in a file.
