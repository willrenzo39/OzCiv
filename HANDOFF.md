# HANDOFF — 2026-12-03 — 5.2c built on `p5/5.2c-region-pages`, committed, not pushed

## State now

- **5.2c is built and committed** on `p5/5.2c-region-pages` (the commit after `36e29d3`). Not pushed; no pull request. Next: Fable's check, Renzo's look at the five pictures, then the pull request on his word.
- 5.2b's record (merged as #45) is now `docs/handoff-archive/2026-12-03-after-5.2b.md`, with the planning session's notes, the decisions not to reopen and Fable's scripts' location.
- What 5.2c added:
  - **Address** (`src/lib/urlstate.ts`): `parseAddress(pathname, search, regions)` and `writeAddress(state, regions)`. The region is in the path, `/r/<slug>`; `r=<code>` in the query still wins on load. `parseUrlState` / `writeUrlState` are unchanged. `controller.ts` uses the pair and writes with `history.replaceState`.
  - **Region pages** `src/app/r/[slug]/page.tsx`: 340 static pages, `dynamicParams = false`, title `<name> · <badge> | OzCiv`, Open Graph and Twitter tags, canonical `/r/<slug>`. They render `MapPage` with `initial = {code, model}`: `HexMap` draws the panel from props until the site files load (`built`, through `useSyncExternalStore`), so the figures are in the HTML.
  - **Home** `src/app/page.tsx`: title "OzCiv: Australia in 11,329 hexes, every number sourced" and its share tags (`src/lib/share.ts`). `layout.tsx`: `metadataBase` from `OZCIV_SITE_URL` (6.3 sets it), else `http://localhost:3000`.
  - **Share images**: `src/app/share/[slug]/card.png/route.tsx` and `src/app/share-card.png/route.tsx` (`force-static`), drawn by `src/app/share/card.tsx` with `next/og`. Maps are SVG strings from `src/lib/sharemap.ts` (`shareMapSvg`, `locatorSvg`, `homeMapSvg`). Turbopack writes `out/share/<slug>/card.png` (checked first with a probe).
  - **Share and Copy link**: `src/components/map/ShareNotice.tsx` (`useShareNotice` and the notice), the head's "Share this region", the footer's "Copy link", the bar's "Share" and the menu's "Share this map".
  - `RegionsTable.tsx` links to `/r/<slug>`; `about.md` and About gain the font line; `tests/size.mjs` checks `/` and `/r/sydney-inner-city`.

## Session 5.2c: the acceptance rows

**Red run, before any code:** rows 1 and 2 failed on the missing exports and module. On the unchanged build, all 11 runnable tests of rows 3 to 9 failed (the other 9 are skipped by project).

| # | Check | Result |
| --- | --- | --- |
| 1 | The address written and read, `r=` winning over the path, every region round-tripped (`src/lib/address.test.ts`) | Pass |
| 2 | Share map: 11703 at `s` 46 centred on hex 11169 with its fill at the middle; East Pilbara under 46 and inside; no `<text>` (`src/lib/sharemap.test.ts`) | Pass |
| 3 | 340 pages, 340 cards, each a PNG 1,200 × 630 under 300,000 bytes; the home card the same | Pass |
| 4 | JavaScript off: the name, badge, sentence and "$2,222" on `/r/sydney-inner-city` | Pass |
| 5 | The title, absolute `og:image`, width 1200, `summary_large_image`; the home title and card | Pass |
| 6 | Journey 5 at three sizes: selection, layer, panel (half sheet on the phone), region view; the card answers as a PNG | Pass |
| 7 | The path follows clicks and `Esc`; `/?r=11703&layer=gold` is rewritten; same view after drag and reload; no page load | Pass |
| 8 | Copy link to the clipboard and "Link copied"; the share stub's title and address; the phone's field, Close 36 × 36, a map tap; Share 36 × 36; the title after another tile | Pass |
| 9 | The card's pixels at (10, 10) and (914, 315); Sydney and East Pilbara differ | Pass |
| 10 | The finish line below; the earlier tests with ruling 9's edits only | Pass |

**Earlier tests edited (ruling 9 only):** `map.spec.ts` row 5 (path after a selection; path `/` after clearing, twice), `receipts.spec.ts` "…keeps r" (reads the path), `compare.spec.ts` line 321 (adds the path check, keeps its `vs|r` line), the footer test (`.first()` of two buttons), `home.spec.ts` (the home title), `pages.spec.ts` row 7 (four items). `panel.spec.ts`'s Tab-order test passed unchanged.

**Finish line** on the final code, in the order given (5.1b's): `npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`. Every step exited 0, the first time, with nothing else running.
- **Unit tests: 371** (360 before). **E2e: 255 passed, 179 skipped** (rows meant for the other project).
- **First load (ruling 8): 176.8 KB** for `/` and the same for `/r/sydney-inner-city` (175.1 before; 216.3 KB with the `nomodule` polyfills).
- **Build time (ruling 8): 9 s before, 22 s after** (`npm run build`, warm `.next`, this PC; 687 pages and routes, of which 680 are the region pages and cards). Far under five minutes.
- **`out/` (ruling 8): 111.4 MB in 2,087 files after; 4.46 MB in 46 files before.** `out/r/` is 60.1 MB (each page about 96 KB of HTML plus a 27 KB RSC payload, written more than once), `out/share/` 46.5 MB (cards of 78 to 226 KB).

**Frame time** (`npm run perf`, twelve runs). Nothing in the map's drawing changed.

| Run | p95 | Longest frame | Target |
| --- | --- | --- | --- |
| Desktop gestures ×5 | 0.2 ms | 3.6 to 5.6 ms | p95 ≤ 16.7 ms |
| Phone ÷4 gestures ×5 | 0.3 to 0.5 ms | 16.1 to 20.5 ms | p95 ≤ 22 ms, none over 50 ms |
| Desktop fly to 11703 (39 frames) | 4.3 ms, 0.3 ms without redraws | 6.6 ms | p95 ≤ 16.7 ms |
| Phone ÷4 fly to 11703 (18 frames) | 1.3 ms without redraws | 31.2 ms (the bands' redraw) | none over 50 ms |

## Pictures (ruling 11)

**The five new ones** are in `reports/panel/`: `1200x630-card-sydney-inner-city`, `-east-pilbara`, `-augusta-margaret-river-busselton` (52 px name), `-christmas-island` (inset, Housing "no data") and `-home`, copied from `out/` by `npm run shots`. I looked at each: nothing is cut off, overlapping or out of its box. For the fidelity pass: Christmas Island's map is one hex in a dashed ring on open sea; the locator sits over the map's top right corner as the design places it.

**Re-taken earlier pictures**, against `main` (pixel diff of each):
- **The bar's Share** (y 19 to 31, at the bar's right end): every 1,280 and 1,440 picture, and nothing else in `1440x900-national`, `-gold`, `-insets`, `-search-syd` and `1280x800-national`.
- **The head's Share** (a 12 × 14 px icon left of Compare): every picture with the panel open. In `390x844-sydney-half`, `-peek`, `-compare`, `390x844-sydney` (renderer) and `888x378-sydney` it is the only change, but for a few pixels of anti-aliasing in the last.
- **The footer's Copy link**: the 1,024 and 1,440 panel pictures (the footer is below the fold on the phone).
- **The menu's fourth item**: `390x844-menu`.
- **Beyond those four**, for Fable: in `888x378-compare`, the head's wider padding (judgment call 1) wraps A's and B's where-lines onto two lines ("NEW SOUTH WALES · GREATER / SYDNEY"). In `390x844-sydney-full-money` the change spans the head's first 131 px; looked at, it is the icon only.

## Reviews of the diff

`review` ran as three parallel reads: quality, security (`renzo-security`, OWASP) and spec. Verification discipline was applied inline.
- **Fixed, each with a test that failed first:**
  - **Network call latent in the cards** (security): `next/og` fetches a font from Google Fonts, or an emoji from a CDN, for any character the two font files lack. None does today. `src/app/share/glyphs.ts` reads the fonts' `cmap`; `card.tsx`'s `checkGlyphs` stops the build, naming the character, before drawing. Tests: `glyphs.test.ts`, `card.test.tsx`; a planted fault was caught.
  - **`Esc` taken by the field under the drawer** (quality): with the address's field open, a drawer opened from the keyboard left the field open, so `Esc` closed it and not the drawer. Opening the drawer now puts the field away (`review:` test in `region-pages.spec.ts`).
- **Also changed:** the `status` box stays in the page, empty, so a screen reader hears "Link copied"; an unknown badge icon stops the card's build; an empty `OZCIV_SITE_URL` falls back instead of throwing.
- **A test for what was built but untested** (spec): "Share this map" closes the menu, and `Esc` from the notice's Close button closes it, keeps the selection and returns the focus to the menu button. It passed on the code; with `stopImmediatePropagation` removed it failed.
- **Security, nothing else to fix:** the address is matched against `^/r/[a-z0-9-]{1,80}$` and the known slugs; `r`/`vs` against known codes; no data text enters SVG markup; no `dangerouslySetInnerHTML`; no new dependency.
- **Left:**
  - On a slow link the built panel shows before the site files: its Close and `Esc` do nothing until they load, and a Sources link opens the drawer only then.
  - On a phone the built HTML has the side arrangement; after hydration the panel remounts as the sheet, closing "Why this badge" (ruling allows it; the page jumps).
  - `OZCIV_SITE_URL` unset at deploy would point every `og:image` at localhost (6.3).
  - Size: `HexMap.tsx` 713 lines (658 before), `card.tsx` 493, `sharemap.ts` 390; `terrainBody` about 99 lines, `useShareNotice` 92.
  - The head's Share is named "Share this region" in the compare view too, where it shares the pair's address.
  - `HOME_DESCRIPTION` says "340 regions" as a literal.

## Judgment calls for Fable (the ticket was silent)

1. The head's right padding is `pr-[120px]` (was 80) to make room for the third button, in the panel and the compare head.
2. A yield with no data has a blank caption line on the card, as the design's `no data<br>&nbsp;`.
3. `Esc` closes only the field notice; "Link copied" takes no key, as it takes no tap.
4. Share falls back to Copy link on any error but `AbortError` (the sheet closed).
5. The home card's second line uses the name's "aka" style.
6. The home map keeps settlement cores and the inset hexes' dashed rings.
7. The locator draws each row's run of hexes as one flat bar; the design draws hexes.
8. The foot strip is 66 px high; fills overlap by 0.5 px to hide seams.
9. When the opener is gone, the focus goes to the map.
10. Row 7's test opens `/` with a `v=` view, so hex 11169 is big enough to click.

## Not checked

- Any browser but Chromium; a real share sheet; previews on X and LinkedIn (ruling 10: the preview deploy, 6.3).
- A screen reader hearing the notice.

## Tier-tagged open items

- **Still-needs-Fable:** the check of this build and the judgment calls above. No product question stopped the build.
- **Renzo-only:** look at the five pictures in `reports/panel/` (`1200x630-card-*.png`); then the pull request on your word. Carried items: see the archived hand-off.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched. Nothing under `data/`, `public/`, `scripts/` or the package files changed. Earlier tests changed only as ruling 9 allows (listed above); `tests/shots/shots.spec.ts` gained the five cards.

## Next session

Fable's check of 5.2c (its script is begun in `fable-5.2c`, beside `fable-5.2b`; see the archived hand-off for where). Then Renzo's look at the pictures and the pull request. Then 5.2d.
- **Resume prompt:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part. You are the planning session. Check 5.2c."

## Gotchas found this session

- Satori ignores `right` and `bottom` on absolute boxes: place with `left`, `top`, `width`, `height`.
- Python on Windows writes CRLF unless the file is opened with `newline=''`.
- The map's `Esc` skips text fields, so a test of an `Esc` rung presses it from a button, not a field.
