# @repo/vitest-config

Shared [Vitest](https://vitest.dev) presets. Each package with tests has a short `vitest.config.ts` that returns one of them:

| Export                  | For                                                                                  |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `nodeConfig()`          | Server-only packages: every `src/**/*.test.ts` on Node                               |
| `reactConfig({ name })` | Packages with React: `*.test.ts` on Node, `*.test.tsx` in jsdom (`name`, `name:dom`) |

Both clear mocks and restore stubbed env vars and globals between tests, and expect `describe` / `it` / `expect` imported from `vitest`.

`pnpm new` already adds `nodeConfig()` and a `test` script. To test React, switch that file to `reactConfig({ name })` with a workspace-unique `name`, and add `jsdom` (`catalog:`) plus Testing Library. Package-specific options go after the preset with `mergeConfig`. How to write the tests: [testing.md](../../docs/agents/testing.md).
