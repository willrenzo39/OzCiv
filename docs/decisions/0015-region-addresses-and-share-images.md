---
status: accepted
date: 2026-12-01
decided-in: the Phase 5 readiness pass (Fable). Renzo chose both on 2026-12-01
---

# A region's address is its page; the build makes its share image

**The address.** While a region is selected, the address bar shows that region's own page: `/r/sydney-inner-city`, with the rest of the state as the query (`?layer=gold&vs=20604`). With no region selected it is `/`. The address is rewritten in place, as before; nothing is pushed and no page is loaded. An older link of the form `/?r=11703` still opens, and is rewritten.

The reason: a link preview is chosen by the page's address, and every `/?r=…` address is one page, so it can only ever show the home page's picture. A visitor shares by copying the address bar or by the phone's own share button at least as often as by a button on the page. With the region in the path, whatever they copy previews with that region's picture.

**The share image.** `next build` makes one 1,200 × 630 picture for each region with `next/og`'s `ImageResponse`, from a static route handler, and writes it to `out/share/<slug>/card.png`. Its map is an SVG drawn from the site files by the same fill rules as the map on the page. Its type is Roboto Condensed, from two font files committed under `src/assets/fonts/` with their licence text. They are used by the image generator only; the site itself still uses system fonts and fetches nothing.

The reason for the font: the generator cannot see system fonts, and the one face that comes with it has a single regular weight and is not condensed, so the card could not be set as designed. Roboto Condensed is already in DESIGN.md's `font-display` stack as the face an Android phone uses, so the card is still in the design's own type.

Tested in the readiness pass, on Next 16.4.6 with `output: "export"` and the webpack builder: a route handler at `app/share/[slug]/card.png/route.tsx` with `dynamic = "force-static"` and `generateStaticParams` wrote `out/share/<slug>/card.png`, 58 KB for a card with an inline SVG of hexes. An `opengraph-image.tsx` file was written with no `.png` in its name, so it is not used. The repository builds with Turbopack, which the test could not run outside the repository; session 5.2c confirms it first.

## Considered options

- **Keep `/?r=<code>` in the address bar, and hand out `/r/<slug>` from the Share button only.** Simpler, and no merged test changes. Rejected: a link copied from the address bar would preview as the home page.
- **Screenshots of a share-card page, taken on Renzo's PC and committed.** The card would be in Bahnschrift exactly as drawn. Rejected: 340 pictures in git, again at every data refresh, and CI could only check that the files exist.
- **The generator's own face.** No new file. Rejected: a plainer card than the design, in the one place a stranger first sees the map.

## Consequences

- One merged test that reads `r=11703` in the address changes to read the path (PHASES 5.2c, ruling 9).
- Slugs are now public addresses. A region's `slug` comes from its ABS name; renaming one breaks links that people have posted. A change to how slugs are made needs redirects, or a new decision.
- `PLAN.md` §4.4 lists the two font files. They are a third-party work in a public repository: their licence text is committed beside them, and the About page names the face.
- The site's own address is needed at build time for the share tags, because a preview's picture needs a full address. It comes from `OZCIV_SITE_URL`; session 6.3 sets it.
  - 2026-12-05: PHASES 6.1c, ruling 4 replaced this. The address comes from `siteUrl()` in `src/lib/site.ts`: `OZCIV_SITE_URL` if set, else `https://` and the host's `VERCEL_PROJECT_PRODUCTION_URL`, else `http://localhost:3000`; 6.3 sets nothing.
- A comparison (`?vs=`) and a layer have no picture of their own: the link previews as the region.
