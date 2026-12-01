// `npm run size` (session 4.2e, ruling 8; PLAN §13.4): the JavaScript of the first load. Adds up
// the gzipped size (level 9) of every JavaScript file that out/index.html loads with a <script>
// tag, and fails above 200 KB (200,000 bytes). Run `npm run build` first. Next.js 16 no longer
// prints this in its build output, and a bundle analyser would be a new dependency.
// A `nomodule` script (the polyfills) is counted too, although a modern browser skips it: the
// ruling counts every <script> tag. Inline scripts carry no file and are shown, not counted.
import { readFileSync } from "node:fs";
import { join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const LIMIT = 200_000;
const out = fileURLToPath(new URL("../out", import.meta.url));
const html = readFileSync(join(out, "index.html"), "utf8");
const gz = (buf) => gzipSync(buf, { level: 9 }).length;
const kb = (n) => `${(n / 1000).toFixed(1)} KB`;

const files = [];
let inline = 0;
for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  const src = /(?:^|\s)src="([^"]+)"/i.exec(m[1])?.[1];
  if (!src) {
    inline += gz(Buffer.from(m[2]));
    continue;
  }
  if (/^(https?:)?\/\//i.test(src))
    throw new Error(`a script from another host: ${src}`);
  const path = normalize(join(out, decodeURI(src.split("?")[0])));
  if (!path.startsWith(out + sep)) throw new Error(`outside out/: ${src}`);
  files.push({
    src,
    bytes: gz(readFileSync(path)),
    nomodule: /\bnomodule\b/i.test(m[1]),
  });
}
if (files.length === 0) throw new Error("out/index.html loads no script file");

let total = 0;
for (const f of files) {
  total += f.bytes;
  console.log(
    `${kb(f.bytes).padStart(9)}  ${f.src}${f.nomodule ? "  (nomodule)" : ""}`,
  );
}
const modern = files
  .filter((f) => !f.nomodule)
  .reduce((a, f) => a + f.bytes, 0);
console.log(
  `First load: ${files.length} script files, ${kb(total)} gzipped (level 9); limit ${kb(LIMIT)}.`,
);
console.log(
  `Without the nomodule polyfills: ${kb(modern)}. Inline scripts (not counted): ${kb(inline)}.`,
);
if (total > LIMIT) {
  console.error(`Over the limit by ${kb(total - LIMIT)}.`);
  process.exit(1);
}
