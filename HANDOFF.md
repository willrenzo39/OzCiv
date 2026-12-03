# HANDOFF — 2026-12-03 — 5.2b merged; 5.2c re-checked, fonts placed, ready to build

## State now

- **5.2b is merged**: pull request #45 (`6e6d9ee`), and `main`'s CI is green on it. Fable's check, Renzo's yes to the Acknowledgement of Country ("Yes, as written") and his phone check ("All fine") were all done first.
- **5.2c's ticket is re-checked** against `main` (2026-12-03) on `p5/5.2c-region-pages`, cut from `6e6d9ee`: nothing it asks for changed; ruling 3 says four things it was silent on, rulings 9 and 11 name the earlier tests and pictures, and its notes say where to look.
- **The font files are in `src/assets/fonts/`** (2026-12-03): `RobotoCondensed-Regular.ttf` (144,848 bytes, weight 400) and `RobotoCondensed-Bold.ttf` (145,528 bytes, weight 700), both static, and `LICENSE.txt`. Fable downloaded them on Renzo's yes from Google Fonts' own file list for Roboto Condensed (v31, `fonts.gstatic.com`); the licence is that list's `OFL.txt`.
  - **For Renzo's eye:** Google Fonts ships the family under the SIL Open Font License 1.1 (the `LICENSE.txt` here), but the two files' own name tables still read "Licensed under the Apache License, Version 2.0", from before the family was relicensed. Both licences allow this use. Nothing was changed in the files.
- **5.2c's build has not started** at the time of this commit; it is the next thing.
- The rest of this file is 5.2b's record, kept until 5.2c's build brings it up to date.
- What 5.2b added:
  - `src/lib/table.ts`: `regionsTable(data)`, the 36 columns and 340 rows from `panelModel`; each cell holds the panel's own text and sorts by the site file's own value (`region.metrics[id]`, a yield's number), or null. `sortedRows(table, col, direction)`: null last both ways, ties in Region order. `nextSort`: the direction a press gives.
  - `src/app/regions/page.tsx`, `src/components/site/RegionsTable.tsx`: `/regions`. All 340 rows are in the HTML; the heading buttons sort once hydrated (`data-ready` on the table). The box `regions-scroll` scrolls sideways with the Region column held (`sticky`). The cells are styled from the table (`BODY` in `RegionsTable.tsx`), which keeps the page's HTML at 0.70 MB, 115 KB gzipped; per-cell classes made it 1.6 MB.
  - `src/app/about/page.tsx`: `/about`, `docs/copy/about.md` set in JSX. `src/app/about/about.test.tsx` checks that its words, links, `<strong>`s and `<h2>`s match the file. With one word changed on the page it fails.
  - `src/components/site/SiteFrame.tsx`: the two pages' bar, with the wordmark link "OzCiv, back to the map", and Map, About and All regions with `aria-current`. `type.ts`: the pages' type classes. `src/app/site-data.ts`: reads the site files with `fs` at build time.
  - `src/components/map/Menu.tsx`: `TopLinks` (from 1,280 px) and `Menu` (below it, a 40 × 40 button, three 44 px items). `HexMap.tsx` keeps `menuOpen`:
    - A press outside the menu closes it. On the map that press's tap is used up (`menuOpenAtPress` in `tap()`).
    - `Esc` (window capture) closes it, after the pill's card and the search list, and puts the focus on the button.
    - Opening the drawer closes the menu.
    - Crossing into the desktop layout closes it.
  - `src/app/globals.css`: the no-scroll rule now applies only under `html:has([data-map-page])`, the marker on `src/app/page.tsx`'s app box. `body` is `panel` by default and `sea` only on the map's page.
  - `TopBar.tsx` exports `Hexagon`, the wordmark's drawing, for both bars.
- **Tests:** `src/lib/table.test.ts` (13), `src/app/about/about.test.tsx` (3), `e2e/pages.spec.ts` (rows 2 to 9 plus two `review: …` tests), and five pictures added to `tests/shots/shots.spec.ts`.
- The previous hand-off (5.1f's) is `docs/handoff-archive/2026-12-03-after-5.1f.md`.

## Session 5.2b: the acceptance rows

**Red run, before any code:** every e2e row failed on the unchanged build except row 9, which guards behaviour that must not change: the map's page does not scroll. Row 1 failed on the missing module.

| # | Check | Result |
| --- | --- | --- |
| 1 | 340 rows and 36 columns in ruling 2's order; Sydney Inner City's first 14 cells as the ticket gives them; Christmas Island's `price_to_income` "no data"; no `indigenous_share`; every metric cell equals the panel's text | Pass |
| 2 | JavaScript off: 340 body rows, first Adelaide City, Sydney's row holds "$2,222" | Pass |
| 3 | Population: Wyndham "352,795" first and `descending`, then Illawarra Catchment Reserve "5". House price: Eastern Suburbs - North "$4,400,000", then Outback - South "$176,500", the nine "no data" last both ways, in Region order. Region: Young - Yass, then Adelaide City | Pass |
| 4 | "Sydney Inner City" opens the map with `data-selected` and the panel on 11703 | Pass |
| 5 | Phone: a swipe up scrolls `/regions` and `/about`. The box has `overflow-x: auto` and takes the pointer; a swipe left raises `scrollLeft` and the Region cell does not move | Pass |
| 6 | "About \| OzCiv"; the `<h1>` and the eight headings read from `about.md`; the usaciv sentence; the bends link opens the drawer on `bends` | Pass |
| 7 | 1,440: the bar's About and All regions open the pages. 1,024 and phone: Menu ≥ 40 × 40, three items ≥ 44 px, Data & Sources opens the drawer, a tap on the map closes the menu with the selection unchanged and no panel, `Esc` closes it, About opens `/about` | Pass |
| 8 | Each page's own link has `aria-current="page"`, the others none; the wordmark opens `/` | Pass |
| 9 | A wheel over the map's top bar leaves `scrollY` at 0. The rest is the finish line below | Pass |

**Finish line** on the final code, in the order given (5.1b's): `npm ci`, `format:check`, `lint`, `typecheck`, `test`, `build`, `test:e2e`, `size`, `perf`, `shots`.
- Every step exited 0 except `format:check`, on one file I had edited after formatting. I ran `prettier --write` on that file and the check passed. The steps after it ran on the same code: formatting changes no behaviour.
- **Unit tests: 360** (344 before). **E2e: 242 passed, 168 skipped** (rows meant for the other project).
- **First load: 175.1 KB** (174.6 before; 214.6 KB with the `nomodule` polyfills).

**Frame time** (`npm run perf`, twelve runs, this PC, headless Chromium). Nothing in the map's drawing changed.

| Run | p95 | Longest frame | Target |
| --- | --- | --- | --- |
| Desktop gestures ×5 | 0.2 ms | 3.7 to 5.9 ms | p95 ≤ 16.7 ms |
| Phone ÷4 gestures ×5 | 0.3 to 0.5 ms | 18.2 to 20.9 ms | p95 ≤ 22 ms, none over 50 ms |
| Desktop fly to 11703 (38 frames) | 5.0 ms, 0.2 ms without redraws | 8.1 ms | p95 ≤ 16.7 ms |
| Phone ÷4 fly to 11703 (17 frames) | 1.3 ms without redraws | 31.7 ms (the bands' redraw) | none over 50 ms |

**Pictures:** the five new ones are in `reports/panel/`: `1440x900-about`, `1440x900-regions`, `390x844-about`, `390x844-regions` and `390x844-menu`. Every earlier picture changed **only in the top bar**, because the bar now shows the links or the menu button (shared ruling 10: all sixteen in `reports/renderer/` are re-taken).
- Below 1,280 px the field is shorter and the button sits at the bar's end.
- At 1,280 px and wider the bar's text is drawn with greyscale anti-aliasing where `main` drew it with colour-fringed (LCD) smoothing. Positions and shapes are the same. I did not chase why.
- Outside the bar, one pixel of `390x844-sydney-full-money` differs, by 2 levels.

## Fable's check of 5.2b, `86e3882` (2026-12-03)

Done in the planning session, with its own script written from the ticket before the build handed off; not the build's tests.

- **The finish line re-ran green** on the commit, in the ticket's order, every step exit 0: 360 unit tests; e2e 242 passed, 168 skipped; first load 175.1 KB (214.6 KB with the `nomodule` polyfills); twelve perf runs, the phone fly's longest frame 32.2 ms; `shots` left every picture byte-identical.
- **The table, against Fable's own working** from the site files and the panel's models: all 12,240 cells; the 36 headings and periods; the page's words and its Columns list; 340 rows with JavaScript off (684 KB of HTML).
- **Sorting:** every column both ways, 72 whole orders of 340 rows, against Fable's own order by the site file's value. Sorting by the cells' text instead would differ in 23 of the 66 number orders, so the check tells the two apart.
- **About:** its 29 blocks against Fable's own reading of `docs/copy/about.md`, word for word; the three links; both drawer links open the drawer on the right tab.
- **Under a finger** (Chromium's touch, an upright phone and 888 × 378): both pages scroll; the table scrolls sideways with the Region column held at 0 px and the heading row not held.
- **The menu** at 1,024 × 768 by mouse, and by touch on the phone and at 888 × 378: button 40 × 40, three items of 44 px, each way of closing it, a tap on the map used up with the selection unchanged, the focus on the button after `Esc`. **The links** at 1,440 px. **The frame** of both pages at three sizes.
- **Scrolling:** the map's page does not scroll, the two pages do, in both directions of travel between them. No console error on any page.
- **Pictures:** the five new ones are there at their sizes, and Fable looked at each. In the 35 re-taken, every changed pixel is inside the top bar, but for one pixel by 2 levels (as the build said).
- **Do the checks bite?** All 17 passed on the first run, so two faults were planted in the built pages and then put back: one figure changed by 1, one word of About changed. Each was caught, by cell and by block.
- **Ruled** (ticket ruling 7): the build's five judgment calls, all as built: plain `<a>` links; the desktop links at the bar's right end; `aria-sort` on the sorted column only; the names "Pages" and "Menu"; where the focus goes. Ruling 2's sorting was made exact in the ticket.
- **Left for the fidelity pass (5.3), also in ruling 7:** the held Region column's width on an upright phone; the tall, mostly empty heading row; `HexMap.tsx`'s length; the focus when the window crosses 1,280 px.
- **Faults found:** none.

## Reviews of the diff

I ran `review` as three parallel reads: quality, security (`renzo-security`, OWASP) and spec. I applied verification discipline inline: every claim here is from a tool result of this session.
- **Fixed, each with a `review: …` test that ran red first:**
  - A drawer opened by the keyboard with the menu open left the menu open, so `Esc` closed the menu and not the drawer.
  - `Esc` reached the menu before the search list (shared ruling 8 puts the list first).
- **Also changed:** `regionsTable` was split (it was over 50 lines). The two `matchMedia` effects are now one. The pages' type classes moved to `type.ts`. A site file that fails to parse is now named. The tests no longer use `!`.
- **Security:** nothing to fix. Data is rendered as text only, there is no new dependency, no network call at build time, and nothing on `window`. Two notes: region codes go into `/?r=` unencoded (they are the committed 5-digit codes, and the map checks `r`), and `checkSiteData` checks the files only shallowly (unchanged).
- **Left:**
  - `HexMap.tsx` is 650 lines (587 before); the menu's state could become a hook.
  - The sort buttons render but do nothing with JavaScript off.
  - The site folder imports `Hexagon` from the map folder.
  - Focus is lost to `<body>` if the window crosses into the desktop layout with the focus in the menu.

## Not checked

- Any browser but Chromium; any touch device. Ruling 5's three things are Renzo's phone check below.
- The table's look on a phone: the held Region column is as wide as its longest name (about 60% of a 390 px window). Taste goes to 5.3.

## Tier-tagged open items

- **Still-needs-Fable:** nothing for 5.2b: the build is checked and ruled (ticket ruling 7). Then the pull request's body, on Renzo's word. Carried items: see the archived hand-off's list.
- **Opus-ready:** nothing until 5.2b is merged (5.2c also needs the font files).
- **Renzo-only, before 5.2b's pull request:**
  1. ~~Your yes to the Acknowledgement of Country.~~ **Given on 2026-12-03: "Yes, as written."**
  2. ~~The phone check below.~~ **Done on 2026-12-03: "All fine"**, all five items, the table's held column among them (so it waits for 5.3).
  - Carried: the Tumut – Tumbarumba "100%" sentence; the Roboto Condensed files (before 5.2c); the retro entries marked `proposed`; the earlier items in the archived hand-off.

## Renzo-only check before the pull request (5.2b): done, "All fine"

Run on 2026-12-03 on Renzo's phone, on the home network, against the build of `86e3882`:
1. Open the menu (☰, top right) and try each item: About, All regions, Data & Sources.
2. Scroll About.
3. On All regions, scroll the table down, then sideways with a finger, and see that the region names stay at the left.
4. Tap a region's name and see it open on the map.
5. Say whether the table is usable upright: the names take about two thirds of the width, so one column of figures shows at a time. If it is not, Fable sends the build a small fix before the pull request; if it is bearable, it waits for 5.3.

## Frozen artifacts

| File | Hash (sha256) |
| --- | --- |
| `data/frozen/grid.v1.json` | `b90e3f54a1ff5cda50a8516a0976d55deb3cdb3b6d9113812be2edea3ef670a3` |
| `data/frozen/badges.config.json` | `337ca5a22c0283cbd10d27aa81e5dd60e1dff46b7158f28592415696623bca6d` |
| `data/frozen/yields.config.json` | `a45342a0f5303e7f5f7732d7d6da9e7121b50c9d24b4a5bf5dd87d324828b855` |

None was touched. Nothing under `data/`, `public/data/`, `scripts/` or the package files changed. No earlier test was edited (shared ruling 12); `tests/shots/shots.spec.ts` only gained the five pictures.

## Next session

**5.2c** (Opus, effort high), on `p5/5.2c-region-pages`. The font files are in place. Then Fable's check of the build, Renzo's look at the five pictures, and the pull request on his word.

### For the planning (Fable) session that resumes this

- **Status.** `main` is at `6e6d9ee` (5.1a to 5.1f, 5.2a and 5.2b merged). 5.2c's ticket is re-checked on `p5/5.2c-region-pages`. **Next action:** if 5.2c's Opus build is not already running or handed off (Renzo gave the go-ahead on 2026-12-03, about US$4), start it with the standard kickoff line; a session can be started only in a turn that begins with his own message. When it hands off, check it. Fable's check script for it is begun in `fable-5.2c`; finish it from the ticket while the build runs. 5.2c has no phone check: Renzo looks at the five pictures.
- **How a build is started and checked, the decisions not to reopen, and the open threads** are in the archived hand-off's section of the same name, unchanged. Fable's scripts and their README are outside the repository, in `C:\Users\RenzoWill\AppData\Roaming\Claude\side-session-notes\local_8cbaba85-2bbb-4de7-8265-3a91f462d7e1\p5-check-scripts\` (`fable-5.2b` is this check's).
- **One session carried 5.1f's phone check through to this check and reached its context limit.** Hand off at each ticket's boundary.
- **Resume prompt:** "Read HANDOFF.md in the OzCiv repository, then the 'For the planning (Fable) session' part of it. You are the planning session. Follow the next action."

## Gotchas found this session

- `npm run build` type-checks test files too, so a red unit test for a module that does not exist yet blocks the red e2e build. Set the test aside for that build.
- 12,240 cells each carrying a Tailwind class list cost about 1 MB of HTML. Style a big table's cells from the table.
- `@next/next/no-html-link-for-pages` flags `<a href="/…">` to `/` in the app router.

## How Renzo opens this build on his phone

1. On the PC, in the repository, run `npm run build`, then `node e2e/serve-out.mjs 4173`. The server listens on every interface; Windows may ask to allow Node through the firewall.
2. On the phone, on the same home network, open the PC's address with `:4173`. It was `http://192.168.0.56:4173` on 2026-12-03; `ipconfig` shows the PC's IPv4 address.
3. Stop the server with Ctrl+C when done.
