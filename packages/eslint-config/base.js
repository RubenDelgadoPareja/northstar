import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

/**
 * Base TypeScript ESLint config shared by every Northstar app and package.
 * Consumers spread it and append their own stack-specific sections:
 *
 *   import { base } from "@northstar/eslint-config";
 *   export default [...base];
 */
export const base = [
  { ignores: ["dist/**", "coverage/**", ".turbo/**", "node_modules/**"] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    // TS-only rules: without this `files` guard they also apply to non-TS
    // files (e.g. Angular templates parsed by other parsers).
    files: ["**/*.{ts,tsx,mts,cts}"],
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "no-console": ["error", { allow: ["info", "warn", "error"] }],
    },
  },
];

export default base;
