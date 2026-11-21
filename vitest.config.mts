import { globSync } from "node:fs"
import { defineConfig } from "vitest/config"

/**
 * Every package with a `vitest.config.ts` is one project here. `pnpm test`
 * runs each package through Turborepo, which caches results; this file serves
 * `pnpm test:watch` and `pnpm test:coverage` across the whole repo.
 *
 * With no apps or packages yet, Vitest has nothing to collect and exits
 * successfully. `pnpm new` adds a project the next time this file loads.
 */
const projects = [
  ...globSync("apps/*/vitest.config.ts"),
  ...globSync("packages/*/vitest.config.ts"),
]

export default defineConfig({
  test: {
    // No apps or packages yet: do not fall through to Vitest's default include,
    // which would pick up `scripts/*.test.mjs` (those run under `node --test`).
    ...(projects.length > 0
      ? { projects }
      : { include: [], passWithNoTests: true }),
    coverage: {
      provider: "v8",
      include: ["{apps,packages}/*/src/**/*.{ts,tsx}"],
      exclude: ["**/*.test.{ts,tsx}", "**/*.d.ts"],
      reporter: ["text-summary", "html", "lcov"],
    },
  },
})
