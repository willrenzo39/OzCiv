// The first file (PHASES 6.1d, ruling 3): `next build` writes out/data/first.v1.json from
// regions.v1.json, beside the nine site files, so the map's first stage is small.
import { firstFile } from "../../../lib/data";
import { readSiteData } from "../../site-data";

export const dynamic = "force-static";

export function GET() {
  return Response.json(firstFile(readSiteData().regions));
}
