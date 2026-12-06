# OzCiv launch post for LinkedIn

Paste the block as one post; the `Characters:` line is its length in characters.

## Post

```text
I've put OzCiv online: a map of Australia drawn as a strategy-game board. Each of the 340 regions the Australian Bureau of Statistics calls SA3, on their 2021 boundaries, is a territory of hexes carrying real public figures, each with its source. Nothing on it is invented. Where a figure is missing, the map says so, and why.

It was inspired by Andrej Karpathy's usaciv, a hex map of the United States. OzCiv is for finding your own region and learning one true thing about it.

I built it with Claude Code as an AI pair programmer, from a written plan, a ticket to a session, with a public log of what went wrong. Here is what broke, and what I'd do differently.

The grid passed every check, and the borders were wrong. Tried: a hex grid that passed 136 tests and every invariant. Broke: the Northern Territory's straight borders were drawn as curves, up to 150 km out of place. One weight in the seating cost pulled outback hexes towards each region's population-weighted centre. Fixed: that weight was cut a hundredfold. Would do differently: turn every promise in the plan into a check before the build starts.

A check that could not fail. Tried: checking a population lookup by asserting that each area's shares add up to 1. Broke: that check holds for any file the code can read, a truncated one included, so it could never catch anything. An independent reviewer caught it. Fixed: the lookup's total is now compared with the Census total, a number the lookup did not make. Would do differently: for every check, name the input that must fail it before writing the code.

A phone the tests never saw. Tried: a row of layer chips that let the map show through by ignoring touches. Broke: on my iPhone a finger could not scroll the row. An iPhone will not scroll a container that ignores touches, and every automated test ran in a desktop engine. Fixed: the row now takes touches while it scrolls. Would do differently: test the guess on the real device before fixing it. The early guess at the cause was wrong.

What the map admits: every region gets a tile, so eleven cities are drawn larger than life. The statistics are counted on true boundaries; just the drawing bends. And its Census figures are from the 2021 Census.

If a figure looks wrong, tell me. A correction is welcome, above all one backed by a source. The code and the data pipeline are open.

https://oz-civ.vercel.app/
```

Characters: 2392
