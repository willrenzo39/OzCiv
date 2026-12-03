import type { Metadata } from "next";
import { MapPage } from "../components/map/MapPage";
import { HOME_DESCRIPTION, homeTitle } from "../lib/share";
import { readSiteData } from "./site-data";

// PHASES 5.2c, ruling 1: the home page's title, description and share tags, with ruling 6's picture.
export function generateMetadata(): Metadata {
  const title = homeTitle(readSiteData());
  return {
    title,
    description: HOME_DESCRIPTION,
    openGraph: {
      title,
      description: HOME_DESCRIPTION,
      url: "/",
      images: [{ url: "/share-card.png", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default function Home() {
  return <MapPage />;
}
