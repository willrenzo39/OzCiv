# The game's results files

The tie between the repo's engine and the simulation it was ported from ([GAME.md](../../../docs/GAME.md) section 9; [GAME-TICKETS.md](../../../docs/GAME-TICKETS.md), G1). The simulation is outside the repository, in `Documents/spikes/ozciv-game-sim/`.

- `results.json`: 30 seeds (22, 1 to 9, 5001 to 5020) played by the simulation's `engine.cjs`. For each: the starting routes, the places warned in turns 1 to 19, par's purchases and 20 shares, and the 20 shares of doing nothing.
- `seed-22-game.json`: Renzo's finished seed 22 game (71 purchases, score 74.9), from the simulation's log.

Places are written by their codes and shares are in percent. Made on 2027-01-02 with game version 1 and money in whole twentieths (GAME.md, R8), from the simulation's folder:

```
node make-results.cjs <this folder>
```

Do not edit the files by hand. When a rule, a number or a figure the game reads changes, run the simulation again, make both files again, and raise `GAME_VERSION` in `src/game/numbers.ts`.

Seeds 23 and 50 are left out on purpose: they are to be played unseen (G8).
