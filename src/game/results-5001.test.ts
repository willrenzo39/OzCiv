// Seeds 5001 to 5010 of the results file (GAME-TICKETS.md, G1 row 1; src/test/game-results.ts).
import { describe } from "vitest";
import { checkSeeds } from "../test/game-results";

describe("the results file", () => checkSeeds(5001, 5010));
