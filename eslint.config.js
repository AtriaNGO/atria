import js from "@eslint/js";
import tseslint from "typescript-eslint";

const ban = (names, msg) => ({ patterns: names.map((n) => ({ group: [n, `${n}/*`], message: msg })) });

export default tseslint.config(
  { ignores: ["tools/**/*.mjs", "**/public/sw.js", "**/dist/**", "**/node_modules/**", "docs/**", ".claude/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  { files: ["packages/domain/**/*.ts"], rules: { "no-restricted-imports": ["error", ban(["@atria/data", "@atria/ui", "@atria/i18n", "react", "dexie"], "domain jest czysty: bez I/O i UI")] } },
  { files: ["packages/data/**/*.ts"], rules: { "no-restricted-imports": ["error", ban(["@atria/ui", "react"], "data nie zna UI")] } },
);
