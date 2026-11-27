import type { NextConfig } from "next";

// Every route is static (PLAN §4.3): `next build` writes the whole site to out/.
const nextConfig: NextConfig = {
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
