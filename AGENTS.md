# AGENTS.md

An empty pnpm + Turborepo workspace. Tooling is shared; apps and packages are added per product. For the area you change, also read its guide in [`docs/agents/`](docs/agents/README.md).

## Versions

TypeScript, ESLint, Vitest, Next.js and React are pinned in the `catalog` of [`pnpm-workspace.yaml`](pnpm-workspace.yaml). When an API's behavior matters, check the installed package in `node_modules/` instead of memory. After `pnpm new app`, that app's Next.js docs are in its `node_modules/next/dist/docs/`.

## Commands

| Task             | Command                                                      |
| ---------------- | ------------------------------------------------------------ |
| Dev server       | `pnpm dev` — no app, no server, until you add one            |
| New package      | `pnpm new package <name>` then `pnpm install`                |
| New Next.js app  | `pnpm new app <name>` then `pnpm install`                    |
| Checks           | `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm format` |
| One package      | `pnpm --filter @repo/<name> <script>`                        |
| Docs links       | `pnpm docs:check`                                            |
| Production build | `pnpm build`                                                 |

## Rules

1. **Dependencies point from apps to packages.** A package never imports an app. An app never imports another app.
2. **One source of truth for versions.** A dependency used by two or more workspace packages, or released in lockstep with one that is, goes in the catalog and is referenced as `catalog:`. Everything else stays in the one `package.json` that uses it.
3. **Add workspace members with the generator.** `pnpm new package <name>` and `pnpm new app <name>` write the `package.json`, `tsconfig`, ESLint and Vitest files. Change [`scripts/new.mjs`](scripts/new.mjs) when that shape should change.
4. **Packages ship TypeScript source.** `exports` point at `src/*.ts`. An app depends on the package with `workspace:*` and lists it in `transpilePackages`. There is no package build step.
5. **Tests sit beside the code** under `src/`, as `*.test.ts` (Node) or `*.test.tsx` (jsdom). Import from `vitest`. See [testing.md](docs/agents/testing.md).
6. **Env that changes a task is declared.** Add it to `globalEnv` in [`turbo.json`](turbo.json). `NODE_ENV` is already there.

## Which guide to read

| You are changing                                    | Guide                                          |
| --------------------------------------------------- | ---------------------------------------------- |
| Where a file goes, packages, the catalog, a new app | [architecture.md](docs/agents/architecture.md) |
| Tests                                               | [testing.md](docs/agents/testing.md)           |

## Check your work

`pnpm format:check`, `pnpm docs:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` pass. `pnpm test:scripts` covers the generator. Logic that would hurt if it broke silently has a test beside it. When a change makes a guide wrong, fix the guide in the same change.
