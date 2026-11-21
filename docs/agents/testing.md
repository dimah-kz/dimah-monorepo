# Testing

Read when you add or change tests.

Vitest covers logic you can call without a server. A test is `*.test.ts` (Node) or `*.test.tsx` (jsdom) **beside** the file it tests, under `src/`. Import `describe` / `it` / `expect` / `vi` from `vitest` — there are no globals. Mocks, `vi.stubEnv` and `vi.stubGlobal` reset between tests ([`tooling/vitest-config`](../../tooling/vitest-config/README.md)).

Test what would hurt if it broke silently: parsing, permissions, a shared helper's contract. Skip tests that restate the code.

## Commands

| Command                           | Runs                                                              |
| --------------------------------- | ----------------------------------------------------------------- |
| `pnpm test`                       | Every package's unit tests through Turborepo (cached, used by CI) |
| `pnpm test:watch`                 | Apps and packages that have a `vitest.config.ts`, in watch mode   |
| `pnpm test:coverage`              | The same, once, with a report in `coverage/`                      |
| `pnpm --filter @repo/<name> test` | One package                                                       |
| `pnpm test:scripts`               | The generator, via `node --test`                                  |

`pnpm test` on a fresh workspace succeeds with nothing to run. A package created by `pnpm new` uses `vitest run --passWithNoTests`, so it stays green until you add a file, and a failing test still fails.

## Add a test

`pnpm new` already writes `vitest.config.ts` and the `test` script.

1. Add `src/<thing>.test.ts` next to `src/<thing>.ts`.
2. Import from `vitest` and call the function under test.

React components (`.test.tsx`) need the jsdom project:

```ts
import { reactConfig } from "@repo/vitest-config"

export default reactConfig({ name: "billing" })
```

`name` shows up in the Vitest output (`billing`, `billing:dom`) and must be unique in the workspace. Add `jsdom`, `@testing-library/react` and `@testing-library/dom` from the catalog. The root [`vitest.config.mts`](../../vitest.config.mts) picks the package up for `pnpm test:watch` and `pnpm test:coverage`.

Package-specific options go after the preset with `mergeConfig` from `vitest/config`.

## In CI

[`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) runs `pnpm test` and `pnpm test:scripts` with the other gates. End-to-end tests are not part of the workspace; add them on the app that needs them.
