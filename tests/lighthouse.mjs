// `npm run lighthouse` (PHASES 6.1d, ruling 2; PLAN §13.4): Lighthouse's own phone run, five times a
// page, on the four pages, and one run a page on the ordinary line (a 4G line of 9 Mbit/s and 60 ms,
// the processor slowed four times) for the largest-paint row. It serves out/ gzipped at level 9
// (`npm run build` first), or reads OZCIV_E2E_URL's origin when that is set, and drives Playwright's
// own Chromium through its debugging port. It exits 1 unless every page meets the bar. Run it with no
// other browser script going on the PC: Lighthouse reads slower beside other Chromium runs.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import { pageFigures, siteTarget, verdict } from "./lighthouse-lib.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PAGES = ["/", "/r/sydney-inner-city", "/regions", "/about"];
const RUNS = 5;
const FLAGS = {
  output: "json",
  logLevel: "error",
  onlyCategories: ["performance", "accessibility"],
};
/** Renzo's ordinary line (6.1d's head, his second word), on Lighthouse's own default run. */
const ORDINARY = {
  extends: "lighthouse:default",
  settings: {
    throttling: {
      rttMs: 60,
      throughputKbps: 9000,
      cpuSlowdownMultiplier: 4,
      requestLatencyMs: 165,
      downloadThroughputKbps: 8100,
      uploadThroughputKbps: 1350,
    },
  },
};

/** A port no one is listening on: open a listener on port 0 and close it. */
function freePort() {
  return new Promise((resolve, reject) => {
    const probe = createServer();
    probe.unref();
    probe.on("error", reject);
    probe.listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

/** Starts the test server with --gzip and resolves once it prints its `serving` line. */
function serve(port) {
  const child = spawn(
    process.execPath,
    ["e2e/serve-out.mjs", String(port), "--gzip"],
    { cwd: ROOT, stdio: ["ignore", "pipe", "inherit"] },
  );
  const ready = new Promise((resolve, reject) => {
    let out = "";
    child.stdout.on("data", (chunk) => {
      out += chunk;
      if (out.includes("serving")) resolve();
    });
    child.on("error", reject);
    child.on("exit", (code) =>
      reject(new Error(`the test server stopped (exit ${code})`)),
    );
  });
  return { child, ready };
}

let server = null;
let browser = null;
let interrupted = false;
async function stop() {
  const b = browser;
  browser = null;
  await b?.close().catch(() => {});
  server?.kill();
  server = null;
}
process.on("SIGINT", () => {
  interrupted = true;
  void stop().finally(() => process.exit(130));
});

const ms = (n) => `${Math.round(n).toLocaleString("en-AU")} ms`;

async function run(url, config) {
  const result = await lighthouse(url, { ...FLAGS, port: debugPort }, config);
  if (!result) throw new Error(`Lighthouse returned no result for ${url}`);
  const { lhr } = result;
  if (lhr.runtimeError)
    console.log(
      `  (${url}: ${lhr.runtimeError.code} ${lhr.runtimeError.message})`,
    );
  return lhr;
}

let debugPort = 0;
let code = 1;
try {
  const target = siteTarget(process.env);
  let origin;
  if (target.serve) {
    const port = await freePort();
    const started = serve(port);
    server = started.child;
    await started.ready;
    origin = `http://localhost:${port}`;
  } else origin = target.origin;

  debugPort = await freePort();
  browser = await chromium.launch({
    args: [`--remote-debugging-port=${debugPort}`],
  });
  console.log(
    `Lighthouse on ${origin}, Chromium ${browser.version()}, ${RUNS} phone runs a page and one on the ordinary line.\n`,
  );

  const pages = [];
  for (const path of PAGES) {
    const url = `${origin}${path}`;
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push(await run(url));
    const ordinary = await run(url, ORDINARY);
    const f = pageFigures(path, runs, ordinary);
    pages.push(f);
    const each = (read) => runs.map(read).join(", ");
    console.log(path);
    console.log(
      `  Performance ${f.performance} (${each((r) => Math.round((r.categories.performance?.score ?? NaN) * 100))}); Accessibility ${f.accessibility} (${each((r) => Math.round((r.categories.accessibility?.score ?? NaN) * 100))})`,
    );
    console.log(
      `  middle of ${RUNS}: largest paint ${ms(f.lcp)}, blocking time ${ms(f.tbt)}, layout shift ${f.cls.toFixed(3)}`,
    );
    console.log(`  ordinary line: largest paint ${ms(f.ordinaryLcp)}\n`);
  }

  const v = verdict(pages);
  if (v.pass) {
    console.log(
      "Every page meets the bar: Performance 90, Accessibility 95, largest paint on the ordinary line 2,500 ms.",
    );
    code = 0;
  } else for (const line of v.failures) console.log(`Fails: ${line}`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  code = 1;
} finally {
  await stop();
}
process.exit(interrupted ? 130 : code);
