import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // App Router root layouts render <head> directly; this rule targets the Pages Router.
    rules: { "@next/next/no-head-element": "off" },
  },
  {
    // Three.js scenes ported as-is from the static site.
    files: ["src/three/**/*.js"],
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-unused-expressions": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "public/**", "next-env.d.ts"]),
]);
