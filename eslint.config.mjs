import nextConfig from "eslint-config-next";
import localTheme from "./eslint-rules/no-hardcoded-colors.mjs";

const config = [
  {
    ignores: ["docs/**", ".next/**", "public/**", "scripts/**", ".worktrees/**", "eslint-rules/**"],
  },
  ...nextConfig,
  {
    plugins: { local: localTheme },
    rules: {
      // React Compiler rules: intentional patterns in this codebase
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/incompatible-library": "warn",
      // Guard the #373 cleanup: no inline colors that bypass theme-switching.
      "local/no-hardcoded-colors": "error",
    },
  },
  {
    // Tests/specs reference GitHub issues (e.g. "(#358)") in describe/it titles,
    // which look like 3-digit hex. They render no UI, so the color guard is off.
    files: ["**/*.test.ts", "**/*.test.tsx", "e2e/**"],
    rules: { "local/no-hardcoded-colors": "off" },
  },
];

export default config;
