// Test-only helper: reads the committed site files from public/data/ with Node's fs.
// Never imported by the site; the site fetches the files through src/lib/data.ts.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  checkSiteData,
  SITE_FILES,
  type SiteData,
  type SiteFileName,
} from "../lib/data";

const DATA_DIR = join(process.cwd(), "public", "data");

export function readSiteFile(name: SiteFileName): unknown {
  return JSON.parse(readFileSync(join(DATA_DIR, `${name}.v1.json`), "utf8"));
}

let cached: SiteData | null = null;

/** All nine committed site files, through the loader's checks. Parsed once per test file. */
export function siteData(): SiteData {
  if (!cached) {
    const raw = Object.fromEntries(
      SITE_FILES.map((name) => [name, readSiteFile(name)]),
    );
    cached = checkSiteData(raw as Record<SiteFileName, unknown>);
  }
  return cached;
}
