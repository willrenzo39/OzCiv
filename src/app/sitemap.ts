// The sitemap (PHASES 6.1c, ruling 5): the three pages and the 340 region pages by their full
// addresses, with no dates. Built into out/sitemap.xml by the static export.
import type { MetadataRoute } from "next";
import { siteUrl } from "../lib/site";
import { readSiteData } from "./site-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const paths = [
    "/",
    "/regions",
    "/about",
    ...readSiteData().regions.regions.map((r) => `/r/${r.slug}`),
  ];
  return paths.map((path) => ({ url: new URL(path, base).href }));
}
