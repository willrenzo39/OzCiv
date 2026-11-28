---
status: accepted
date: 2026-11-28
decided-in: session 1.0 (D4)
---

# A static site drawn on Canvas 2D, with no map library

The site is a Next.js static export with no server code, and the map is drawn by our own Canvas 2D renderer: a cached base canvas that is moved as a bitmap during a gesture, an overlay canvas for hover and selection, and hit-testing by arithmetic. A map built without MapLibre or deck.gl looks like an omission. It is deliberate. A few thousand hexes on a fixed lattice need no map tiles, no projection in the browser and no picking buffer, and Karpathy's US map runs the same hex count on plain Canvas 2D. Leaving the library out keeps the first load inside the budget in PLAN §13.4. Do not add a map, chart or state library.

## Considered options

- deck.gl or MapLibre: rejected as unneeded at this scale. The planning session first chose deck.gl and reversed it after reading how Karpathy's map is drawn.

## Consequences

- If the frame-time targets in PLAN §13.4 are still missed once the cached-layer approach is in place, the fallback is a WebGL library. That is a new dependency and Renzo's call.
- The build makes no network calls, so fonts are system fonts and `next/font/google` is not used (found in session 1.1).
- A canvas cannot be read by a screen reader. Search, the panel and `/regions` together must give access to every number without the map.
