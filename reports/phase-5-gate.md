# Phase 5 → 6 gate: the acceptance rows of 5.1a to 5.2d

Written by session 5.2d on 2026-12-04 (PHASES §7, 5.2d's notes for the builder). Every acceptance row of the ten build tickets, 112 in all (15, 14, 11, 11, 11, 10, 13, 9, 10 and 8), as pass, fail or not run. A row with a test is a pass only if that test ran, and passed, in this session's finish line (`npm ci` to `npm run shots`, every step exit 0, on `p5/5.2d-journeys`). A row that is not a test names its evidence. "(three sizes)" stands for a test written once and run at 1,440 × 900, 1,024 × 768 and on the phone project; "n ran" counts the runs of that project's tests (the rest are skipped by project, as written).

**Counts: 111 pass, 0 fail, 1 not run.** The one not run is 5.1b's row 13, removed when 5.1c replaced it.

| Ticket | Row | Check | Result | Test or evidence |
| --- | --- | --- | --- | --- |
| 5.1a | 1 | The size gate | pass | `src/lib/size.test.ts`: “acceptance row 1” (4 tests) · `npm run size` passed in this finish line |
| 5.1a | 2 | Standing | pass | `src/lib/standing.test.ts`: “acceptance row 2” (4 tests) |
| 5.1a | 3 | Formats | pass | `src/lib/panel-formats.test.ts`: “acceptance row 3” (4 tests) |
| 5.1a | 4 | The groups | pass | `src/lib/panel.test.ts`: “acceptance row 4” (2 tests) |
| 5.1a | 5 | Sydney Inner City's rows | pass | `src/lib/panel.test.ts`: “acceptance row 5” (3 tests) |
| 5.1a | 6 | Parts | pass | `src/lib/panel.test.ts`: “acceptance row 6” (2 tests) |
| 5.1a | 7 | Missing values | pass | `src/lib/panel.test.ts`: “acceptance row 7” (2 tests) |
| 5.1a | 8 | Source notes | pass | `src/lib/panel.test.ts`: “acceptance row 8” (4 tests) |
| 5.1a | 9 | The head | pass | `src/lib/panel.test.ts`: “acceptance row 9” (1 tests) |
| 5.1a | 10 | The badge | pass | `src/lib/panel.test.ts`: “acceptance row 10” (2 tests) |
| 5.1a | 11 | "Why this badge" | pass | `src/lib/panel.test.ts`: “acceptance row 11” (5 tests) |
| 5.1a | 12 | The yields | pass | `src/lib/panel.test.ts`: “acceptance row 12” (2 tests) |
| 5.1a | 13 | "On this map" | pass | `src/lib/panel.test.ts`: “acceptance row 13” (4 tests) |
| 5.1a | 14 | Nearest wonders | pass | `src/lib/panel.test.ts`: “acceptance row 14” (1 tests) |
| 5.1a | 15 | Plain data | pass | `src/lib/panel.test.ts`: “acceptance row 15” (1 tests) |
| 5.1b | 1 | A click opens the panel on that region | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 1: a click opens the panel on that region” (1 ran) |
| 5.1b | 2 | It closes three ways | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 2: it closes three ways” (1 ran) |
| 5.1b | 3 | The bands | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 3: the bands” (1 ran) |
| 5.1b | 4 | The tile stays in view | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 4: the tile stays in view” (1 ran) |
| 5.1b | 5 | A cold open | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 5: a cold open” (1 ran) |
| 5.1b | 6 | The figures on the page | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 6: the figures on the page” (1 ran) |
| 5.1b | 7 | A source note | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 7: a source note” (1 ran) |
| 5.1b | 8 | "Why this badge" | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 8: "Why this badge"” (1 ran) |
| 5.1b | 9 | No data | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 9: no data” (1 ran) |
| 5.1b | 10 | Nothing to scroll for the first answers | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 10: nothing to scroll for the first answers” (1 ran) |
| 5.1b | 11 | The panel scrolls and the map does not | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 11: the panel scrolls and the map does not” (1 ran) |
| 5.1b | 12 | The controls keep clear | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 12: the controls keep clear” (1 ran) |
| 5.1b | 13 | Under 900 px nothing changes | not run | Removed by 5.1c under its ruling 9, when the sheet replaced “no panel under 900 px” (`docs/handoff-archive/2026-12-02-after-5.1c.md`); 5.1c's rows 1 to 9 test what replaced it |
| 5.1b | 14 | Numbers | pass | `e2e/panel.spec.ts`: “desktop and compact › acceptance row 14: the five pictures are in reports/panel/” (1 ran) · numbers in `docs/handoff-archive/2026-12-02-after-5.1b.md`; `perf` and `size` held again in this finish line |
| 5.1c | 1 | A tap raises the sheet at half | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 1: a tap raises the sheet at half” (1 ran) |
| 5.1c | 2 | Three heights by tapping the grabber | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 2: three heights by tapping the grabber” (1 ran) |
| 5.1c | 3 | The grabber drags | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 3: the grabber drags” (1 ran) |
| 5.1c | 4 | The body scrolls and takes the pointer | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 4: the body scrolls and takes the pointer” (1 ran) |
| 5.1c | 5 | It closes by touch | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 5: it closes by touch” (1 ran) |
| 5.1c | 6 | The map is live above the sheet | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 6: the map is live above the sheet” (1 ran) |
| 5.1c | 7 | The bands, and the tile in view | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 7: the bands, and the tile in view” (1 ran) |
| 5.1c | 8 | The pill and the legend card | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 8: the pill and the legend card” (1 ran) |
| 5.1c | 9 | A cold open | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 9: a cold open” (1 ran) |
| 5.1c | 10 | Numbers | pass | `e2e/sheet.spec.ts`: “on a phone › acceptance row 10: the four pictures are in reports/panel/” (1 ran) · numbers in `docs/handoff-archive/2026-12-02-after-5.1c.md`; `perf` and `size` held again in this finish line |
| 5.1c | 11 | A sideways window | pass | `e2e/sheet.spec.ts`: “acceptance row 11: a sideways window” (1 ran) |
| 5.1d | 1 | Normalising and matching | pass | `src/lib/search.test.ts`: “acceptance row 1” (4 tests) |
| 5.1d | 2 | Order | pass | `src/lib/search.test.ts`: “acceptance row 2” (3 tests) |
| 5.1d | 3 | Arrows | pass | `src/lib/arrows.test.ts`: “acceptance row 3” (3 tests) |
| 5.1d | 4 | Journey 1 | pass | `e2e/search.spec.ts`: “acceptance row 4: journey 1 (three sizes)” (3 ran) |
| 5.1d | 5 | The keys in the list | pass | `e2e/search.spec.ts`: “acceptance row 5: the keys in the list (three sizes)” (3 ran) |
| 5.1d | 6 | Nothing found, and more than eight | pass | `e2e/search.spec.ts`: “acceptance row 6: nothing found, and more than eight (three sizes)” (3 ran) |
| 5.1d | 7 | Closing it by touch | pass | `e2e/search.spec.ts`: “acceptance row 7: closing it by touch (three sizes)” (3 ran) |
| 5.1d | 8 | The field on a phone | pass | `e2e/search.spec.ts`: “acceptance row 8: the field on a phone” (1 ran) |
| 5.1d | 9 | The arrow keys | pass | `e2e/search.spec.ts`: “acceptance row 9: the arrow keys” (1 ran) |
| 5.1d | 10 | The fly | pass | `e2e/search.spec.ts`: “acceptance row 10: the fly”; “acceptance row 10: the fly under reduced motion is a cut” (2 ran) |
| 5.1d | 11 | Numbers | pass | numbers in `docs/handoff-archive/2026-12-02-after-5.1d.md`; `perf` (twelve runs) and `size` held again in this finish line; its three pictures re-taken by `shots` |
| 5.1e | 1 | The model | pass | `src/lib/compare.test.ts`: “acceptance row 1” (6 tests) |
| 5.1e | 2 | What is left out | pass | `src/lib/compare.test.ts`: “acceptance row 2” (4 tests) |
| 5.1e | 3 | Journey 4 | pass | `e2e/compare.spec.ts`: “acceptance row 3: journey 4 (three sizes)” (3 ran) |
| 5.1e | 4 | Picking by a click | pass | `e2e/compare.spec.ts`: “acceptance row 4: picking by a click” (1 ran) |
| 5.1e | 5 | Ending picking | pass | `e2e/compare.spec.ts`: “acceptance row 5: ending picking (three sizes)” (3 ran) |
| 5.1e | 6 | Closing the compare view | pass | `e2e/compare.spec.ts`: “acceptance row 6: closing the compare view (three sizes)” (3 ran) |
| 5.1e | 7 | A cold open | pass | `e2e/compare.spec.ts`: “acceptance row 7: a cold open (three sizes)” (3 ran) |
| 5.1e | 8 | The second outline | pass | `e2e/compare.spec.ts`: “acceptance row 8: the second outline” (1 ran) |
| 5.1e | 9 | On a phone | pass | `e2e/compare.spec.ts`: “acceptance row 9: on a phone” (1 ran) |
| 5.1e | 10 | Numbers | pass | `e2e/compare.spec.ts`: “acceptance row 10: the five pictures” (1 ran) · numbers in `docs/handoff-archive/2026-12-03-after-5.1e.md`; `perf` and `size` held again in this finish line |
| 5.1e | 11 | A sideways window | pass | `e2e/compare.spec.ts`: “acceptance row 11: a sideways window” (1 ran) |
| 5.1f | 1 | The slide | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 1: the slide” (1 ran) |
| 5.1f | 2 | It slides back | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 2: it slides back” (1 ran) |
| 5.1f | 3 | Another tile | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 3: another tile” (1 ran) |
| 5.1f | 4 | One move with ruling 4 | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 4: one move with ruling 4” (1 ran) |
| 5.1f | 5 | A double click | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 5: a double click” (1 ran) |
| 5.1f | 6 | The visitor takes the map | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 6: the visitor takes the map” (1 ran) |
| 5.1f | 7 | The sheet is as it was | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 7: the sheet is as it was” (1 ran) |
| 5.1f | 8 | Turning, zoomed out | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 8: turning, zoomed out” (1 ran) |
| 5.1f | 9 | Turning, anywhere else | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 9: turning, anywhere else” (1 ran) |
| 5.1f | 10 | Reduced motion, and numbers | pass | `e2e/map-room.spec.ts`: “5.1f, the map makes room for the panel › acceptance row 10: reduced motion” (1 ran) · numbers in `docs/handoff-archive/2026-12-03-after-5.1f.md`; `perf` and `size` held again in this finish line |
| 5.2a | 1 | The sources | pass | `src/lib/receipts.test.ts`: “acceptance row 1” (10 tests) |
| 5.2a | 2 | Where the map bends | pass | `src/lib/receipts.test.ts`: “acceptance row 2” (7 tests) |
| 5.2a | 3 | Journey 2 | pass | `e2e/receipts.spec.ts`: “acceptance row 3: journey 2 at 1024x768”; “acceptance row 3: journey 2 at 1440x900”; “acceptance row 3: journey 2 at phone” (3 ran) |
| 5.2a | 4 | What opens it | pass | `e2e/receipts.spec.ts`: “acceptance row 4: what opens it › at 1,440 × 900 on /?r=11703 the note names Sydney, and All 11 enlarged cities opens the second”; “acceptance row 4: what opens it › at 1,440 × 900 on /?r=11703 the panel's link opens the second”; “acceptance row 4: what opens it › at 1,440 × 900 the legend card's note link opens the second”; “acceptance row 4: what opens it › at 1,440 × 900 the rail's button opens the first tab”; “acceptance row 4: what opens it › at 1024x768 the pill's note line opens the second”; “acceptance row 4: what opens it › at phone the pill's note line opens the second”; “acceptance row 4: what opens it › on a phone the panel's two links are at least 36 px high” (7 ran) |
| 5.2a | 5 | It closes three ways | pass | `e2e/receipts.spec.ts`: “acceptance row 5: it closes three ways › at 1,024 × 768 opening from the pill closes the legend card, and one Esc closes the drawer”; “acceptance row 5: it closes three ways › at 1,440 × 900 a click on the scrim closes it and does not reach the search field”; “acceptance row 5: it closes three ways › on a phone a tap on the Close button closes it”; “acceptance row 5: it closes three ways › opened by /?sources=1, closing it puts the focus on the map”; “acceptance row 5: it closes three ways › the Close button and Esc at 1024x768”; “acceptance row 5: it closes three ways › the Close button and Esc at 1440x900”; “acceptance row 5: it closes three ways › the Close button and Esc at phone” (8 ran) |
| 5.2a | 6 | The tabs | pass | `e2e/receipts.spec.ts`: “acceptance row 6: the tabs at 1024x768”; “acceptance row 6: the tabs at 1440x900”; “acceptance row 6: the tabs at phone” (3 ran) |
| 5.2a | 7 | The bars | pass | `e2e/receipts.spec.ts`: “acceptance row 7: the bars at 1024x768”; “acceptance row 7: the bars at 1440x900”; “acceptance row 7: the bars at phone” (3 ran) |
| 5.2a | 8 | It scrolls under a finger | pass | `e2e/receipts.spec.ts`: “acceptance row 8: it scrolls under a finger” (1 ran) |
| 5.2a | 9 | From the address | pass | `e2e/receipts.spec.ts`: “acceptance row 9: from the address › /?sources=1 opens the sources tab and is not written back”; “acceptance row 9: from the address › /?sources=bends opens the bends tab and is not written back” (4 ran) |
| 5.2a | 10 | Links and loading | pass | `e2e/receipts.spec.ts`: “acceptance row 10: links and loading › each of the 20 titles opens in a new tab with no access to this page”; “acceptance row 10: links and loading › no script out/index.html loads holds the drawer's words” (3 ran) |
| 5.2a | 11 | Numbers | pass | `e2e/receipts.spec.ts`: “acceptance row 11: the four pictures” (1 ran) · numbers in `docs/handoff-archive/2026-12-03-after-5.2a.md`; `perf` and `size` held again in this finish line |
| 5.2a | 12 | Under the drawer | pass | `e2e/receipts.spec.ts`: “acceptance row 12: under the drawer › /?r=11703&sources=1 shows the panel and the drawer, and keeps r”; “acceptance row 12: under the drawer › /?sources=x shows no drawer”; “acceptance row 12: under the drawer › keys and the wheel do not reach the map, and Esc closes the drawer alone” (5 ran) |
| 5.2a | 13 | A sideways window | pass | `e2e/receipts.spec.ts`: “acceptance row 13: a sideways window” (1 ran) |
| 5.2b | 1 | The table's model | pass | `src/lib/table.test.ts`: “acceptance row 1” (7 tests) |
| 5.2b | 2 | It reads without JavaScript | pass | `e2e/pages.spec.ts`: “acceptance row 2: it reads without JavaScript › /regions has all 340 rows in its HTML” (2 ran) |
| 5.2b | 3 | Sorting | pass | `e2e/pages.spec.ts`: “acceptance row 3: sorting › Region once gives Z to A, twice A to Z”; “acceptance row 3: sorting › house price: 'no data' last both ways, in Region order”; “acceptance row 3: sorting › population, then reversed” (6 ran) |
| 5.2b | 4 | The Region link | pass | `e2e/pages.spec.ts`: “acceptance row 4: the Region link opens the region on the map” (2 ran) |
| 5.2b | 5 | It scrolls on a phone | pass | `e2e/pages.spec.ts`: “acceptance row 5: it scrolls on a phone › a swipe up scrolls /about”; “acceptance row 5: it scrolls on a phone › a swipe up scrolls /regions”; “acceptance row 5: it scrolls on a phone › the table scrolls sideways with its Region column held” (3 ran) |
| 5.2b | 6 | About | pass | `e2e/pages.spec.ts`: “acceptance row 6: About › the bends link opens the drawer on its second tab”; “acceptance row 6: About › the title, the eight headings in order, and the credit” (4 ran) |
| 5.2b | 7 | The links and the menu | pass | `e2e/pages.spec.ts`: “acceptance row 7: the links and the menu › the desktop top bar's links open the pages”; “acceptance row 7: the links and the menu › the menu at 1024x768”; “acceptance row 7: the links and the menu › the menu at phone” (3 ran) |
| 5.2b | 8 | The pages' frame | pass | `e2e/pages.spec.ts`: “acceptance row 8: the pages' frame › /about links back to the map and marks itself”; “acceptance row 8: the pages' frame › /regions links back to the map and marks itself” (4 ran) |
| 5.2b | 9 | The map still does not scroll, and numbers | pass | `e2e/pages.spec.ts`: “acceptance row 9: a wheel over the map's top bar does not scroll the page” (1 ran) · numbers in `docs/handoff-archive/2026-12-03-after-5.2b.md`; `perf` and `size` held again in this finish line |
| 5.2c | 1 | The address, written and read | pass | `src/lib/address.test.ts`: “acceptance row 1” (4 tests) |
| 5.2c | 2 | The share map | pass | `src/lib/sharemap.test.ts`: “acceptance row 2” (3 tests) |
| 5.2c | 3 | One page and one picture for each region | pass | `e2e/region-pages.spec.ts`: “acceptance row 3: one page and one picture for each region” (1 ran) |
| 5.2c | 4 | The figures are in the HTML | pass | `e2e/region-pages.spec.ts`: “acceptance row 4: the figures are in the HTML › with JavaScript off, /r/sydney-inner-city shows the panel's words” (1 ran) |
| 5.2c | 5 | Title and share tags | pass | `e2e/region-pages.spec.ts`: “acceptance row 5: title and share tags” (1 ran) |
| 5.2c | 6 | Journey 5 | pass | `e2e/region-pages.spec.ts`: “acceptance row 6: journey 5, a region link opened cold (1024 × 768)”; “acceptance row 6: journey 5, a region link opened cold (1440 × 900)”; “acceptance row 6: journey 5, a region link opened cold (three sizes)” (3 ran) |
| 5.2c | 7 | The address follows the selection | pass | `e2e/region-pages.spec.ts`: “acceptance row 7: the address follows the selection” (2 ran) |
| 5.2c | 8 | Share and Copy link | pass | `e2e/region-pages.spec.ts`: “acceptance row 8: Share and Copy link › at 1,440 × 900: Copy link and the Share button”; “acceptance row 8: Share and Copy link › on a phone with neither a clipboard nor navigator.share” (2 ran) |
| 5.2c | 9 | The card | pass | `e2e/region-pages.spec.ts`: “acceptance row 9: the card” (1 ran) |
| 5.2c | 10 | Numbers | pass | numbers in `docs/handoff-archive/2026-12-04-after-5.2c.md`; `size` for both pages and `perf` held again in this finish line |
| 5.2d | 1 | Journey 1 | pass | `e2e/journeys.spec.ts`: “acceptance rows 1 and 6: journey 1, search "Byron" (three sizes)” (3 ran) |
| 5.2d | 2 | Journey 2 | pass | `e2e/journeys.spec.ts`: “acceptance rows 2 and 6: journey 2, a tile, a figure and its source (three sizes)” (3 ran) |
| 5.2d | 3 | Journey 3 | pass | `e2e/journeys.spec.ts`: “acceptance rows 3 and 6: journey 3, "Why this badge" (three sizes)” (3 ran) |
| 5.2d | 4 | Journey 4 | pass | `e2e/journeys.spec.ts`: “acceptance rows 4 and 6: journey 4, compare two tiles (three sizes)” (3 ran) |
| 5.2d | 5 | Journey 5 | pass | `e2e/journeys.spec.ts`: “acceptance rows 5 and 6: journey 5, a region link opened cold (three sizes)” (3 ran) |
| 5.2d | 6 | Nothing leaves the site | pass | `e2e/journeys.spec.ts`: “acceptance rows 1 and 6: journey 1, search "Byron" (three sizes)”; “acceptance rows 2 and 6: journey 2, a tile, a figure and its source (three sizes)”; “acceptance rows 3 and 6: journey 3, "Why this badge" (three sizes)”; “acceptance rows 4 and 6: journey 4, compare two tiles (three sizes)”; “acceptance rows 5 and 6: journey 5, a region link opened cold (three sizes)” (15 ran) |
| 5.2d | 7 | Honesty | pass | `e2e/journeys.spec.ts`: “acceptance row 7: honesty, Christmas Island (90101)”; “acceptance row 7: honesty, Sydney Inner City (11703)” (2 ran) |
| 5.2d | 8 | Numbers and review | pass | `HANDOFF.md`: ruling 4's numbers, ruling 5's picture list and the review's findings by severity (none fixed but one in the new test; every finding listed); no earlier test edited; this file |

After the finish line, the review's one fix (a CDP session detached in `e2e/journeys.spec.ts`'s swipe helper) changed only that file; its 17 tests were run again alone and passed, with `lint`, `typecheck` and `format:check` on it.

## Open findings from `review`, by severity

Added by the planning (Fable) session on 2026-12-05, when the gate was passed (`main` at `5893e05`, 5.3c merged). It gathers what every review of Phase 5 left open: the review of the whole phase (5.2d, ruling 6) and the review gate of each ticket, 5.1a to 5.3c. Each line was read from the hand-off archived after its ticket; none was re-tested here. Where a later ticket or ruling closed a line, it is not listed.

**High: none. Medium: none open.** The phase review's two medium findings were fixed by 5.3a (a period and a source wherever a figure is shown) and 5.3b (the arrow keys after a click in the panel). Its four low findings were fixed by 5.3b.

**Low, left with a reason** (the reason is in the ticket's ruling or its hand-off)

| From | Finding | Where it stands |
| --- | --- | --- |
| 5.1a | Parts are found by id prefix (`mines_`, `generation_mw_`, `declared_`); no guard for an area or a hex count of zero; a standing percentage at the 1% and 99% edges picks its decimals before rounding | Left by choice: no value in the site files reaches any of the three |
| 5.1b | The panel's 404 px is written as literal classes beside `PANEL_WIDTH`; `model.badge.icon as IconName`; a row button's accessible name is the whole row | Left |
| 5.1c | `.follows-sheet`'s transition applies at every width; the controller learns a change of arrangement only on a resize of the map | Left |
| 5.1d | A resize in the middle of a fly that does not change the bands ends on a view worked out for the old size; Shift with an arrow key moves the selection too | Left |
| 5.1e | Turning the phone upright while picking puts the sheet at half, not the peek; after a search, `Esc` takes two presses; `CompareBody` and `Panel` are over 50 lines | Left |
| 5.1f | A zoom step running during a resize overwrites the resize's view on its next frame | Left (as before 5.1f) |
| 5.2a | An opener hidden while the drawer is open would lose the focus; the page behind the drawer is not `inert` (it relies on `aria-modal`); a key with Ctrl while the focus is on the page body is swallowed | Left. The third was recorded before 5.3b changed where the keys are heard, and was not looked at again |
| 5.2b | The sort buttons on All regions do nothing with JavaScript off; the site folder imports `Hexagon` from the map folder | Left |
| 5.2b, 5.2c | `HexMap.tsx`'s length (713 lines at 5.2c), `card.tsx` 493, `sharemap.ts` 390; the menu's state as a hook; the focus falls to `<body>` when the window crosses 1,280 px with the focus in the menu | Left by 5.3's ruling 4: no refactor before launch without a fault to fix |
| 5.2c | On a slow link a region page's Close button, `Esc` and Sources links do nothing until the site files are in; `HOME_DESCRIPTION` says "340 regions" as a literal | The first is left by 5.3's ruling 4; the second is left |
| 5.3a | `e2e/panel.spec.ts:35` has an unscoped `yieldButton` that would match two things on a Science Campus region; the badge and the compare view's yield names show no "open" state; some unit expectations rebuild ruling 4 the way the model does | Left: the first could not be edited under the ticket's ruling 11 |
| 5.3b | Row 6's `ArrowUp` cannot fail; while the drawer's code loads, the guard stops every key's handlers, not only the map's | Left (5.3b's hand-off) |
| 5.3c | While a finger drags the sheet up with the legend card open, the card shrinks to its padding until the finger lifts; the card's cap is in px and assumes the chip row's present height, so at a larger text size the card could meet the chips again | Left (5.3c, ruling 8). The second is on Phase 6's readiness list, by Renzo's yes of 2026-12-05 |

**Info, left** (the phase review's findings 7 to 10; 5.2d, ruling 7)

- The address's `#hash` is kept and is copied by Share and Copy link. It is never read.
- `window.__ozcivPerf` with `?perf=1` (from 4.2b).
- Repeated constants and markup across the panel, the compare view and the drawer; `onThisMapSentences` scans every hex for each region, at build time only.
- In `e2e/journeys.spec.ts`: journey 3 on the desktop sizes opens nothing, because "Why this badge" starts open there; the card's request is not a page request, so row 6 does not see it.

**Found by Fable's checks, not by `review`, and left**

- On a phone with JavaScript off, "Why this badge" cannot be opened; until the script runs, a screen reader can call the block expanded while nothing shows (5.3c, ruling 3's cost, and ruling 8).
- In a wide font, a Hazards button in the legend card is cut at 320 px wide (5.3c, ruling 9). The Badges list was fixed there. Nothing else on the site has been looked at in another system's font: every picture and every check of Phase 5 was made in Bahnschrift, the narrow font this PC draws with. The site in other systems' fonts is on Phase 6's readiness list, by Renzo's yes of 2026-12-05.
- On a page opened cold, the arrow keys do nothing until the map has the focus (5.3b, ruling 9; left on purpose).
- At 360 × 640 the pill's note wraps to three lines and the open legend card's foot lies over the pill's top; at the peek under a name of two lines, the badge's sentence is cut at the fold (5.3, ruling 5: left unless Renzo says otherwise).

**Not verified in any ticket of Phase 5:** Safari, Firefox, an Android phone, a screen reader. Every test ran in Chromium; every phone check was Chrome on Renzo's iPhone.
