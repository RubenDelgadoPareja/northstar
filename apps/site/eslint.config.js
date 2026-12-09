import { base } from "@northstar/eslint-config";
import tseslint from "typescript-eslint";

import astro from "eslint-plugin-astro";

export default tseslint.config(
  {
    ignores: ["dist/**", ".astro/**", "node_modules/**", "playwright-report/**", "test-results/**"],
  },
  ...base,
  ...astro.configs.recommended,
);
