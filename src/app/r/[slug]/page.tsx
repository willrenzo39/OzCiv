import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPage } from "../../../components/map/MapPage";
import { panelModel } from "../../../lib/panel";
import { regionTitle } from "../../../lib/share";
import { readSiteData } from "../../site-data";

// PHASES 5.2c, ruling 1: one static page for each region, the map opened with that region selected.
// Its figures are in its HTML: the region's model is worked out here, at build time, and handed to
// the map with its code. Its title, description and share tags are the region's.
export const dynamicParams = false;

export function generateStaticParams() {
  return readSiteData().regions.regions.map((r) => ({ slug: r.slug }));
}

function regionOf(slug: string) {
  const data = readSiteData();
  const index = data.regions.regions.findIndex((r) => r.slug === slug);
  if (index < 0) notFound();
  return {
    region: data.regions.regions[index],
    model: panelModel(data, index),
  };
}

export async function generateMetadata({
  params,
}: PageProps<"/r/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { model } = regionOf(slug);
  const title = regionTitle(model);
  const description = model.badge.sentence;
  const url = `/r/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      images: [{ url: `/share/${slug}/card.png`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RegionPage({ params }: PageProps<"/r/[slug]">) {
  const { slug } = await params;
  const { region, model } = regionOf(slug);
  return <MapPage initial={{ code: region.code, model }} />;
}
