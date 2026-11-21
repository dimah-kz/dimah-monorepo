import { baseConfig, prettierConfig } from "@repo/eslint-config/base"
import { defineConfig } from "eslint/config"
import globals from "globals"

export default defineConfig(
  baseConfig,
  {
    name: "repo/scripts",
    files: ["scripts/**/*.{js,mjs,cjs}"],
    languageOptions: { globals: globals.node },
  },
  prettierConfig
)
