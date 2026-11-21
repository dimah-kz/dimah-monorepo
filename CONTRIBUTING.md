# Contributing

Thanks for helping improve Dimah Monorepo. Bug reports, fixes and documentation improvements are all welcome.

## Before you start

- **Bug or idea?** Open an issue first for anything larger than a small fix, so we can agree on the approach before you write code.
- **Security issue?** Do not open a public issue — follow [SECURITY.md](./SECURITY.md).

## Setup

Clone the repository, then `pnpm install`. Node 24 and pnpm 12 are declared in [`.node-version`](./.node-version) and `packageManager`.

## How the code is organized

Read [`AGENTS.md`](./AGENTS.md) first: the commands, the rules every change follows, and which guide in [`docs/agents/`](./docs/agents/README.md) covers the area you are changing. In short:

- `tooling/` holds the shared ESLint, TypeScript and Vitest presets.
- `pnpm new package <name>` and `pnpm new app <name>` add workspace members. Change the generator, then the files it writes.
- Versions shared by more than one package live in the catalog in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml).

## Pull requests

1. Keep each pull request to one change, and describe what it fixes and how you checked it.
2. Run the same checks as CI:

   ```bash
   pnpm format:check
   pnpm docs:check
   pnpm lint
   pnpm typecheck
   pnpm test
   pnpm test:scripts
   pnpm build
   ```

3. Add a test for logic that would hurt if it broke silently — [testing.md](./docs/agents/testing.md).
4. Update the matching guide in `docs/agents/` or the package README when you change how something works.

By contributing, you agree that your contributions are licensed under the [MIT License](./LICENSE).
