import assert from "node:assert/strict"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import test from "node:test"

import { createItem, packageFiles, parseArgs, UserError } from "./new.mjs"

test("parseArgs accepts a package and an app", () => {
  assert.deepEqual(parseArgs(["package", "billing"]), {
    kind: "package",
    name: "billing",
  })
  assert.deepEqual(parseArgs(["app", "web"]), { kind: "app", name: "web" })
})

test("parseArgs rejects a bad invocation", () => {
  for (const argv of [[], ["--help"], ["library", "web"], ["package"]]) {
    assert.throws(() => parseArgs(argv), UserError)
  }
  assert.throws(() => parseArgs(["package", "Billing"]), UserError)
  assert.throws(() => parseArgs(["package", "a_b"]), UserError)
  assert.throws(() => parseArgs(["package", "../x"]), UserError)
  assert.throws(() => parseArgs(["app", "web", "extra"]), UserError)
})

test("parseArgs rejects tooling package names", () => {
  assert.throws(() => parseArgs(["package", "eslint-config"]), UserError)
  assert.deepEqual(parseArgs(["app", "eslint-config"]), {
    kind: "app",
    name: "eslint-config",
  })
})

test("package files use the workspace conventions", () => {
  const files = packageFiles("billing")
  const manifest = JSON.parse(files["package.json"])
  assert.equal(manifest.name, "@repo/billing")
  assert.equal(manifest.exports["."], "./src/index.ts")
  assert.equal(manifest.devDependencies.vitest, "catalog:")
  assert.equal(manifest.devDependencies["@repo/eslint-config"], "workspace:*")
  assert.match(files["src/index.ts"], /export \{\}/)
  assert.match(files["eslint.config.js"], /@repo\/eslint-config\/base/)
})

test("createItem writes a package and refuses to overwrite it", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "dimah-monorepo-"))
  try {
    await createItem(root, { kind: "package", name: "billing" })
    const manifest = JSON.parse(
      await readFile(
        path.join(root, "packages", "billing", "package.json"),
        "utf8"
      )
    )
    assert.equal(manifest.name, "@repo/billing")
    await assert.rejects(
      createItem(root, { kind: "package", name: "billing" }),
      UserError
    )
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})

test("createItem writes a Next.js app", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "dimah-monorepo-"))
  try {
    await createItem(root, { kind: "app", name: "web" })
    const manifest = JSON.parse(
      await readFile(path.join(root, "apps", "web", "package.json"), "utf8")
    )
    assert.equal(manifest.name, "web")
    assert.equal(manifest.dependencies.next, "catalog:")
    assert.match(manifest.scripts.typecheck, /next typegen/)
    const page = await readFile(
      path.join(root, "apps", "web", "src", "app", "page.tsx"),
      "utf8"
    )
    assert.match(page, /<h1>web<\/h1>/)
    const config = await readFile(
      path.join(root, "apps", "web", "next.config.ts"),
      "utf8"
    )
    assert.match(config, /poweredByHeader: false/)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
