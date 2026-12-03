# HANDOFF — 2026-12-04 — 5.2c merged (#46); 5.2d's ticket re-checked, its build is next

## State now

- **5.2c is built and committed** on `p5/5.2c-region-pages`: `6e5f3b5`, then the fix of the one fault from Fable's check of it (the foot strip's note, under "Reviews of the diff"). **Fable's check is done** (its section is below): one fault, fixed in `2492af1` and checked again there. Renzo was sent the six pictures and said "Push and open PR" (2026-12-04). **Merged as #46**; `main` is at `40a0792`.
- **5.2d's ticket is re-checked** against `main` on `p5/5.2d-journeys` (2026-12-04, docs only): Fable walked the five journeys on the built site at three sizes and every value rows 1 to 7 expect is what the page shows. What the re-check added is marked in the ticket. **Next: 5.2d's build**, on this branch.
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

**Finish line** on the final code, in the order given (5.1b's): `npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`. Run on `6e5f3b5` and again after the foot strip's fix: both times every step exited 0, the first time, with nothing else running. The figures below are the second run's.
- **Unit tests: 371** (360 before). **E2e: 257 passed, 181 skipped** (rows meant for the other project).
- **First load (ruling 8): 176.8 KB** for `/` and the same for `/r/sydney-inner-city` (175.1 before; 216.3 KB with the `nomodule` polyfills).
- **Build time (ruling 8): 9 s before, 20 s after** (22 s on the first run) (`npm run build`, warm `.next`, this PC; 687 pages and routes, of which 680 are the region pages and cards). Far under five minutes.
- **`out/` (ruling 8): 111.4 MB in 2,087 files after; 4.46 MB in 46 files before.** `out/r/` is 60.1 MB (each page about 96 KB of HTML plus a 27 KB RSC payload, written more than once), `out/share/` 46.5 MB (cards of 78 to 226 KB).

**Frame time** (`npm run perf`, twelve runs). Nothing in the map's drawing changed.

| Run | p95 | Longest frame | Target |
| --- | --- | --- | --- |
| Desktop gestures ×5 | 0.2 ms | 3.6 to 6.0 ms | p95 ≤ 16.7 ms |
| Phone ÷4 gestures ×5 | 0.3 to 0.5 ms | 16.7 to 18.7 ms | p95 ≤ 22 ms, none over 50 ms |
| Desktop fly to 11703 (37 frames) | 5.5 ms, 0.2 ms without redraws | 8.5 ms | p95 ≤ 16.7 ms |
| Phone ÷4 fly to 11703 (16 frames) | 1.8 ms without redraws | 33.1 ms (the bands' redraw) | none over 50 ms |

## Pictures (ruling 11)

**The six new ones** are in `reports/panel/`: `1200x630-card-sydney-inner-city`, `-east-pilbara`, `-augusta-margaret-river-busselton` (52 px name), `-christmas-island` (inset, Housing "no data"), `-buderim` (the Sunshine Coast's note on two lines, added after Fable's check) and `-home`, copied from `out/` by `npm run shots`. I looked at each, and at Wollongong's card in `out/`: nothing is cut off, overlapping or out of its box. For the fidelity pass: Christmas Island's map is one hex in a dashed ring on open sea; the locator sits over the map's top right corner as the design places it; Wollongong's map shows part of an inset hex's dashed ring cut by the card's right edge.
- **Buderim:** "Sunshine Coast is drawn" over "at 1.5 times its true size", the mark centred against the two lines, the right side's words ending at x = 1,176 as on every card. **Wollongong:** "Wollongong is drawn at" over "1.8 times its true size".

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
  - **The foot strip's note overflowed** (Fable's check of `6e5f3b5`): on the Sunshine Coast's seven cards and Wollongong's four, the note pushed the right side's two lines into the padding or off the card. Now the right side does not shrink and the note takes the room left. Where it does not fit on one line it is set on two with `textWrap: "balance"`, which Satori supports. The mark is centred against the note. Cause of the first failed attempt: the note was passed into `Foot` as a fragment, and Satori lays a fragment out as a box that does not shrink, so the words ran under the right side; `Foot` now draws the note itself. Two `review:` tests in `region-pages.spec.ts` were red on `6e5f3b5`: 11 of the 206 enlarged cities' cards had words in x 1,179 to 1,199, and Buderim's right side ended 23 px right of Queanbeyan's. Both are green.
    - **Satori's balance** gives "Sunshine Coast is drawn" over "at 1.5 times its true size": it narrows the box while the line count holds, so the shorter line is the first. The ruling's example puts "at" on the first line; neither line is a single word. Left where the generator puts it, as the ruling says.
    - **One more change to the earlier cards:** a note on one line is now centred on the mark, where the fragment had set it 3 px higher. Of the five earlier pictures only `1200x630-card-sydney-inner-city` changes, and only there (x 743 to 976, y 590 to 608); the other four and the home card are pixel-identical. The note still starts at x = 694 on one line in the nine cities whose note fits.
- **Also changed:** the `status` box stays in the page, empty, so a screen reader hears "Link copied"; an unknown badge icon stops the card's build; an empty `OZCIV_SITE_URL` falls back instead of throwing.
- **A test for what was built but untested** (spec): "Share this map" closes the menu, and `Esc` from the notice's Close button closes it, keeps the selection and returns the focus to the menu button. It passed on the code; with `stopImmediatePropagation` removed it failed.
- **Security, nothing else to fix:** the address is matched against `^/r/[a-z0-9-]{1,80}$` and the known slugs; `r`/`vs` against known codes; no data text enters SVG markup; no `dangerouslySetInnerHTML`; no new dependency.
- **Left:**
  - Before the site files load, the built panel's Close, `Esc` and Sources links do nothing; on a phone the built HTML has the side arrangement until the script runs. Both are on 5.3's list (ticket ruling 12).
  - `OZCIV_SITE_URL` unset at deploy would point every `og:image` at localhost (6.3).
  - Size: `HexMap.tsx` 713 lines (658 before), `card.tsx` 493, `sharemap.ts` 390; `terrainBody` about 99 lines, `useShareNotice` 92.
  - The head's Share is named "Share this region" in the compare view too, where it shares the pair's address.
  - `HOME_DESCRIPTION` says "340 regions" as a literal.

## Fable's check of 5.2c, `6e5f3b5` then `2492af1` (2026-12-03 and 04)

Done in the planning session, with its own script written from the ticket before the build started; not the build's tests.

- **The finish line re-ran green** on both commits, every step exit 0. On `2492af1`: 371 unit tests; e2e 257 passed, 181 skipped; first load 176.8 KB for both pages; twelve perf runs, the phone fly's longest frame 29.8 ms; `shots` left every picture byte-identical.
- **All 340 pages and cards, read from `out/`:** each page's title, description, share tags and canonical link; 34,315 strings of the panels' models, each in its page's HTML without its scripts; each card's size and bytes, its `panel` and `ink` pixels, its locator's ring (all 340 on one scale within 0.41 px) and its foot strip.
- **In the browser:** journey 5 at three sizes, the same view as `/?r=` gives; the address after clicks, `Esc` and eight cold opens, with no page load and nothing pushed; a drag then a reload at three sizes; 29 regions opened both ways; Copy link and the three Shares with a clipboard, with a share sheet of the test's own, and over the home network, where the browser has neither (phone and 1,024 px); the page before its script and with JavaScript off. No console error.
- **Fault found, one:** the foot strip's note pushed the right side's lines off the card on the Sunshine Coast's seven cards (and 4 px on Wollongong's four). Ruled in the ticket (ruling 4), fixed test-first in `2492af1`, and all 340 cards checked again: each right side ends at x = 1,176, and the two cities' notes are on two lines.
- **Do the checks bite?** Four of 17 failed on the first run: three were the script's own (capitals by CSS, the `v` the map's slide adds, desert showing at the locator's corners) and one was the fault. Three faults planted in a built page (a figure, the title, the image's address) were each caught, and the page put back.
- **Ruled** (ticket ruling 12): the build's ten judgment calls, all as built. Row 7 speaks of the path: after a click at the national view the address also carries `v`.
- **Pictures:** Fable looked at the six cards and Wollongong's. Against `main` the re-taken pictures differ as the section above says, and nowhere else.
- **For the fidelity pass (5.3), in ruling 12:** the compare head's where-lines wrap in a sideways window; on a phone the layer chips are squeezed until the script runs; Close and `Esc` wait for the site files on a slow link; the home card's empty left side. **For 6.1:** `out/` is 112 MB.

## Not checked

- Any browser but Chromium; a real share sheet; previews on X and LinkedIn (ruling 10: the preview deploy, 6.3).
- A screen reader hearing the notice.

## Tier-tagged open items

- **Opus-ready:** 5.2d.
- **Still-needs-Fable:** nothing for 5.2c: the check is done and the judgment calls are ruled (ticket ruling 12). After 5.2d's build: Fable's check of it.
- **Renzo-only:** nothing before 5.2d's build. The fonts' licence note is in the archived hand-off (the files' name tables say Apache 2.0; Google Fonts ships them under the OFL, which is the `LICENSE.txt` here). Carried items: see the archived hand-off.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched. Nothing under `data/`, `public/`, `scripts/` or the package files changed. Earlier tests changed only as ruling 9 allows (listed above); `tests/shots/shots.spec.ts` gained the six cards.

## Next session

**5.2d** (Opus, effort medium), on `p5/5.2d-journeys`, which holds the re-checked ticket. Then Fable's check of the build, and the pull request on Renzo's word. 5.2d has no phone check and no Renzo-only step before its pull request.

- **For the builder:** everything above this section is 5.2c's record. Move it to `docs/handoff-archive/2026-12-04-after-5.2c.md` and write 5.2d's in its place.
- **For the planning (Fable) session:** how a build is started and checked, the decisions not to reopen and the open threads are in the archived hand-off's "For the planning (Fable) session" part (`2026-12-03-after-5.1f.md`). Fable's scripts are outside the repository, where `2026-12-03-after-5.2b.md` says: `fable-5.2c` is the last check's, and `fable-5.2d` holds the probe of this re-check, to be made into the check of the build. Hand off at each ticket's boundary.
- **Resume prompt:** "Read HANDOFF.md in the OzCiv repository, then the archived hand-off's 'For the planning (Fable) session' part. You are the planning session. Follow 'Next session'."

## Gotchas found this session

- Satori ignores `right` and `bottom` on absolute boxes: place with `left`, `top`, `width`, `height`.
- Python on Windows writes CRLF unless the file is opened with `newline=''`.
- The map's `Esc` skips text fields, so a test of an `Esc` rung presses it from a button, not a field.
- In a `next/og` card, never pass flex children in as a fragment: Satori makes the fragment a box that does not shrink. A throwaway Vitest test that renders one strip with `debug: true` shows the boxes in a second; a full build takes 25 s.
