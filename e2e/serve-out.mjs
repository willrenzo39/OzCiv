// Serves the static export in out/ for Playwright, so e2e tests hit exactly what gets deployed.
// Run `npm run build` first. Usage: node e2e/serve-out.mjs [port]
// Sends the host's headers from vercel.json (PHASES 6.1c, ruling 3), so every test runs under them.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out", import.meta.url));
const port = Number(process.argv[2] ?? 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};

// Each rule's `source`, read as a regular expression anchored at both ends, with its headers.
const rules = JSON.parse(
  readFileSync(new URL("../vercel.json", import.meta.url), "utf8"),
).headers.map(({ source, headers }) => ({
  pattern: new RegExp(`^${source}$`),
  headers: Object.fromEntries(headers.map(({ key, value }) => [key, value])),
}));

function headersFor(path) {
  return Object.assign(
    {},
    ...rules.filter((r) => r.pattern.test(path)).map((r) => r.headers),
  );
}

function resolveFile(urlPath) {
  const safe = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, "");
  const base = join(root, safe);
  if (base !== root && !base.startsWith(root + sep)) return null;
  for (const candidate of [base, `${base}.html`, join(base, "index.html")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

createServer((req, res) => {
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  const file = resolveFile(path);
  const target = file ?? join(root, "404.html");
  res.writeHead(file ? 200 : 404, {
    ...headersFor(path),
    "content-type": types[extname(target)] ?? "application/octet-stream",
  });
  createReadStream(target).pipe(res);
}).listen(port, () =>
  console.log(`serving ${root} on http://localhost:${port}`),
);
