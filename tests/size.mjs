// `npm run size` (session 4.2e, ruling 8; PLAN §13.4; session 5.1a, ruling 1): the JavaScript of
// the first load. Adds up the gzipped size (level 9) of every script file a page loads and fails
// above 200 KB (200,000 bytes), counting what a current browser downloads: a `nomodule` script
// (the polyfills) is left out of the gated figure and shown beside it. Inline scripts carry no file
// and are shown, not counted. Run `npm run build` first. Next.js 16 no longer prints this in its
// build output, and a bundle analyser would be a new dependency. The sums are in size-lib.mjs.
// Session 5.2c, ruling 8: the home page and one region page, against the same limit.
// Session 6.1d, ruling 1: also the data for first paint, the first stage's seven files in out/data/.
import { readFileSync } from "node:fs";
import { join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { dataReport, firstLoad, report } from "./size-lib.mjs";

const out = fileURLToPath(new URL("../out", import.meta.url));
const gz = (buf) => gzipSync(buf, { level: 9 }).length;
const PAGES = ["index.html", "r/sydney-inner-city.html"];

function sizeOf(src) {
  if (/^(https?:)?\/\//i.test(src))
    throw new Error(`a script from another host: ${src}`);
  const path = normalize(join(out, decodeURI(src.split("?")[0])));
  if (!path.startsWith(out + sep)) throw new Error(`outside out/: ${src}`);
  return gz(readFileSync(path));
}

let pass = true;
for (const page of PAGES) {
  const html = readFileSync(join(out, page), "utf8");
  const sums = firstLoad(html, sizeOf);
  if (sums.files.length === 0)
    throw new Error(`out/${page} loads no script file`);
  const inline = sums.inline.reduce((a, s) => a + gz(Buffer.from(s)), 0);
  const result = report(sums);
  console.log(`out/${page}`);
  for (const line of result.lines) console.log(line);
  console.log(
    `${sums.files.length} script files; inline scripts (not counted): ${(inline / 1000).toFixed(1)} KB.`,
    "\n",
  );
  pass &&= result.pass;
}
const FIRST_STAGE = [
  "first",
  "hexes",
  "terrain",
  "map",
  "points",
  "badges",
  "yields",
];
const REST = ["regions", "national", "sources"];
const dataFile = (name) => ({
  name: `${name}.v1.json`,
  bytes: gz(readFileSync(join(out, "data", `${name}.v1.json`))),
});
const data = dataReport(FIRST_STAGE.map(dataFile), REST.map(dataFile));
console.log("out/data/");
for (const line of data.lines) console.log(line);
pass &&= data.pass;
if (!pass) process.exit(1);
