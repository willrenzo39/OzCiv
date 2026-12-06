# OzCiv — Design

How OzCiv looks, what the inspect panel shows, and how terrain is worked out. Written in session 4.1 (Fable gate) on 2026-11-28. Words follow [GLOSSARY.md](GLOSSARY.md).

- **This file is the spec** for appearance, for the panel's order and for the terrain rules. Where it and [PLAN.md](PLAN.md) §11 differ, this file wins; PLAN §11 now points here.
- **The pictures** are `design/mock.html` (the key screen) and `design/share-card.html` (the share card). Sessions 4.2, 5.1 and 5.2 match them. They do not import them. Section 10 says what in the mock is real and what is placeholder.
- **The icons** are in `design/icons.svg`, one `<symbol>` each.
- A session that finds this file silent or wrong stops and writes the question into `HANDOFF.md` as still-needs-Fable. It does not improvise.

## 1. Direction

**Direction C, "Screenprint".** Renzo picked it on 2026-11-28 from three directions drawn on the frozen grid with real numbers (`design/directions-4.1.jpg`).

The map is printed like a poster: a few flat inks on a deep teal sea. Red-ochre desert, mustard grassland and a green rim make Australia recognisable at thumbnail size, which is where most visitors first see it. Everything that is not the map is cream paper with near-black ink, heavy rules and a hard offset shadow, like a card laid on the board.

Rules that follow from it:

1. **Flat ink, no gradients, no glow, no blur.** Depth comes from a hard offset shadow and from 2 px rules.
2. **One accent per job.** Red ochre `#cf5a33` marks a measured quantity (pips, tracks, the seal). Mustard `#e2ab45` marks state: the active layer and the enlargement chip. Nothing else is coloured for emphasis.
3. **Type is one family in two widths**: condensed capitals for names and labels, normal width for reading. Numbers are tabular.
4. **The hexagon is the only ornament**: the wordmark, the seal behind a badge icon, legend swatches. No other decoration.
5. **Nothing loops.** Motion happens once, when the visitor does something.

Not chosen: **A, "Survey sheet"** (a light printed-atlas look; the most sober and the weakest in a feed) and **B, "Night board"** (dark sea and glowing cities; closest to a generic dark dashboard and to strategy-game interfaces). Nothing is copied from the Civilization games ([ADR-0009](decisions/0009-tone-guardrails.md)): no gold-trimmed banners, no parchment, no medallion yields.

## 2. Design tokens

Names are the ones `design/mock.html` uses. Colours are sRGB hex.

### 2.1 Map colours

| Token | Value | Use |
|---|---|---|
| `sea` | `#0f3d4a` | Open sea, and the page behind the map |
| `shallow` | `#1a5665` | Coast-ring cells |
| `seaDot` | `rgba(245,238,221,.11)` | A 1.1 px dot at the centre of every sea cell, from 16 px hexes up |
| `coast` | `#082a33` | The line where land meets sea |
| `territory` | `rgba(28,26,23,.36)` | Border between two territories in one state |
| `state` | `#1c1a17` | Border between two states or territories, solid |
| `select` over `selectCase` | `#fffaf0` over `#1c1a17` | Outline of the selected territory: a cream line on a wider ink line |
| `frame` | `rgba(245,238,221,.85)` | The dashed ring round an inset hex |
| `seaInk` | `#f5eedd` | Labels drawn on the sea |
| `seaInkSoft` | `#a9c5c4` | Island names and the second line of an inset label |
| `lights` | `#fff4d8` | The settlement core (§3.3) |
| `neutral` | `#d9cfb6` | What land fades to on a data layer |
| `nodata` | `#c9bfa6` | A region with no value on a data layer |

**Terrain classes.** The index is the `terrain` value in `terrain.v1.json` (§4).

| Index | Class | Fill | Fill with forest |
|---|---|---|---|
| 0 | Desert | `#cf5a33` | `#8a6a2c` |
| 1 | Grassland | `#e2ab45` | `#94822f` |
| 2 | Tropical | `#86a548` | `#2f6b3c` |
| 3 | Subtropical | `#a8b85a` | `#3b7440` |
| 4 | Temperate | `#5f9a6b` | `#2c6650` |
| 5 | Alpine | `#f4eedd` | `#b9cbb4` |

**Terrain features.**

| Feature | Fill | Glyph, from 20 px hexes up |
|---|---|---|
| Forest | The "with forest" fill above | Three small solid triangles in `#173d2c`, only where the hex has no hills or mountains |
| Hills | The class fill, 6% darker | Two solid mounds in `rgba(28,26,23,.5)` |
| Mountains | The class fill, 15% darker | Two solid peaks in `#1c1a17`; on an alpine hex the taller peak has a `#fffaf0` cap |
| Salt lake | `#f6efdf`, replacing the class fill | Three short dashes in `#c9a98a` |

"Darker" means mixed towards black in sRGB by that share. Every land hex also gets **grain**, so flat colour reads as printed stock: add `(u − 0.5) × 0.045` to the shade, where a positive total mixes towards white and a negative one towards black, and `u` is a fixed number from 0 to 1 for that hex id. The renderer uses this function, so the same hex always gets the same grain:

```js
function u(id) {
  let x = Math.imul(id + 1, 2654435761);
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519);
  x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}
```

The id is the hex's index in `hexes.v1.json`; an inset hex has one like any other. Salt-lake hexes get no shade and no grain. The glyphs' shapes are in §3.7.

Never use two dots above a curve as a glyph. The first draft drew forest as dots over a hill arc, and every forested hill became a face.

### 2.2 Data layers

A data layer colours each region by its **yield**: step `n` of the ramp is yield `n`, so the map and the panel's number always agree. The Population and Hazards layers use the same ten-step ramps with the breaks given below.

| Layer | Ramp, step 1 to step 10 |
|---|---|
| Gold | `#f1e4c0` `#ecd3a3` `#e7c385` `#e2b266` `#dca142` `#cc8c26` `#b3731d` `#9a5c15` `#82450d` `#6a2f06` |
| Food | `#eaedc4` `#d3dea9` `#bcd08d` `#a5c172` `#8fb255` `#78a041` `#618938` `#4b732f` `#355e26` `#1f4a1e` |
| Production | `#f4e0cf` `#efc3ad` `#e8a68b` `#df8969` `#d56a46` `#c1522e` `#a44125` `#89311b` `#6e2212` `#55130a` |
| Science | `#e3ecee` `#c2d7e2` `#a1c2d5` `#7faec8` `#5d99bc` `#4383a9` `#356c92` `#26567b` `#194165` `#0c2c4f` |
| Housing | `#f1e2e6` `#e6c2d1` `#d9a2bd` `#cc83a9` `#bd6395` `#a74a82` `#8c3b70` `#712c5e` `#581d4d` `#400f3c` |
| Population | `#efe8d5` `#d8d1bd` `#c1baa6` `#aba390` `#958e7a` `#7d7664` `#625d4f` `#4a453c` `#322f29` `#1c1a17` |
| Hazards: cyclones | `#e8e6f1` `#cdcae6` `#b3afdb` `#9a94d0` `#8279c3` `#6d62b1` `#594f9a` `#463c83` `#342a6d` `#231857` |
| Hazards: Black Summer | `#f5e6c9` `#f2cda8` `#eeb487` `#e99b66` `#e28140` `#cc6825` `#a9501c` `#873914` `#66230d` `#470e06` |
| Hazards: declared disasters | `#f4e1dc` `#edbfb7` `#e49e93` `#d97b70` `#cc574d` `#b63c36` `#9a2f2c` `#7e2223` `#63161a` `#4a0a11` |

**How a hex gets its colour on a region layer** (Gold, Food, Production, Science, Housing, declared disasters):

1. `muted` = the hex's terrain fill mixed 80% towards `neutral`.
2. `strength` = `0.14 + 0.86 × min(1, log10(people in the hex + 1) ÷ 4.3)^1.5`. A hex of 50 people gets 0.36; 2,000 people, 0.72; 20,000 or more, 1.
3. colour = `muted` mixed towards the ramp step by `strength`. A region with no value is `nodata`, with no fade.

This is the "fading by population" of PLAN §8.3. The value is never varied inside a region; only the strength of the ink changes.

**Per-hex layers** have no fade. Population, people in the hex: step 1 is 0 to 9, then breaks at 10, 30, 100, 300, 1,000, 3,000, 10,000, 30,000 and 100,000. Cyclones that passed within 100 km at cyclone strength since 1980 (PHASES 3.1c, ruling 8): 0 draws as `muted`; steps 1 to 10 are 1, 2, 3, 4–5, 6–7, 8–10, 11–14, 15–19, 20–29, 30 or more. Black Summer, share of the hex's land burnt in 2019–20 south of 20°S (PHASES 3.1c, ruling 10): 0 draws as `muted`; steps 1 to 10 are each ten percentage points. Session 3.2 may move the cyclone breaks once it has the distribution; the colours stay.

**A name inside a hex**, on any layer, is `ink` where the ground under it has a WCAG relative luminance above 0.19, and `#fff7e6` where it is darker. That is the colour with the higher contrast. The ground is the hex's own fill, fade included; on the terrain view it is the settlement core where the core's opacity is above 0.37. On an unfaded Gold hex this gives `ink` up to step 7 and `#fff7e6` from step 8. The contrast is about 4:1 at worst, on a fill right at the threshold.

**Colour-blindness.** Each ramp was run through the Machado, Oliveira and Fernandes (2009) simulation of protanopia, deuteranopia and tritanopia at full severity, and measured in OKLab. In all four views (normal and the three simulations) every ramp gets darker at every step, and neighbouring steps differ by at least 0.04 in lightness. A layer is shown alone, so only the order within a ramp has to survive, and it does.

**Badges layer.** One colour per badge. Nineteen colours cannot all stay distinct under colour-blindness (the same check finds pairs that merge, for example Knowledge Suburb and Commuter Belt), so colour is never the only signal: every seat hex carries the badge's icon from 14 px hexes up (0.5 × hex width, in `ink` or `#fff7e6` by the rule above), the legend lists icon, colour and name together, and choosing a badge in the legend dims every other badge to `neutral`. There is no fade by population on this layer.

| Badge | Colour | Icon | | Badge | Colour | Icon |
|---|---|---|---|---|---|---|
| FIFO Outpost | `#8c2f1b` | `fifo` | | Tourism Coast | `#e8866a` | `tourism` |
| Mining Hub | `#cf5a33` | `mine` | | Retirement Coast | `#f2bfa6` | `retirement` |
| Powerhouse | `#e2ab45` | `power` | | Boomtown | `#a8468a` | `boomtown` |
| Renewable Powerhouse | `#e2ab45` | `renewable` | | Commuter Belt | `#cba6c8` | `commuter` |
| Ag Heartland | `#86a548` | `food` | | Inner City | `#6c675d` | `inner_city` |
| Finance District | `#1f4e79` | `finance` | | Suburbia | `#a39c8b` | `suburbia` |
| Government Town | `#5b6aa8` | `government` | | Regional City | `#bfb7a1` | `regional_city` |
| Science Campus | `#2f8ea0` | `science` | | Country Shire | `#d6cdb5` | `shire` |
| Knowledge Suburb | `#86bccb` | `knowledge` | | Remote Country | `#e8e0cb` | `remote` |
| Factory Belt | `#75553a` | `production` | | | | |
| Freight Hub | `#a98a66` | `freight` | | | | |

The five fallback badges are pale neutrals on purpose: a fallback covers the big empty regions, and it should recede.

### 2.3 Interface colours

| Token | Value | Use |
|---|---|---|
| `panel` | `#f5eedd` | The panel, the legend, banners, every card |
| `ink` | `#1c1a17` | Text, structural rules, filled buttons |
| `muted` | `#6b6355` | Secondary text: periods, units, comparisons |
| `rule` | `#d6ccb4` | 1 px lines between rows |
| `track` | `#e6dcc4` | The empty part of a percentile track; the source note's ground |
| `pip` and `seal` | `#cf5a33` | Yield pips, the filled part of a track, the seal behind the badge icon |
| `seal-ink` | `#fff7e6` | The icon on the seal |
| `accent` | `#e2ab45` | The active layer's edge, the enlargement chip, the 3 px left edge of an open source note |
| `accent-ink` | `#b3401f` | Text links inside the panel ("Why this badge"), and the wonder icons in its list |
| `good` | `#2c6650` | The tick beside a passed badge condition. A failed condition is `ink` with a cross: no red |
| `chrome` | `#0b2f39` | Top bar and layer rail |
| `chrome-ink` | `#f5eedd` | Text on them |
| `chrome-rule` | `rgba(245,238,221,.28)` | Their edges; the search field's border |
| `active` | `rgba(226,171,69,.17)` | Ground of the active layer in the rail |
| `hover` | `rgba(245,238,221,.07)` | Ground of a rail row under the pointer |
| `field` | `rgba(245,238,221,.08)` | Ground of the search field |

Contrast, by the WCAG formula: `ink` on `panel` 15:1; `muted` on `panel` 5.1:1; `accent-ink` on `panel` 5.0:1; `chrome-ink` on `chrome` 12:1; `seaInk` on `sea` 10:1; `seal-ink` on `seal` 3.8:1, which is used for the icon only, never for text.

### 2.4 Type

System fonts only: the build makes no network calls, and nothing is copied from another product's typeface.

| Token | Stack |
|---|---|
| `font-display` | `Bahnschrift, "Avenir Next Condensed", "DIN Condensed", "Roboto Condensed", sans-serif-condensed, "Arial Narrow", sans-serif`, with `font-stretch` 78% to 84% so Bahnschrift narrows on Windows |
| `font-text` | `Bahnschrift, "Avenir Next", "Segoe UI", Roboto, system-ui, sans-serif` |

Set `font-variant-numeric: tabular-nums` on the body. Capitals in `font-display` are letter-spaced 0.08em to 0.1em.

| Text | Font | Size and line | Weight | Notes |
|---|---|---|---|---|
| Region name (panel) | display | 30 / 1.08; phone 24 | 700 | Capitals, 0.02em, stretch 80% |
| Badge name | display | 20 / 1.1; phone 17 | 700 | Capitals, 0.04em |
| Yield number | display | 27 / 1; phone 23 | 700 | |
| Group heading, eyebrow | display | 11 and 10.5 | 700 and 400 | Capitals, 0.09em |
| Body | text | 14 / 1.4 | 400 | |
| Metric row: name, value | text | 13 and 15 | 400 and 700 | |
| Small print | text | 11 / 1.35 | 400 | Periods, comparisons, sources, trait chips |
| Places inside the region | text | 13 | 400 | `muted` |
| Yield name; real figure under a yield | display; text | 10; 10.5 / 1.15 | 400 | The name in capitals, 0.02em |
| City label (map) | display | 13; national zoom 11.5 | 700 | Capitals, 0.08em |
| Banner (map) | display | 10.5; national zoom 9.5 | 600 | Capitals, 0.08em |
| Name inside a hex (map) | display | 0.152 × hex width, held between 8.5 and 11.5; lines 1.08 apart | 600 | Mixed case, 0.02em, up to three lines |
| Enlargement chip | display | The label's size less 1 | 700 | 0.02em |
| Inset hex name (map) | display | 11.5; below `s` = 14, 9.5 | 600 | Capitals, 0.08em, `seaInk` |
| Island and inset notes (map) | display, oblique | 10.5 to 11 | 400 | `seaInkSoft` |
| Share card | display | name 78 / 0.94; badge 38; yield 50 | 700 | §7 |

Canvas text can go as small as 8.5 px because the canvas is not the accessible path: search, the panel and `/regions` carry every name and number (PLAN §11.1). No HTML text is smaller than 10 px.

### 2.5 Shape and space

- Radius 3 px everywhere; 99 px on trait chips and layer chips; 12 px on the top corners of the phone sheet.
- Structural rules are 2 px `ink`: card edges, the line under the region name, group headings. Row rules are 1 px `rule`.
- Shadow: `4px 4px 0 rgba(8,30,37,.55)` on the cards that float over the map: the legend, the zoom buttons, the phone's pill and layer chips. Banners drawn on the canvas have none. The phone sheet uses `0 -8px 24px rgba(0,0,0,.22)`, the one soft shadow.
- Space is in steps of 4 px. Panel padding is 20 px (16 on a phone); a group starts 16 px below the last.

### 2.6 Icons

Our own drawings, in `design/icons.svg`. A 24 px grid, 1.8 px stroke, round caps and joins, no fill, drawn in the current text colour. Three are solid instead: `wonder`, `power`, `fifo`. New icons follow the same rules: one idea, readable at 14 px, no perspective, no shading.

| Use | Icons |
|---|---|
| Layers and yields | `terrain` `gold` `food` `production` `science` `housing` `hazard` `population` `badges` |
| Facilities | `mine` `power` `campus` `research` |
| Wonders | `wonder` (natural), `wonder_built` (built and cultural) |
| Badges | The table in §2.2 |
| Actions | `compare` `share` |

- **Seal**: the badge's icon in `seal-ink` on a pointy-top hexagon filled `seal`, 52 × 58 px in the panel (40 × 45 on a phone, 76 × 86 on the share card).
- **Marker**: a facility or wonder on the map is a circle of diameter `d` = 15 px (0.3 × hex width if that is smaller), `panel` fill with a 1 px `ink` edge and the icon in `ink` at 0.7 × `d`. A wonder's marker is reversed: `ink` fill, `panel` icon. Markers sit in a row centred 0.27 × hex width below the hex's centre, `d` + 2 px apart, at most three, then "+n".
- A wonder that is a sacred site gets the `wonder` marker and nothing else: no activity icon, no photograph ([ADR-0009](decisions/0009-tone-guardrails.md)).

### 2.7 Motion

| Token | Value | Use |
|---|---|---|
| `ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Everything below |
| `sheet` | 240 ms | The phone sheet changing height |
| `rise` | 280 ms, 8 px upward, opacity 0 to 1 | The panel's sections when a region opens: head at 0, badge at 40 ms, the next two at 80 ms, the rest at 120 ms |
| `layer` | 180 ms cross-fade | Changing layer |
| `zoom-step` | 200 ms | The + and − buttons, and double-tap |
| `fly` | 600 ms | A search result: the region is selected and the map travels to it (§5.8). A region's address opened cold is a cut |
| `settle` | 120 ms after a gesture ends | The base canvas redraws sharp (PLAN §11.2) |

The selection outline and the hover outline appear at once. Numbers never count up. Nothing loops or pulses. Under `prefers-reduced-motion: reduce` every duration is 0 and `fly` is a cut.

## 3. The map

### 3.1 Zoom tiers

`s` is the drawn hex width in CSS pixels.

| Tier | When | Names drawn |
|---|---|---|
| National | `s` < 14 | A city label for each of the twelve cities; then banners for up to 22 other regions |
| State | 14 ≤ `s` < 44 | The twelve city labels; banners for up to 90 other regions; island names |
| City | `s` ≥ 44 | Every region: the name inside the hex for a region of one or two hexes, a banner for the rest; markers; island names |

The map never zooms out past the whole grid with its inset hexes (hexes of 5 to 6 px on a 1,440 px desktop and about 2.5 px on a phone), nor in past `s` = 90. The twelve cities are the eleven enlarged cities and Darwin.

### 3.2 Order of drawing

Sea; sea dots; coast-ring cells; land fills; settlement cores; terrain glyphs; territory borders; coast edges between landmasses; coastline; state borders; inset hexes with their rings; selection; markers; labels. Selection sits under labels so a name is never cut by it.

### 3.3 Terrain view

- Fill each land hex as §2.1 says: class, feature, shade, grain.
- **Settlement core.** On top of the fill, draw a smaller hexagon in `lights` at opacity `0.88 × clamp((log10(people in the hex + 1) − 3.3) ÷ 1.9, 0, 1)`: nothing below 2,000 people, full from 160,000. Its width is 0.7 of the hex (0.86 at national zoom). Skip it below opacity 0.04. This is how cities show on the terrain view: a district reads as a lit hex with a rim of its terrain. Where the core's opacity is above 0.37, draw no terrain glyph.
- Glyphs appear from `s` = 20.
- The settlement core is not drawn on any data layer.

### 3.4 Borders

| Line | Colour | Width |
|---|---|---|
| Between territories | `territory` | 0.035 × `s`, held between 0.5 and 1.3 px; not drawn below `s` = 3.5, so a desktop shows territories at national zoom and a phone does not |
| Between states | `state` | 0.08 × `s`, between 1.1 and 2.6 px |
| Coastline | `coast` | 0.05 × `s`, between 0.8 and 2 px |
| Coast edge between two landmasses | `sea` | 0.16 × `s`, between 1.5 and 6 px: a channel of sea |
| Selection | `selectCase` then `select` | 0.16 × `s` (4 to 8 px), then 0.085 × `s` (2 to 4.2 px), round joins, on the territory's outer edge only |

Hover draws the territory's outer edge once in `select` at half the selection width. Keyboard focus is the same as selection.

### 3.5 Names

- **Banner.** The region's name in capitals on a `panel` plate with a 1.5 px `ink` edge, 6 px of padding each side, height = text size + 8 px. A name's **box**, for placing, is its plate plus 3 px on every side, and its pointer. A pointer 10 px wide and 6 px tall joins it to the seat hex. The plate's foot is 0.62 × `s` + 3 px above the seat hex's centre; at city zoom, 0.3 × `s`.
- **City label.** The same plate reversed (`ink` ground, `panel` text), carrying the city's short name: Sydney, Melbourne, Brisbane, Perth, Adelaide, Canberra, Hobart, Darwin, Gold Coast, Sunshine Coast, Newcastle, Wollongong. It is centred on the city's hexes, with its foot 0.7 × `s` + 4 px above the centre of their top row. An enlarged city's label ends with the **enlargement chip** (§6): 5 px after the name, 2 px inside the plate's top and bottom and 3 px inside its right edge, its text 3.5 px in from each side of the chip.
- **Name inside the hex.** At city zoom a region of one or two hexes has no plate: its name is written inside its seat hex, centred, broken at spaces only (PHASES 4.2c, ruling 4), in at most three lines no wider than 0.84 × `s`. It moves up by 0.11 × `s` when the hex has markers. Its colour follows §2.2. Most such regions are districts.
- **Island name.** Oblique, `seaInkSoft`, centred under the landmass, its top 0.75 × `s` below the centre of the landmass's lowest row. The names are the fifteen landmass names in `grid.v1`, less the mainland and Tasmania.
- **Placing.** City labels first, the most populous city first, then banners by population, largest first. A city label is dropped only when its box overlaps a box already placed; if it would come within 6 px of the map's edge it is moved inside and loses its pointer. A banner is dropped when its box comes within 16 px of a box already placed at national zoom, or 4 px at state zoom, and when its box would come within 4 px of the map's edge.

### 3.6 Legend and controls

- The legend is a card at the bottom left of the map (desktop). Terrain: six class swatches, then forest, hills and mountains, salt lake, and "Where people live". Data layer: the yield's name, quantity and period; the ten-step ramp; the lowest and highest values under its ends; a 2 px tick at the middle marked with the median region's figure (amended 2026-12-06, PHASES 6.3a-1); one line of small print naming the source and saying that colour fades where few people live.
- The legend ends with the on-map note (§6): its first line, then in small print all eleven enlarged cities with their factors and "Darwin is drawn at about true size".
- The Hazards layer has three choices. They sit at the top of the legend card as three buttons in a row, the chosen one `ink`: Cyclones, Black Summer, Declared disasters. The small print under Black Summer says that fire north of 20°S is left out, because there the same source maps the yearly burning of the savanna. The card is 318 px wide and 14 px from the map's edges.
- Desktop (§8): a layer rail 172 px wide at the left, one row per layer with icon, name and its number key; the active row has a 4 px `accent` edge. Zoom buttons at the bottom right. "Data & Sources" at the foot of the rail.
- Phone: the layers are a row of chips under the search field, scrolling sideways; the active chip is `ink` and is always in view. Where chips lie beyond an edge of the row they fade out there, beside a 30 px round arrow button in the chips' own style that scrolls the row. The legend shrinks to one pill above the sheet: a strip of the layer's colours and the first line of the on-map note. Tapping the strip opens the full legend as a card above the pill; the strip again, a tap on the map, or the card's close button puts it away, and dragging or pinching the map leaves it open. Tapping the note opens "Where the map bends the truth". At the sheet's full height the pill is hidden. There are no zoom buttons.
- Compact (§8): the phone's chips and pill, and the desktop's zoom buttons.
- Zoom buttons are 34 px square and each press changes `s` by a factor of 1.5.
- The intro line: a card at the map's top left, in every layout, holding one sentence that says what OzCiv is and what to do, and a close button. It shows while no region is selected, until the visitor closes it or selects a region, and comes back when the page is next loaded. Nothing is stored in the browser. (added 2026-12-06, PHASES 6.3a-6)
- Whole map: a link at the map's bottom right, above the zoom buttons, or above the pill where there are none, shown whenever the address names a region or a view. It clears the selection and flies to the national view. (added 2026-12-06, PHASES 6.3a-6)

### 3.7 Small measures

Glyph shapes, in hex widths from the hex's centre, x to the right and y downwards:

| Glyph | Shape |
|---|---|
| Mountains | Two solid triangles: (−0.27, 0.17) (−0.06, −0.20) (0.13, 0.17), and (0.04, 0.17) (0.18, −0.07) (0.31, 0.17). The alpine cap is (−0.06, −0.20) (−0.135, −0.07) (−0.06, −0.10) (0.005, −0.07) |
| Hills | Two solid half-ellipses standing on y = 0.17: one centred at x = −0.10 with radii 0.20 across and 0.20 up, one at x = 0.15 with radii 0.16 and 0.13 |
| Forest | Three solid triangles, each 0.20 wide and 0.24 tall, with the middle of each base at (−0.19, 0.15), (0.17, 0.15) and (−0.01, −0.03) |
| Salt lake | Three level dashes starting at (−0.20, −0.12), (0.06, −0.02) and (−0.14, 0.10), of lengths 0.20, 0.20 and 0.24; width 0.03 × `s`, at least 1 px |

- Yield pips are 3 × 7 px, 1 px apart (5 × 10 px and 2 px on the share card). An empty pip is `rule`.
- The inset hex's name sits 4 px under its ring; the two oblique lines follow at 19 px and 33 px under the ring.

## 4. Terrain

Terrain is the board, not a metric. It never appears in the panel.

### 4.1 Classes and features

Each land hex and each inset hex has exactly one **terrain class** and any of four **terrain features**. In `terrain.v1.json` (PLAN §7; the readiness pass of 2026-11-29 moved terrain out of `hexes.v1.json`): `terrain` is the class index 0 to 5, and −1 on coast-ring cells and sea wonders; `feature` is a sum of bits, and 0 on those cells.

Session 3.1f computes terrain for the 11,329 land hexes of `grid.v1`, keyed by hex id. (This document was written when that work was part of session 3.1b.) It does not handle inset hexes: the session 3.3 export writes theirs from the table in §4.3, by region code.

| `terrain` | Class | Rule |
|---|---|---|
| 5 | Alpine | High ground at or above 1,500 m; where the hex's centre is south of latitude 40°S (Tasmania), at or above 1,200 m. Tested first: it replaces the climate class |
| 0 | Desert | Climate class Desert |
| 1 | Grassland | Climate class Grassland |
| 2 | Tropical | Climate class Tropical or Equatorial |
| 3 | Subtropical | Climate class Subtropical |
| 4 | Temperate | Climate class Temperate |

| Bit | Feature | Rule |
|---|---|---|
| 1 | Forest | Forest share at least 0.35 |
| 2 | Hills | Relief at least 200 m and under 500 m |
| 4 | Mountains | Relief at least 500 m. A hex never has both hills and mountains |
| 8 | Salt lake | Mean elevation at or below −5 m. Such a hex has no other feature |

### 4.2 The measures

**Which cells count for a hex.** For each of the three sources below, take the source's grid cells whose centres lie inside the hex and inside true land (the union of the seated regions' polygons, PHASES 2.1 ruling 5). Transform cell centres to EPSG:9473 as points and assign them with `hexmath.to_hex`. Never resample a raster. A **displaced hex** is measured where its region truly is (PLAN §6.4): in place of the hex, use a hexagon of the same size and orientation centred on the centroid of its region's true polygon, or on the polygon's `representative_point()` if the centroid falls outside it. Take the centroid in EPSG:9473. This hexagon is off the lattice, so test each cell's centre against it directly: `hexmath.to_hex` on coordinates measured from the hexagon's centre, with no origin offset, returns (0, 0) for the cells inside. The footprint stays one hex wide because relief depends on the size of the area measured, and the thresholds were set at that size.

If a hex has no cell from a source, use the one cell of that source that has a value and whose centre is nearest the centre of the hexagon being measured. On the frozen grid that never happens for elevation: every hexagon has at least 34 cells.

**Elevation** (source B9): NOAA ETOPO 2022 at 60 arc-seconds, the surface elevation grid (`ETOPO_2022_v1_60s_N90W180_surface`), by OPeNDAP subset from NCEI; rows 2700 to 4860 and columns 17520 to 20100 cover 45°S to 9°S and 112°E to 155°E. Over the hex's cells:

- `high ground` = the 95th percentile of elevation.
- `relief` = the 95th percentile minus the 5th.
- `mean elevation` = the mean.

Percentiles use linear interpolation (NumPy's default).

**Climate class** (source B9): the Bureau of Meteorology's Köppen climate classification grid for 1991–2020 (product IDCJCM0006). The grid's six major classes are Equatorial, Tropical, Subtropical, Desert, Grassland and Temperate. Give each cell the terrain class of its major class (Equatorial and Tropical are both tropical), then take the terrain class with the largest number of the hex's cells. A tie goes to the lower `terrain` index. Cells with no value are ignored. The grid's cells are 0.05° of latitude and longitude, about 5 km (read from the file on 2026-11-30). A land hex has about 25 of them, and on a rough run five land hexes had none, so the nearest-cell rule above applies to a handful of coastal hexes.

**Forest share** (source B9): ABARES Forests of Australia (2023), the 100 m raster. A cell is **dense forest** when its `COVER_CODE` is 2 (open forest), 3 (closed forest) or 4 (plantation), or its `FOR_TYPE` is "Rainforest". Woodland (`COVER_CODE` 1) does not count: it is what the tropical and grassland colours already show. Forest share = dense-forest cells ÷ all cells whose `VALUE` is in the attribute table, non-forest land included. The attribute table (`aus_for23_attributes.csv`) gives each `VALUE` its `COVER_CODE`, its `FOR_TYPE` and its `COUNT` of cells nationally.

### 4.3 The four inset hexes

No source above covers them all, so they are set by hand:

| Region | Class | Features | Why |
|---|---|---|---|
| 90101 Christmas Island | Tropical | Forest | Most of the island is rainforest |
| 90102 Cocos (Keeling) Islands | Tropical | none | Low coral atolls |
| 10803 Lord Howe Island | Subtropical | Forest, mountains | Mount Gower rises 875 m from the sea; most of the island is forested |
| 90104 Norfolk Island | Subtropical | none | Farmland and pine; the highest point is about 320 m |

### 4.4 What was measured, and the checks session 3.1f runs

The elevation rules were calibrated in session 4.1 on the real ETOPO subset and the frozen grid. Every land hex has at least 34 elevation cells; the median is 219.

| Result on the frozen grid, by the rules above | Hexes |
|---|---|
| Alpine | 18: twelve in the Snowy Mountains and Victorian Alps, six in Tasmania |
| Mountains | 198 (1.7%), 8 of them displaced hexes. They lie in the south-east highlands, the northern NSW ranges, Tasmania and Queensland's ranges, with four in the Flinders Ranges |
| Hills | 863 (7.6%), 54 of them displaced hexes. They include the Kimberley, the Pilbara, the Flinders Ranges and the MacDonnell Ranges |
| Salt lake | 15, all Kati Thanda–Lake Eyre, about 10,200 km² against the lake's true 9,700 km² |

Australia's other large salt lakes sit above sea level, so this rule does not draw them. Drawing Lake Torrens or Lake Gairdner would need a lake-outline source, which is a new source and Renzo's call; version 1 does without.

Session 3.1f computes terrain and then checks it. A check that fails means the method or the file differs: stop and hand off.

1. **Elevation:** over all land hexes, 17 to 19 alpine and 14 to 16 salt lake (session 4.1 measured 18 and 15; the readiness pass of 2026-11-28 allowed one either way, because that session's exact handling of cell centres was not recorded), and within 2% of 198 mountains and 863 hills. Among the 187 displaced hexes alone, 5 to 11 mountains and 45 to 63 hills. (Session 4.1 measured 8 and 54. Measuring displaced hexes where they are drawn gives 22 and 103, so this part fails if the displaced-hex rule was skipped.)
2. **Climate, share of land hexes** (alpine hexes counted under their climate class): Desert 30–50%, Grassland 20–40%, Tropical 8–20%, Subtropical 3–12%, Temperate 6–16%. And the land hex whose centre is nearest each place in the table below has the class given.
3. **Climate, the file** (re-ruled on 2026-11-30, after the two grids were placed and read): use the "major zones" grid, `koppen_major_AGCDv2_1991-2020.nc`. Every cell with a value must be 0, 1, 2, 3, 4 or 5, and they mean: 0 Equatorial, 1 Tropical, 2 Subtropical, 3 Desert, 4 Grassland, 5 Temperate. As a second test, the "minor zones" grid, `koppen_minor_AGCDv2_1991-2020.nc`, must have a value in exactly the same cells, and each major code must hold only minor codes of its own block: 3 holds 0 to 9, 4 holds 10 to 19, 0 holds 20 to 22, 1 holds 23 to 25, 2 holds 26 to 29, and 5 holds 30 to 49. (Found: 0–3, 10–14, 22, 23–25, 26–29, and nine codes from 30 to 42.) If a value is outside 0 to 5, if the two grids disagree, or if check 2 fails, stop.

   The files carry no legend. The six meanings were read from the grid itself at fourteen known places, and a rough run of check 2 with them passed every range and every place in the table below. The Bureau's own legend file, `legend-mapping.csv` on the page the grids come from, was not read. Before the grids were seen, this check expected the Bureau's older index groups (1–9 Temperate to 41–42 Equatorial); the grids do not use them.
4. **Forest, the table:** the attribute table must have the columns `VALUE`, `COUNT`, `FOR_TYPE` and `COVER_CODE`, and by its `COUNT` column dense-forest cells must come to between 4.5% and 5.5% of all cells. (The 2023 table gives 5.0%: 38.6 million of 768.9 million one-hectare cells.)
5. **Forest, the map:** between 3% and 10% of land hexes are forest, and the places in the table below come out as given. The 0.35 threshold was set from the national figures in check 4, not from the raster, so this is the check most likely to need a Fable look.

| Place | Longitude, latitude | Climate class | Forest |
|---|---|---|---|
| Coober Pedy | 134.75, −29.01 | Desert | no |
| Birdsville | 139.35, −25.90 | Desert | no |
| Longreach | 144.25, −23.44 | Grassland | no |
| Charleville | 146.25, −26.40 | Grassland | no |
| Darwin | 130.84, −12.46 | Tropical | not checked |
| Cairns | 145.77, −16.92 | Tropical | not checked |
| Brisbane | 153.03, −27.47 | Subtropical | not checked |
| Canberra | 149.13, −35.28 | Temperate | not checked |
| Melbourne | 144.96, −37.81 | Temperate | not checked |
| Hobart | 147.33, −42.88 | Temperate | not checked |
| Pemberton, WA | 116.03, −34.45 | not checked | yes |
| The Tarkine, Tasmania | 145.30, −41.40 | not checked | yes |
| Cape Tribulation, the Daintree | 145.40, −16.20 | not checked | yes |

The classes in this table are what the Bureau's published map and general knowledge of these places say. They were not read from the grid.

## 5. The inspect panel

### 5.1 Who opens it, and when

A visitor arrives from a post, usually on a phone, and taps the place they live or a place they have heard of. In the first second they want to know **what this place is** and whether they recognise it. Next, **what it is known for**. Then **how it compares**. Only someone who has got that far wants the table. So the panel answers those three questions before it shows a single metric, and every answer carries its real figure.

### 5.2 First: visible without scrolling

In this order:

1. **Where**: state or territory, then the city if the region is in one. Eyebrow capitals.
2. **Name**, then the **places inside it** (`aka`, up to three).
3. **Badge**: the seal, the badge's name, and one sentence giving the figure that earned it, built from the badge's first condition. "Finance is 21% of the jobs here: 5.8 times the national share." A press on the badge opens its source note: the name and period of each figure in the sentence and under "Why this badge", and their sources (added 2026-12-04; PHASES 5.3a).
4. **Why this badge**: every condition with its threshold, the region's value and a tick or cross, then the runner-up. Open on desktop; one tap away on a phone. It sits directly under the badge because it is the first thing a sceptic checks.
5. **Traits**, up to three, as outlined chips.
6. **The six yields**, in one strip: Gold, Food, Production, Science, Housing, Hazard. Each cell has its icon, name, the number from 1 to 10, ten pips, and the real figure with its unit underneath. One line of small print says what a yield is and that for Housing and Hazard 10 means the most pressure. A press on a yield opens its source note, which begins with the figure's name and period (the period: added 2026-12-04; PHASES 5.3a).

In the strip, each cell's content starts at the top of its cell, so the six icons, names, numbers, pips and figures line up across it; a shorter caption leaves its spare room underneath. (Added 2026-12-06; PHASES 6.3a-4.)

A region of under 100 people carries one line of small print above its yields, saying that its figures describe a handful of people. On such a region the yields may start one line lower than §5.5 and §5.6 say. (Added 2026-12-06; PHASES 6.3a-1.)

### 5.3 Second: by scrolling

7. **Metrics**, in seven groups in this order: People, Money, Housing, Work, Knowledge, Resources, Hazards. PLAN §8.2 lists what is in each. People comes first to orient; Money and Housing next because they are what visitors came to compare.
   - A row is: name and period; the value; a **percentile track**; then the region's **standing** on the left, "higher than N% of 340 regions", and "median region X" on the right (amended 2026-12-06, PHASES 6.3a-1). The standing counts the regions with a lower value among the regions that have one. It reads "the highest of 340 regions" only when no region is higher, and "the lowest" only when none is lower; where others share the value it reads "equal highest with 2 other regions" or "equal lowest with 274 other regions". (Amended 2026-12-01: this section first gave "the highest" from 99.5% and "the lowest" under 0.5%, which on 340 regions calls the second lowest "the lowest". The rule is PHASES 5.1a, ruling 2.)
   - The track is 5 px high, `track` ground, filled in `pip` to the region's standing, with a 2 px `ink` tick fixed at the middle: the median region's figure (amended 2026-12-06, PHASES 6.3a-1). A value equal to the median is filled exactly to the tick, so left of the tick always means below the median, also where half the regions share one value.
   - Tapping a row opens its **source note** under it: publisher and dataset, table, where the count is taken (where people live, or where the jobs are), licence, and a link into Receipts.
   - Top industries is one row of text: three industries, each with its share of local jobs and its location quotient written as "2.9× national".
   - Which 28 metrics the groups hold, and each one's number format, are PHASES 5.1a, rulings 3 and 4.
8. **On this map**: the region's own distortion (§6), and a last line of small print naming the source of its true area.
9. **Nearest wonders**, three, with distances, and "in this region" where the wonder is inside it; then small print saying how the distance is measured and whose the list and the coordinates are.
10. **Close**, **Compare** and **Share**: three icon buttons of 36 × 36 px beside the name on every screen. Close is there because a tablet and a phone have no `Esc`. The desktop and compact layouts also have a fixed footer with Compare and Copy link as full buttons.

### 5.4 Never

- A number without its period, or without its source one tap away. The period is beside the number, or in the source note that one press opens; that note names the publisher and the dataset. (Amended 2026-12-04, PHASES 5.3: this line first read as if every period had to be beside its number, which six yields and a badge's sentence have no room for; and as built, their notes named no period at all. The share cards are pictures of the page and carry no periods: PHASES 5.3a, ruling 10.) A yield without the real figure beside it ([ADR-0007](decisions/0007-explainable-scoring.md)).
- Zero, a dash alone or a blank for a missing value. Write "no data" and why (table below).
- An overall score, a ranking of regions, or "best" and "worst". Each metric is compared with its own median region's figure and nothing else (amended 2026-12-06, PHASES 6.3a-1).
- The Indigenous population share as a layer, a ranking, a percentile, a badge or a trait. It is one row in People: the share, its period and its source, with no track and no comparison ([ADR-0009](decisions/0009-tone-guardrails.md)).
- Green for good and red for bad. Whether a higher number is better depends on who is reading. Tracks and pips are one ink.
- A different value for one hex of a territory. A region's metrics belong to the whole region; tapping any of its hexes opens the same panel.
- Terrain. It is per hex and it is not a metric.
- A modelled or interpolated number without the word "estimate" beside it.
- Activity icons or photographs for a sacred site.
- Sign-up prompts, cookie banners, share buttons above the content, numbers that count up, anything that loops.

| Metric flag | The row shows |
|---|---|
| `not_published` | "no data" in `muted`, and "not published for this region" where the comparison would be |
| `low_count` | "no data", and "too few people here for a rate" |
| `estimate` | The value, then an outlined chip "estimate" |
| `aggregated_from_sa2` | The value, then an outlined chip "summed from smaller areas" |
| `not_applicable` | "not applicable", and why: for the renewable share of a region with no power station, "no power station here" |

"no data" and "not applicable" are both in `muted`, whatever the flag (ruled 2026-12-02).

A yield with no value shows an en dash for the number, ten empty pips and "no data".

### 5.5 Desktop and compact

The panel is a column 404 px wide at the right, full height, `panel` ground with a 2 px `ink` edge. It is there only while a region is selected; `Esc`, a click on the sea or its Close button closes it and the map takes the width. Its body scrolls; its head (the where-line, the name, the places inside it and the Close button) and the footer with Compare and Copy link do not (the head: ruled 2026-12-02, so the Close button is always in reach). At 1,440 × 900 everything in §5.2 is visible without scrolling.

The panel lies over the map; the map does not change size (amended 2026-12-01; PHASES §7, shared rulings 3 and 4). The tile the visitor clicked stays where it is unless the panel would cover it; then the map pans, at the same zoom, to bring it to the middle of the map that is left. The zoom buttons, and in the compact layout the pill and the chips, keep clear of the panel.

### 5.6 Phone

The panel is a bottom sheet with three heights. Dragging the grabber, or tapping it, moves between them; the map stays live above it. The sheet's body scrolls at half and at full. The Close button is in its head at every height.

| Height | Size | Shows |
|---|---|---|
| Peek | 184 px | Where, name, places inside it, and the badge with its sentence |
| Half | 52% of the screen | All of §5.2, with "Why this badge" closed. On a short phone the line of small print under the yields may be under the fold; the yields and their figures are not (amended 2026-12-04, PHASES 5.3) |
| Full | 92% of the screen | Everything, scrolling |

Tapping a tile opens the sheet at half. The peek has no yields: a yield must have its real figure beside it, and six of those do not fit in a peek. (PLAN §11.1 had asked for four yields there.) When the sheet settles at a height, the tile the visitor tapped is brought to the middle of the map that is left, if the sheet would cover it. (Amended 2026-12-01: this section first re-centred the tile on every change of height.)

The pill sits above the sheet at the peek and at half. One thing is open over a phone's map at a time: opening the pill's legend card puts the sheet at the peek, and raising the sheet closes the card.

A phone held sideways gets no sheet (ruled 2026-12-02; PHASES 5.1c, ruling 13). Its window is wide and very short (888 × 378 px on a large iPhone), and a sheet would hide the map. In a sideways window the panel is at the right, as in §5.5, 344 px wide, under the phone's top bar; the chips and the pill end at its left edge. The pill's legend card is never taller than the room under the layer chips: where its content is taller, the heading and the Close button stay and the rest scrolls inside the card (added 2026-12-04; PHASES 5.3c).

### 5.7 Compare

As PLAN §11.1: each metric becomes one percentile track with three marks. The median region's figure is the fixed 2 px tick (amended 2026-12-06, PHASES 6.3a-1); tile A is an `ink` diamond and tile B a `pip` diamond, each 9 px across and centred on the track. Raw values are printed at the right, A over B. The two names head the panel in the same two colours.

Written out on 2026-12-01 (PHASES 5.1e):

- **Picking.** Compare (the `c` key, the head's button, the footer's button) asks for a second tile. The panel shows "Pick a second tile on the map, or search for one." and a Cancel button; on a phone the sheet drops to the peek so the map is free. The next tile clicked, tapped or found by search is B.
- **The compare view** takes the panel's place. Its head names A and B, each with its letter, its diamond, its where-line and its badge's name: the letters and the order carry the meaning, so it never rests on colour. Both names are `ink`; only the diamonds take the two colours. Then the six yields as a small table, a column for each region; a yield's name there opens its source note under the table (added 2026-12-04; PHASES 5.3a). Then the seven groups: each row is the metric's name and period, the track with its tick and two diamonds, "median region X" (amended 2026-12-06, PHASES 6.3a-1), and the two values at the right, A's over B's. No standing sentences. A region with no value has no diamond and reads "no data".
- **Left out of it:** the Indigenous population share, which is never compared (§5.4); "On this map"; nearest wonders.
- **On the map** B's territory has the selection outline in `pip` over the same `selectCase`.
- **It closes** by its own Close compare button, by `c`, by `Esc` or by a click on the sea, back to A's panel. Clicking another tile makes it the new B.
- The address carries B as `vs`.

### 5.8 Search

Written on 2026-12-01 (PHASES 5.1d). The field is in the top bar on every layout: "Search a place: try Byron".

- **It finds** a region by its name, by one of the places inside it, or by a wonder in it. A match starts at the beginning of a word. A region's own name comes before a place inside it, and that before a wonder; within each, the more populous region is first. The list shows eight.
- **The list** is a `panel` card under the field with a 2 px `ink` edge and the cards' shadow. A result is at least 44 px high: the region's name, then its where-line, with the place that matched before it ("Byron Bay · New South Wales"). With nothing found it says so, and says what search knows: 340 regions, the places listed inside them, and the wonders.
- **Choosing** a result selects the region, opens the panel and flies the map to it.
- **On a phone** the field's text is 16 px, so an iPhone does not zoom the page when it takes the focus. A tap on the map puts the list away; so does a Clear button in the field.

## 6. Where the map admits its distortion

The map draws eleven cities larger than life, and it says so in four places. All four are built from the same list of enlarged cities ([ADR-0012](decisions/0012-hex-width-and-grid-freeze.md)).

1. **On the city itself: the enlargement chip.** At national and state zoom every enlarged city's label ends in a chip, `accent` ground and `ink` text: "×2.6". Darwin's label has no chip. The distortion is disclosed exactly where it is. In running text (the on-map note, the share card) the same mark is an outlined box in the text's own colour, with a 1.5 px edge (2 px on the share card), so it never competes with the map.
2. **In the legend: the on-map note.** It closes the legend, always visible on desktop. Its first line changes with the view. When an enlarged city is in view past national zoom, it names the one nearest the middle of the map: "×2.6 Sydney is drawn 2.6 times its true area, so each district gets a tile. All 11 enlarged cities". Otherwise: "Eleven cities are drawn larger than life, so every region gets a tile. Where the map bends". Either link opens the next item. Under that line the note lists all eleven with their factors and says Darwin is drawn at about true size, as ADR-0012 requires. On a phone and in the compact layout the pill carries the first line, and the full list is in the legend card that the pill opens.
3. **In Receipts: "Where the map bends the truth"**, the second tab of the Data & Sources drawer. It has one paragraph, then a table of the eleven cities with regions, factor, and a pair of bars: true area in hexes (solid) over hexes drawn (outlined), on one scale. Then the other distortions, one sentence each: Darwin at about true size (0.9×); a tile can sit outside its true boundary (187 of the 340 regions do); regions beside an enlarged city are drawn smaller than life (Ipswich Hinterland: nine hexes of land, one hex drawn); a hex is the smallest thing the map can draw (Jervis Bay at ten times its area); nine islands of 200 km² or more are not drawn; the four inset hexes are not in their true positions. It ends with the caveats that are not about the grid: the 2021 lockdowns, a pointer to each source's own notes on the first tab, and a link to `DATA_AUDIT.md`. The mock shows the tab as a card over the map. (Amended 2026-12-01: the mock named Bondi and St Kilda as districts on the wrong side of a harbour. On the frozen grid Bondi's tile is level with North Sydney's, so the examples went, and the sentence gives the count the data shows. The sentences are PHASES 5.2a, ruling 4.)
4. **In the panel: "On this map"**, a block with a dashed `ink` edge, for every region. "Drawn as 1 hex of 679 km². Its true area is 25 km², so this tile is drawn 27 times its true size. It is one of 47 regions of Greater Sydney, which is drawn at 2.6× so each one gets a tile. This tile sits inside its true boundary." The region's own factor is hex count × 679 ÷ true area. When the factor is between 0.8 and 1.25 the block says "drawn at about its true size"; under 0.8, "drawn at 11% of its true size". (The sentences are PHASES 5.1a, ruling 11. "Regions", not "districts": a district is a region of one hex, and a city's regions are not all districts.) When any hex of the territory is displaced it says "This tile sits outside its true boundary" in place of the last sentence. It ends with the link to item 3.

### 6.1 Inset hexes

The four inset hexes stay on the lattice cells that `scripts/ozciv/grid/insets.json` names (Renzo, 2026-11-28). Each is framed the same way:

- The hex is drawn like any land hex: its terrain, a coastline, and it can be tapped, selected and coloured by a layer.
- A **dashed ring** in `frame` circles it at 1.75 hex widths, never less than 9 px: dashes 5 on, 4 off at 1.4 px, or 2.5 and 2.5 at 1 px below `s` = 14. A dashed line is the map-maker's sign for "not in position".
- Under the ring, from `s` = 5: the name in capitals in `seaInk`, shortened to "Christmas I", "Cocos (Keeling) Is", "Lord Howe I", "Norfolk I". From `s` = 14, two more lines, oblique in `seaInkSoft`: "not in its true place", then where it truly is: "truly 1,500 km north-west of the mainland" (Christmas Island), "truly 2,100 km north-west of the mainland" (Cocos), "truly 560 km east of Port Macquarie" (Lord Howe), "truly 1,400 km east of the mainland" (Norfolk).
- The ring has no fill and no box: the sea stays one sea.
- In the panel, "On this map" reads: "Drawn in open sea near the mainland, inside a dashed ring. It is not in its true place: it is truly 1,500 km north-west of the mainland."
- An inset region with little data shows "no data" rows like any other; it is not hidden.

### 6.2 Place names

**Gazetted names only** (Renzo, 2026-11-28; [ADR-0013](decisions/0013-visual-direction-and-place-names.md)). The map and the panel show a traditional name where it has official standing: it is the gazetted name, or one of the two names in a gazetted dual name. K'gari, truwana / Cape Barren Island, Uluru, Kati Thanda–Lake Eyre and Purnululu all qualify. Landmass names are written as gazetted, dual names in full. The wonders keep the names PLAN §10 gives them; session 3.1b checks each against the gazetteer when it builds the list. Where a wonder's gazetted name is a dual name, the map and the panel both use the PLAN §10 form, which is one of its two names. (Amended 2026-12-04, PHASES 5.3: this section first promised the gazetted name in full in the panel. The site files hold one name for a wonder; that name has official standing, which is what ADR-0013 asks.) Traditional names that are not gazetted, such as Zenadth Kes for the Torres Strait, are not shown in version 1. None of the four inset islands has a gazetted traditional name, so their labels are the ABS names.

## 7. The share card

`design/share-card.html`, 1,200 × 630 px, is the design of the share image generated for each region page.

- **Left, 668 px, `panel`**, with a 4 px `ink` edge on its right: the wordmark and "state · city" eyebrow; the region's name at 78 px (it may run to two lines); the places inside it; a 4 px rule; the seal with the badge's name and its sentence; and the six yields in a boxed strip at the bottom, each with its real figure.
- **Right, the map**: the terrain view at 46 px hexes, centred on the seat hex: fills with shade and grain, settlement cores, every border of §3.4, and the territory outlined as selected, at fixed widths of 11 px and 5.5 px so it survives being shrunk to a link preview. No names, glyphs, sea dots or markers: at preview size they are noise. For a territory wider than the space, zoom out until it fills at most 55% of the height.
- **Locator**: a `panel` card at the top right, 196 × 176 px with a 3 px `ink` edge, holding the whole country in flat `ink`. The region is marked in `pip` by a ring 17 px across with a 2.5 px line and a 5 px dot at its centre.
- **Foot of the map**: a `sea` strip with a 3 px `ink` rule above it. Left: the enlargement mark in its outlined form and "Sydney is drawn at 2.6 times its true size", only for a region in an enlarged city. Right: "Every number sourced" and the datasets behind the figures shown.
- The card states nothing the region page does not.

Added on 2026-12-01 ([ADR-0015](decisions/0015-region-addresses-and-share-images.md); PHASES 5.2c):

- **How it is made.** The site's build makes the picture, one for each region page. Its type is Roboto Condensed, bold for `font-display` text and regular for `font-text` text, from two font files kept in the repository for this alone: the generator cannot see system fonts.
- **The name's size** follows its length: 78 px up to 22 characters, 64 px up to 30, 52 px beyond.
- **The map** is centred on the middle of the box round the territory's hex centres (for a district, its seat hex), and a large territory is zoomed out until that box fits 55% of the map's width as well as of its height. An inset hex keeps its dashed ring.
- **The foot strip's right side** reads "Every number sourced" over "Sources on the region's page": the publishers' names do not fit. Each yield's figure has a short caption under it ("a week", "of jobs", "of 100", "to income", "disasters").
- **The home page's picture** has the same two halves. Left: the wordmark, "AUSTRALIA IN 11,329 HEXES" at 78 px and "340 regions. Every number sourced." Right: the whole map on the terrain view with state borders and coastline, and no locator. Foot strip: "Eleven cities are drawn larger than life." and "Every number sourced" over "Sources on every region's page". It was designed in words only; the fidelity pass looked at it on 2026-12-04, among the six cards Renzo reviewed, and it stands.

## 8. Layout

There are three layouts, chosen by the window's width alone.

**Desktop**, from 1,280 px wide: a top bar 52 px high (wordmark, search field up to 380 px, then About, All regions, Share); the layer rail at the left (§3.6); the map; the panel column when a region is selected. Legend at the bottom left of the map, zoom at the bottom right.

**Compact**, from 900 to 1,279 px wide: the desktop layout with the phone's controls over the map. The panel is the desktop panel column in every respect (§5.5): its sizes, its padding, "Why this badge" open. The top bar holds the wordmark, the search field and the menu button, and the menu opens the phone's list. There is no layer rail and no legend card: the layer chips sit 10 px under the top bar, and the pill sits 14 px from the map's foot, ending 62 px short of its right edge to leave room for the zoom buttons, which stay. Tapping the pill's strip opens the legend card above it, and it closes as on the phone (§3.6). The national view is fitted to the space between the chips and the pill (48 px at the top, 52 px at the foot).

**Phone**, up to 899 px wide: the map fills the screen. A 48 px bar at the top holds the wordmark's hexagon, the search field and a menu button. The menu opens a short list: About, All regions, Data & Sources, Share this map. The layer chips sit under the bar. The pill sits above the sheet. The sheet is §5.6.

Compact exists because neither of the other two works between those widths. At 1,024 px the desktop layout leaves the map 448 px, and the legend card then covers Victoria and Tasmania; the phone's sheet at half height leaves a landscape window a map about 200 px tall. The mock was checked at 390, 809, 900, 1,024, 1,279, 1,280 and 1,440 px wide.

Keys are as PLAN §11.1. Every control is a real button with a text name; the layer rail and the chips are radio groups.

Ruled on 2026-12-01 (PHASES §7): `+` and `−` zoom about the middle of the map area, as the zoom buttons do. The arrow keys move to the nearest region to the east, west, north or south, while the focus is on the map; inside a control they are the control's own, and with the focus anywhere else they are the browser's, so they scroll the panel a reader has clicked in (the last clause: 2026-12-04, PHASES 5.3b). `/` goes to search. `c` starts and ends a comparison. `Esc` closes one thing at a time: the pill's legend card, the search list, the menu, the Receipts drawer, picking, the compare view, then the selection.

Anything that opens over the map can be closed by touch alone, through a target of at least 36 × 36 px or a tap outside it: the legend card, the panel and the sheet, the search list, the menu, the compare view and the Receipts drawer.

The compact and phone layouts' menu holds About, All regions, Data & Sources and Share this map. `/about` and `/regions` are pages of their own, with the wordmark as the way back to the map. On the map itself the wordmark is the way back to the whole map (2026-12-06, PHASES 6.3a-6).

## 9. What the design needs from the pipeline

For the readiness passes of sessions 3.1b to 3.1f, 3.2 and 3.3:

1. `terrain` and `feature` as §4.1 defines them; the four inset hexes from §4.3. They are in `terrain.v1.json` (PHASES 3.3e).
2. **The enlarged cities** in a site file, `map.v1.json` (PHASES 3.3b): for each of the twelve cities its name, short name, region codes, hexes drawn, true area in hexes (true area ÷ 679 km²) and factor to one decimal. The factors are the ones in ADR-0012.
3. For each inset region, the sentence saying where it truly is (§6.1). `insets.json` is the place for it.
4. The landmass names, for island labels.
5. For each badge: its name, icon id, colour (§2.2) and the template of its one sentence. Session 3.2 writes the sentences with the thresholds; `badges.v1.json` carries them.
6. `aka` for every region.

## 10. What is real in the mock

| In `design/mock.html` and `design/share-card.html` | Status |
|---|---|
| The grid, territories, state borders, populations, displaced flags, enlarged cities and their factors | Real: `data/frozen/grid.v1.json` and ADR-0012 |
| Every figure in the panel and the Gold layer | Real: ABS data as built by `scripts/ozciv/metrics.py` (session 3.1a) |
| Hills, mountains, alpine, salt lake | Real: ETOPO 2022 by the rules in §4 |
| Climate classes | Placeholder: hand-drawn zones. The real ones come from the Bureau's grid |
| Forest | Placeholder: guessed from relief and position |
| The badge, its conditions, runner-up and traits | The draft rules of PLAN §9.2 run on real figures. Session 3.2 calibrates them |
| The places inside the region, markers, nearest wonders and their distances | Placed by hand |
| Hazard | Shown as "no data": its source is built in session 3.1c |
| Layers other than Terrain and Gold | Not built; every layer button but Terrain shows Gold |

## 11. Decisions and open ends

**Renzo, 2026-11-28:** direction C; gazetted names only. Recorded in [ADR-0013](decisions/0013-visual-direction-and-place-names.md).

**Made in session 4.1 (Fable):**

- Terrain is six classes and four features, with the thresholds in §4. A displaced hex shows its region's ground, as PLAN §6.4 says, measured over one hex's worth of it.
- Salt lake is drawn from elevation alone, so only Kati Thanda–Lake Eyre appears.
- A layer's colour step is the yield, so the map and the panel agree.
- The panel's order (§5), including "Why this badge" directly under the badge, and a phone peek without yields.
- The settlement core, so cities show on the terrain view.
- An inset hex is framed by a dashed ring and a label, with no box.
- Three layouts by width (§8). The compact one was added on the session's pull request, after the mock was opened at 800 and 1,024 px and neither the desktop nor the phone layout held.

**Made in the Phase 5 readiness pass (Fable, 2026-12-01)**, each open to Renzo's overruling; the rulings are in PHASES §7:

- A region's standing is worded so that it is true to the letter, and a value equal to the median sits at the tick (§5.3).
- The panel lies over the map, and the map moves only when the selection would be hidden (§5.5, §5.6). From PHASES session 5.1f (Renzo, 2026-12-03): when the panel opens or closes at the right the map slides by half the panel's width, and a turned phone keeps the place in the middle of what can be seen.
- A Close button on the panel and the sheet (§5.3).
- The compare view (§5.7) and search (§5.8), which this file had left as a sketch and as nothing.
- The second tab of Receipts says only what the data shows (§6).
- The home page's share image (§7).

**Renzo, 2026-12-01:** a region's address is its page, and the build makes the share image in Roboto Condensed ([ADR-0015](decisions/0015-region-addresses-and-share-images.md)).

**Not verified in session 4.1:**

- The numeric codes in the Bureau's Köppen grid. The Bureau refuses script clients and its legend page returned "not found" in a browser. §4.4 check 3 covers it.
- The forest threshold against the raster itself. The download is a Deflate64 zip, which Python's `zipfile` cannot unpack; see `HANDOFF.md`. §4.4 check 5 covers it.
- The Bureau's climate page says its maps, graphs and diagrams are CC BY 4.0. Whether that covers the grid download is Renzo's check, still open from session 1.2.
