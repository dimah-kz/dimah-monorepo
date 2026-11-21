# Dimah Monorepo

**An empty pnpm + Turborepo workspace.** TypeScript, ESLint, Vitest, Prettier and CI are already wired. Apps and libraries are added when you know what you are building — auth, a database, UI, or anything else.

[![CI](https://github.com/dimah-kz/dimah-monorepo/actions/workflows/ci.yml/badge.svg)](https://github.com/dimah-kz/dimah-monorepo/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-24-339933?logo=node.js&logoColor=white)](./.node-version)
[![pnpm](https://img.shields.io/badge/pnpm-12-f69220?logo=pnpm&logoColor=white)](./package.json)
[![Turborepo](https://img.shields.io/badge/Turborepo-2-ef4444?logo=turborepo&logoColor=white)](https://turborepo.dev)

**[Use this template](https://github.com/dimah-kz/dimah-monorepo/generate)**

## Start

Requires Node 24 (`[.node-version](./.node-version)`) and pnpm 12 (Corepack reads `packageManager`).

```bash
pnpm install
pnpm new app web
pnpm new package billing
pnpm install
pnpm dev
```

`pnpm dev` stays quiet until an app exists. `pnpm lint`, `pnpm typecheck` and `pnpm test` pass on the empty workspace.

## What's included

|                |                                                                  |
| -------------- | ---------------------------------------------------------------- |
| **Workspace**  | pnpm, `apps/*` · `packages/*` · `tooling/*`, one version catalog |
| **Tasks**      | Turborepo: `dev`, `build`, `lint`, `typecheck`, `test`           |
| **TypeScript** | Strict bases for packages, React libraries and Next.js apps      |
| **ESLint**     | Flat configs for base, React and Next.js, Prettier last          |
| **Tests**      | Vitest presets (Node, and jsdom for React)                       |
| **CI**         | Format, docs links, lint, typecheck, test, build                 |
| **Generator**  | `pnpm new package <name>` and `pnpm new app <name>`              |

Auth, a database, a UI kit and i18n are added in your copy, as packages and apps, when the product needs them.

## Add an app

```bash
pnpm new app web
pnpm install
pnpm --filter web dev
```

That creates `apps/<name>`: a Next.js App Router project with `dev`, `build`, `lint`, `typecheck` and `test`. `@/` maps to `src/`. The Next.js and React versions come from the catalog in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml).

## Add a package

```bash
pnpm new package billing
pnpm install
```

That creates `packages/<name>` as `@repo/<name>`, with TypeScript source exported from `src/index.ts`. `tsc` typechecks. The app that imports it depends on `@repo/<name>` (`workspace:*`) and lists it in `transpilePackages` so Next compiles the source.

A dependency used by one package stays in that package's `package.json`. A dependency used by two packages, or released in lockstep with one that is, goes in the catalog and is referenced as `catalog:`.

## Commands

| Command                   | Runs                                             |
| ------------------------- | ------------------------------------------------ |
| `pnpm dev`                | Every app's dev server                           |
| `pnpm build`              | Every app's production build                     |
| `pnpm lint`               | ESLint, through Turborepo, then the repo scripts |
| `pnpm typecheck`          | `tsc` in every package that defines it           |
| `pnpm test`               | Unit tests, through Turborepo                    |
| `pnpm test:watch`         | Vitest watch across apps and packages            |
| `pnpm test:coverage`      | The same, with a report in `coverage/`           |
| `pnpm format`             | Prettier                                         |
| `pnpm docs:check`         | Markdown links and repo paths still resolve      |
| `pnpm new package <name>` | A shared package                                 |
| `pnpm new app <name>`     | A Next.js app                                    |

One package: `pnpm --filter @repo/<name> test`, or `pnpm --filter web dev`.

## How the workspace is arranged

```text
apps/          one deployable per folder; none until you add one
packages/      shared libraries; none until you add one
tooling/       ESLint, TypeScript and Vitest presets
```

Dependencies point from apps to packages. A package never imports an app. The rules, and the steps for a Tailwind setup, are in [architecture.md](./docs/agents/architecture.md). [AGENTS.md](./AGENTS.md) is the short version for people and coding agents.

## A full SaaS kit

[Dimah Starter](https://github.com/dimah-kz/dimah-starter) is this workspace with auth, organizations, uploads, i18n and a dashboard already built. Use it when you want that product. Use this repository when you want the workspace only.

## License

[MIT](./LICENSE)
