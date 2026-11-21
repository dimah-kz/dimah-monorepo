# Packages

No shared package ships with the template. Create one when two apps, or an app and another package, need the same code:

```bash
pnpm new package billing
pnpm install
```

The folder becomes `@repo/billing` and exports TypeScript from `src/index.ts`. Details: [architecture.md](../docs/agents/architecture.md).
