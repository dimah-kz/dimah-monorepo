# @repo/eslint-config

Shared ESLint flat configs, built with ESLint's `defineConfig`:

| Export                        | For                               |
| ----------------------------- | --------------------------------- |
| `@repo/eslint-config/base`    | TypeScript packages without React |
| `@repo/eslint-config/react`   | Packages with React               |
| `@repo/eslint-config/next-js` | Next.js apps                      |

`pnpm new` writes a one-line `eslint.config.js` that exports the matching `config` (`nextJsConfig` for apps). Add package-specific overrides in that file, after the shared config.

Until typescript-eslint supports TypeScript >=7.1, this package depends on the TypeScript 6 compiler API (`catalog:ts-eslint` in `pnpm-workspace.yaml`). Workspace `typescript` stays on 7 for `tsc`. Remove the catalog and the overrides when [typescript-eslint#10940](https://github.com/typescript-eslint/typescript-eslint/issues/10940) supports >=7.1.
