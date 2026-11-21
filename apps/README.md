# Apps

No app ships with the template. Create one when you know what you are deploying:

```bash
pnpm new app web
pnpm install
pnpm --filter web dev
```

Each folder here is one deployable. It may depend on `packages/`. It does not depend on another app. Details: [architecture.md](../docs/agents/architecture.md).
