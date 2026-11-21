# Architecture

Read when you add a file, a package, an app or a dependency.

## Workspace

pnpm workspaces `apps/*`, `packages/*` and `tooling/*`, run through Turborepo ([`turbo.json`](../../turbo.json)). `lint`, `typecheck` and `test` run per package in parallel. The `transit` task re-runs them when a dependency's files change. `build` builds apps; packages ship TypeScript source and are compiled by the app that imports them (`transpilePackages` in that app's `next.config.ts`).

| Layer       | Owns                                              | Never holds     |
| ----------- | ------------------------------------------------- | --------------- |
| `apps/`     | Routes, layouts, feature UI, the app's own config | Shared presets  |
| `packages/` | Libraries other apps or packages import           | An app's routes |
| `tooling/`  | ESLint, TypeScript and Vitest presets             | Product code    |

`tooling/eslint-config`, `tooling/typescript-config` and `tooling/vitest-config` are the presets. Edit those when every package should change. A single package's override goes in its own `eslint.config.js` or `tsconfig.json`, after the preset.

Dependencies point one way: apps → packages, and packages → packages without cycles. A package never imports an app; an app never imports another app.

## Add a package

```bash
pnpm new package billing
pnpm install
```

`scripts/new.mjs` writes `packages/<name>`:

- `package.json` — `@repo/<name>`, `private`, `exports` of `./src/index.ts`, scripts for lint, typecheck and test
- `tsconfig.json` — extends `@repo/typescript-config/base.json`
- `eslint.config.js` — `@repo/eslint-config/base`
- `vitest.config.ts` — `nodeConfig()`
- `src/index.ts` — empty public entry

The `test` script passes when the package has no tests yet, and fails when a test fails. Put a real test beside the code as soon as there is behavior to protect.

A React package switches its `tsconfig` to `@repo/typescript-config/react-library.json` and its Vitest config to `reactConfig({ name })`. See [testing.md](./testing.md).

When an app imports the package, depend on it and list it in `transpilePackages` so Next compiles the TypeScript source:

```bash
pnpm --filter web add @repo/<name>@workspace:*
```

```ts
const nextConfig = {
  transpilePackages: ["@repo/<name>"],
}
```

## Add an app

```bash
pnpm new app web
pnpm install
pnpm --filter web dev
```

`scripts/new.mjs` writes `apps/<name>`: a Next.js App Router app (`src/app/layout.tsx`, `src/app/page.tsx`), ESLint via `@repo/eslint-config/next-js`, TypeScript via `@repo/typescript-config/nextjs.json`, and `@/` pointing at `src/`. `typecheck` runs `next typegen` before `tsc`. Next and React versions come from the catalog.

The dev script is `next dev`. The first app takes port 3000; another app on the same port should set its own.

## Versions

A dependency used by more than one workspace package, or released in lockstep with one, lives in the `catalog` of [`pnpm-workspace.yaml`](../../pnpm-workspace.yaml) and is referenced as `catalog:`. Bump it there. A single-package dependency stays in that package's `package.json`.

```bash
# one package
pnpm --filter @repo/billing add drizzle-orm

# shared, or released in lockstep: pin it in the catalog first
pnpm --filter @repo/billing add drizzle-orm@catalog:
```

`next`, `react` and `vitest` are already in the catalog so the generator does not pick versions of its own.

## Tailwind

The workspace does not install Tailwind. When an app wants it:

1. Add `tailwindcss` (`^4`) and `@tailwindcss/turbopack` to the catalog, then depend on them from the app with `catalog:`.
2. Add `src/app/globals.css` with `@import "tailwindcss";` and import that file from the root layout.
3. Load it through Turbopack, with no PostCSS config (a `postcss.config.mjs` would compile the same CSS twice):

```ts
const nextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
}
```

4. Add `prettier-plugin-tailwindcss` to the root devDependencies and to `.prettierrc` `plugins`, and set `tailwindStylesheet` to that CSS file.

## Names

- Package folder `packages/<name>`, npm name `@repo/<name>`.
- App folder `apps/<name>`, npm name `<name>` (unscoped, so `pnpm --filter <name>` matches the folder).
- Kebab-case only. `pnpm new` rejects anything else, and rejects a package that would reuse `@repo/eslint-config`, `@repo/typescript-config` or `@repo/vitest-config`.

## Environment

Task inputs that come from the environment go in `globalEnv` in [`turbo.json`](../../turbo.json). `NODE_ENV` is declared. Add a variable when a task's result changes with it, so the cache does not reuse a build from another environment.
