// The game's board (GAME.md §3; GAME-TICKETS.md, G1): `next build` writes out/data/game.v1.json from
// the site files, so the game does not load regions.v1.json. The map never asks for it.
import { boardFile } from "../../../game/board";
import { readSiteData } from "../../site-data";

export const dynamic = "force-static";

export function GET() {
  return Response.json(boardFile(readSiteData()));
}
