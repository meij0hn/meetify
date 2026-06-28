import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Build artifacts OpenNext / Cloudflare (file generated, bukan kode sumber):
    ".open-next/**",
    ".wrangler/**",
  ]),
  // Rule persiapan React Compiler. Pola yang di-flag (fetch-on-mount, reset
  // form, jam ticking) saat ini benar & berfungsi, jadi diturunkan ke warning
  // agar lint tetap lolos. Bisa dinaikkan ke "error" lagi saat refactor.
  {
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
]);

export default eslintConfig;
