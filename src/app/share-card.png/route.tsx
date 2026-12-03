// The home page's share image (PHASES 5.2c, ruling 6): `next build` writes out/share-card.png.
import { readSiteData } from "../site-data";
import { homeCard } from "../share/card";

export const dynamic = "force-static";

export function GET() {
  return homeCard(readSiteData());
}
