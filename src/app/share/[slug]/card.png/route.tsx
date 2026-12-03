// A region's share image (PHASES 5.2c, ruling 4): `next build` writes out/share/<slug>/card.png for
// each of the 340 regions. Static: it reads nothing from the request.
import { readSiteData } from "../../../site-data";
import { regionCard } from "../../card";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return readSiteData().regions.regions.map((r) => ({ slug: r.slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const data = readSiteData();
  const index = data.regions.regions.findIndex((r) => r.slug === slug);
  if (index < 0) return new Response("Not found", { status: 404 });
  return regionCard(data, index);
}
