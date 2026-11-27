import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";

// D4: the site is a static export with no server code (PLAN §4.1, §4.3).
describe("next.config", () => {
  it("builds a static export", () => {
    expect(nextConfig.output).toBe("export");
  });
});
