# Guides for contributors and agents

Each guide covers one area of the empty workspace. [AGENTS.md](../../AGENTS.md) holds the rules that apply everywhere. The code is the source of truth for what exists; these pages explain how to extend it.

| You are changing                                    | Guide                                |
| --------------------------------------------------- | ------------------------------------ |
| Where a file goes, packages, the catalog, a new app | [architecture.md](./architecture.md) |
| Tests                                               | [testing.md](./testing.md)           |

`pnpm new` is the way to add an app or a package. Keep these pages true: when a change makes a guide wrong, fix the guide in the same change. `pnpm docs:check` (also in CI) fails when a link or a repository path in the docs points nowhere.
