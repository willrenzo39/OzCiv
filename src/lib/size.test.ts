// Session 5.1a, ruling 1: the first-load gate's sums, on made-up pages.
import { describe, expect, it } from "vitest";
import { firstLoad, LIMIT, report } from "../../tests/size-lib.mjs";

const page = (...tags: string[]) =>
  `<!DOCTYPE html><html><head>${tags.join("")}</head><body></body></html>`;

/** Made-up gzipped sizes, by the script's file name. */
const sizes: Record<string, number> = {
  "/_next/a.js": 90_000,
  "/_next/b.js": 60_000,
  "/_next/polyfills.js": 100_000,
  "/_next/big.js": 201_000,
};
const sizeOf = (src: string) => {
  const bytes = sizes[src];
  if (bytes === undefined) throw new Error(`no made-up size for ${src}`);
  return bytes;
};

describe("acceptance row 1", () => {
  it("passes 150 KB of scripts and leaves out a 100 KB nomodule one", () => {
    const html = page(
      '<script src="/_next/a.js" async=""></script>',
      '<script src="/_next/polyfills.js" noModule=""></script>',
      '<script src="/_next/b.js" async=""></script>',
      "<script>self.__next_f=[]</script>",
    );
    const sums = firstLoad(html, sizeOf);
    expect(sums.modern).toBe(150_000);
    expect(sums.withNomodule).toBe(250_000);
    expect(sums.files.map((f) => f.nomodule)).toEqual([false, true, false]);
    const { pass, lines } = report(sums);
    expect(pass).toBe(true);
    const text = lines.join("\n");
    expect(text).toContain("150.0 KB");
    expect(text).toContain("250.0 KB");
  });

  it("fails a 201 KB script and still prints both figures", () => {
    const html = page(
      '<script src="/_next/big.js"></script>',
      '<script src="/_next/polyfills.js" nomodule></script>',
    );
    const sums = firstLoad(html, sizeOf);
    expect(sums.modern).toBe(201_000);
    expect(sums.modern).toBeGreaterThan(LIMIT);
    const { pass, lines } = report(sums);
    expect(pass).toBe(false);
    const text = lines.join("\n");
    expect(text).toContain("201.0 KB");
    expect(text).toContain("301.0 KB");
  });

  it("counts a single-quoted or bare src as a script file", () => {
    const html = page(
      "<script src='/_next/a.js'></script>",
      "<script src=/_next/b.js async></script>",
    );
    expect(firstLoad(html, sizeOf).modern).toBe(150_000);
  });

  it("counts a script at exactly the limit as passing", () => {
    expect(
      report({ modern: LIMIT, withNomodule: LIMIT, files: [], inline: [] })
        .pass,
    ).toBe(true);
  });
});
