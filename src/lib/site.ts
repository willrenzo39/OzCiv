// The project's repository (PHASES 5.2a, ruling 4): the same address as `REPO_URL` in
// scripts/ozciv/fetch.py.
export const REPO_URL = "https://github.com/willrenzo39/OzCiv";

type SiteEnv = Record<string, string | undefined>;

/**
 * The site's address, for the share tags, the sitemap and robots.txt (PHASES 6.1c, ruling 4):
 * `OZCIV_SITE_URL` if set; else `https://` and the host's production address, which the host
 * gives every build; else the local one. An empty value counts as not set. Nothing else reads
 * either variable.
 */
export function siteUrl(env: SiteEnv = process.env): string {
  if (env.OZCIV_SITE_URL) return env.OZCIV_SITE_URL;
  if (env.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
