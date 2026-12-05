// Serves the static export in out/ for Playwright, so e2e tests hit exactly what gets deployed.
// Run `npm run build` first. Usage: node e2e/serve-out.mjs [port] [--gzip]
// Sends the host's headers from vercel.json (PHASES 6.1c, ruling 3), so every test runs under them.
// With --gzip (6.1d, ruling 2; `npm run lighthouse` only) every response but an image is gzipped at
// level 9 for a request that accepts gzip, each file compressed once and kept in memory.
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../out", import.meta.url));
const args = process.argv.slice(2);
const gzip = args.includes("--gzip");
const port = Number(args.find((a) => !a.startsWith("--")) ?? 4173);
/** Each file's gzipped bytes, by its path, once asked for (with --gzip). */
const gzipped = new Map();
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
  const type = types[extname(target)] ?? "application/octet-stream";
  const headers = { ...headersFor(path), "content-type": type };
  const accepts = /\bgzip\b/.test(req.headers["accept-encoding"] ?? "");
  if (gzip && accepts && !type.startsWith("image/")) {
    let body = gzipped.get(target);
    if (!body) {
      body = gzipSync(readFileSync(target), { level: 9 });
      gzipped.set(target, body);
    }
    res.writeHead(file ? 200 : 404, {
      ...headers,
      "content-encoding": "gzip",
      "content-length": body.length,
      vary: "Accept-Encoding",
    });
    res.end(body);
    return;
  }
  res.writeHead(file ? 200 : 404, headers);
  createReadStream(target).pipe(res);
}).listen(port, () =>
  console.log(`serving ${root} on http://localhost:${port}`),
);
