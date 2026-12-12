import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Project ignores: the Python pipeline and test output.
    "scripts/**",
    "playwright-report/**",
    "test-results/**",
    // Other sessions' worktrees: each holds a copy of the repo and its own Python packages.
    ".claude/worktrees/**",
  ]),
]);

export default eslintConfig;
