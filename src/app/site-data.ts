// The site files for the static pages (PHASES 5.2b, ruling 1): read from public/data/ with Node's fs
// when the site is built, through the loader's checks. Imported by server components only; the map
// fetches the same files in the browser (src/lib/data.ts).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { checkSiteData, SITE_FILES, type SiteData } from "../lib/data";

let cached: SiteData | null = null;

export function readSiteData(): SiteData {
  if (!cached) {
    const dir = join(process.cwd(), "public", "data");
    const raw = Object.fromEntries(
      SITE_FILES.map((name) => {
        const file = join(dir, `${name}.v1.json`);
        try {
          return [name, JSON.parse(readFileSync(file, "utf8"))];
        } catch (error) {
          throw new Error(`${file} could not be read`, { cause: error });
        }
      }),
    );
    cached = checkSiteData(raw as Parameters<typeof checkSiteData>[0]);
  }
  return cached;
}
