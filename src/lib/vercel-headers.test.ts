// Session 6.1c's acceptance row 1 (PHASES §8, ruling 1): the headers the host sends, read from
// vercel.json at the repository's root.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

type Rule = { source: string; headers: { key: string; value: string }[] };

const config = JSON.parse(
  readFileSync(join(process.cwd(), "vercel.json"), "utf8"),
) as { $schema?: string; headers?: Rule[] };

function headersOf(source: string): Record<string, string> {
  const rule = (config.headers ?? []).find((r) => r.source === source);
  if (!rule) throw new Error(`no rule for ${source}`);
  return Object.fromEntries(rule.headers.map((h) => [h.key, h.value]));
}

describe("vercel.json (6.1c, ruling 1)", () => {
  it("names the host's schema", () => {
    expect(config.$schema).toBe("https://openapi.vercel.sh/vercel.json");
  });

  it("sends the five headers on every path, with the ruled values", () => {
    expect(headersOf("/(.*)")).toEqual({
      "Content-Security-Policy":
        "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "X-Frame-Options": "DENY",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    });
  });

  it("caches the hashed files under /_next/static/ for a year", () => {
    expect(headersOf("/_next/static/(.*)")).toEqual({
      "Cache-Control": "public, max-age=31536000, immutable",
    });
  });

  it("sets nothing else (ruling 1; cleanUrls and the rest are out of scope)", () => {
    expect(Object.keys(config).sort()).toEqual(["$schema", "headers"]);
    expect((config.headers ?? []).map((r) => r.source)).toEqual([
      "/(.*)",
      "/_next/static/(.*)",
    ]);
  });
});
