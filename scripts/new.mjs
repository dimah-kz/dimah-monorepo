#!/usr/bin/env node
/**
 * Adds an empty workspace package or a minimal Next.js app.
 *
 *   pnpm new package billing
 *   pnpm new app web
 */
import { execFileSync } from "node:child_process"
import { access, mkdir, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import { pathToFileURL } from "node:url"

const require = createRequire(import.meta.url)

const USAGE = `Usage: pnpm new <package|app> <name>

  pnpm new package billing   creates packages/billing (@repo/billing)
  pnpm new app web           creates apps/web (Next.js)

Then run pnpm install.
`

const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/

/** Short names of the tooling packages. A second `@repo/eslint-config` would collide. */
const RESERVED_PACKAGES = new Set([
  "eslint-config",
  "typescript-config",
  "vitest-config",
])

export class UserError extends Error {}

/**
 * @param {string[]} argv
 * @returns {{ kind: "package" | "app", name: string }}
 */
export function parseArgs(argv) {
  if (argv.length === 0 || argv[0] === "--help" || argv[0] === "-h") {
    throw new UserError(USAGE.trimEnd())
  }

  const [kind, name, ...rest] = argv
  if ((kind !== "package" && kind !== "app") || !name || rest.length > 0) {
    throw new UserError(USAGE.trimEnd())
  }
  if (!NAME.test(name)) {
    throw new UserError(
      `Name "${name}" must be kebab-case: a letter, then letters, numbers or single hyphens.`
    )
  }
  if (kind === "package" && RESERVED_PACKAGES.has(name)) {
    throw new UserError(
      `Name "${name}" is already used by a tooling package (@repo/${name}).`
    )
  }
  return { kind, name }
}

/**
 * @param {string} root
 * @param {{ kind: "package" | "app", name: string }} item
 */
export async function createItem(root, item) {
  const folder = item.kind === "app" ? "apps" : "packages"
  const dir = path.join(root, folder, item.name)
  if (await exists(dir)) {
    throw new UserError(`${folder}/${item.name} already exists.`)
  }

  const files =
    item.kind === "app" ? appFiles(item.name) : packageFiles(item.name)
  for (const [relative, contents] of Object.entries(files)) {
    const file = path.join(dir, relative)
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, contents, { flag: "wx" })
  }
  formatDir(dir)
  return dir
}

/** Matches `.prettierrc` when `dir` is inside this repo. No-ops before install. */
function formatDir(dir) {
  let bin
  try {
    bin = path.join(
      path.dirname(require.resolve("prettier/package.json")),
      "bin",
      "prettier.cjs"
    )
  } catch {
    return
  }
  execFileSync(process.execPath, [bin, "--write", "."], {
    cwd: dir,
    stdio: "ignore",
  })
}

/** @param {string} name */
export function packageFiles(name) {
  const pkg = `@repo/${name}`
  return {
    "package.json": json({
      name: pkg,
      version: "0.0.0",
      private: true,
      type: "module",
      exports: { ".": "./src/index.ts" },
      scripts: {
        lint: "eslint",
        test: "vitest run --passWithNoTests",
        typecheck: "tsc --noEmit",
      },
      devDependencies: {
        "@repo/eslint-config": "workspace:*",
        "@repo/typescript-config": "workspace:*",
        "@repo/vitest-config": "workspace:*",
        eslint: "catalog:",
        typescript: "catalog:",
        vitest: "catalog:",
      },
    }),
    "tsconfig.json": json({
      extends: "@repo/typescript-config/base.json",
      include: ["src", "vitest.config.ts"],
    }),
    "eslint.config.js":
      'import { config } from "@repo/eslint-config/base"\n\nexport default config\n',
    "vitest.config.ts":
      'import { nodeConfig } from "@repo/vitest-config"\n\nexport default nodeConfig()\n',
    "src/index.ts":
      "/** Public entry. Export this package's API from here. */\nexport {}\n",
    "README.md": `# ${pkg}

Shared package. TypeScript source is compiled by the app that imports it; add the package name to \`transpilePackages\` in that app's \`next.config.ts\`. \`tsc\` only typechecks.

\`src/index.ts\` is an empty public entry. Replace it with this package's API.

| Command | Runs |
| --- | --- |
| \`pnpm --filter ${pkg} lint\` | ESLint |
| \`pnpm --filter ${pkg} typecheck\` | \`tsc --noEmit\` |
| \`pnpm --filter ${pkg} test\` | Vitest. Passes with no tests until you add \`src/**/*.test.ts\` |
`,
  }
}

/** @param {string} name */
export function appFiles(name) {
  return {
    "package.json": json({
      name,
      version: "0.0.0",
      private: true,
      type: "module",
      scripts: {
        build: "next build",
        dev: "next dev",
        lint: "eslint",
        start: "next start",
        test: "vitest run --passWithNoTests",
        typecheck: "next typegen && tsc --noEmit",
      },
      dependencies: {
        next: "catalog:",
        react: "catalog:",
        "react-dom": "catalog:",
      },
      devDependencies: {
        "@repo/eslint-config": "workspace:*",
        "@repo/typescript-config": "workspace:*",
        "@repo/vitest-config": "workspace:*",
        "@types/node": "catalog:",
        "@types/react": "catalog:",
        "@types/react-dom": "catalog:",
        eslint: "catalog:",
        typescript: "catalog:",
        vitest: "catalog:",
      },
    }),
    "tsconfig.json": json({
      extends: "@repo/typescript-config/nextjs.json",
      compilerOptions: {
        paths: { "@/*": ["./src/*"] },
      },
      include: [
        "next-env.d.ts",
        "**/*.ts",
        "**/*.tsx",
        ".next/types/**/*.ts",
        ".next/dev/types/**/*.ts",
        "**/*.mts",
      ],
      exclude: ["node_modules"],
    }),
    "next.config.ts": `import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  poweredByHeader: false,
}

export default nextConfig
`,
    "eslint.config.js":
      'import { nextJsConfig } from "@repo/eslint-config/next-js"\n\nexport default nextJsConfig\n',
    "vitest.config.ts":
      'import { nodeConfig } from "@repo/vitest-config"\n\nexport default nodeConfig()\n',
    "src/app/layout.tsx": `import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
  title: "${name}",
  description: "Next.js app in this workspace.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
`,
    "src/app/page.tsx": `export default function Page() {
  return (
    <main>
      <h1>${name}</h1>
    </main>
  )
}
`,
    "AGENTS.md": `# apps/${name}

Next.js app. The root [AGENTS.md](../../AGENTS.md) applies here.

- \`@/\` is \`src/\`.
- \`typecheck\` runs \`next typegen\` before \`tsc\`.
- Docs for the installed Next.js are in \`node_modules/next/dist/docs/\`.
- Add a workspace package to \`transpilePackages\` in \`next.config.ts\` when this app imports it.
`,
    "README.md": `# ${name}

Next.js app in this workspace. Routes and UI live here. Shared code goes in \`packages/\`.

\`\`\`bash
pnpm --filter ${name} dev
pnpm --filter ${name} build
\`\`\`

\`@/\` maps to \`src/\`. Guide: [architecture.md](../../docs/agents/architecture.md).
`,
  }
}

/** @param {unknown} value */
function json(value) {
  return `${JSON.stringify(value, null, 2)}\n`
}

/** @param {string} target */
async function exists(target) {
  try {
    await access(target)
    return true
  } catch {
    return false
  }
}

function isDirectRun() {
  const entry = process.argv[1]
  if (!entry) return false
  return (
    import.meta.url.toLowerCase() ===
    pathToFileURL(path.resolve(entry)).href.toLowerCase()
  )
}

if (isDirectRun()) {
  try {
    const item = parseArgs(process.argv.slice(2))
    await createItem(process.cwd(), item)
    const where = item.kind === "app" ? "apps" : "packages"
    const label = item.kind === "app" ? item.name : `@repo/${item.name}`
    console.log(`Created ${where}/${item.name} (${label}).`)
    console.log("Run pnpm install before using it.")
  } catch (error) {
    if (error instanceof UserError) {
      console.error(error.message)
      process.exitCode = 1
    } else {
      throw error
    }
  }
}
