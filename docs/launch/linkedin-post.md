# OzCiv launch post for LinkedIn

Posted on 2026-12-07 from Renzo's profile: https://www.linkedin.com/feed/update/urn:li:activity:7535667555911356416/

The block is the post as published; the `Characters:` line is its length in characters. It replaced the first draft, which read less like Renzo's own posts: this one follows the pattern of his two earlier ones (a short list, "built in my own time", a fine-print paragraph and hashtags).

## Post

```text
I've put OzCiv online: a map of Australia drawn as a strategy-game board.

It was inspired by usaciv, Andrej Karpathy's hex map of the United States. I wanted the same thing for home.

What's on it:

• All 340 of the ABS's SA3 regions (2021 boundaries), each one a territory of hexes you can click
• Real public figures for every region, and each number links to where it came from
• Where a figure is missing, the map says so, and why. Nothing is made up

I built it with Claude Code, in my own time, one small ticket at a time, and kept a public log of what went wrong. Three things that broke:

• The borders. The grid passed all 136 tests, and the Northern Territory's straight borders still came out as curves, up to 150 km off. One setting was pulling outback hexes towards where each region's people live. I cut it a hundredfold. Next time, I'd turn every promise in the plan into a check before the build starts.
• A check that couldn't fail. I tested a population lookup by checking that each area's shares add up to 1. That holds for any file, even one cut off halfway, so it could never catch anything. An independent review caught it. Now the total is compared with the Census total. Next time, for every check, I'd name the input that should fail it before writing the code.
• My iPhone. A row of buttons over the map wouldn't scroll under a finger. It was set to ignore touches so the map showed through, and an iPhone won't scroll something that ignores touches. Every automated test ran in a desktop browser, so none saw it. Now the row takes touches while it scrolls. Next time, I'd test my guess on the real phone before fixing anything. My first guess was wrong.

Every lesson went into the log. At the end I went through each one, kept or dropped it, and the keepers became 26 draft rules for my next builds, so the same mistakes don't come back. The log and the rules are in the repo.

It's not a product. It's an experiment in how far open data goes when you put it on one map.

If a number looks wrong, tell me. I'm happy to be corrected, especially with a source.

Fine print: Census figures are from 2021. Every region gets a tile, so eleven cities are drawn bigger than they really are; the numbers are counted on the true boundaries. Data: Australian Bureau of Statistics, Geoscience Australia, Bureau of Meteorology and others, mostly CC BY 4.0, each listed on the site with its licence. The figures are my own aggregations, not the publishers'. Code: MIT licence.

https://oz-civ.vercel.app/

#OpenData #Geospatial #Australia #SideProject
```

Characters: 2567
