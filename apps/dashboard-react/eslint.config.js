import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";

import { base } from "@northstar/eslint-config";

export default [
  ...base,
  jsxA11y.flatConfigs.recommended,
  {
    name: "northstar/react",
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
    },
  },
];
