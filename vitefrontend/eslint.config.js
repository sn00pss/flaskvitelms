import js from "@eslint/js";
import globals from "globals";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import reactRefreshPlugin from "eslint-plugin-react-refresh";
import tailwindcssPlugin from "eslint-plugin-tailwindcss";

export default [
  {
    ignores: [
      "dist",
      "**/node_modules/**",
      "**/*.d.ts",
      "**/.next/**",
      "**/out/**",
      "**/build/**",
      "public/**",
      "coverage/**",
    ],
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: {
        ...globals.browser,
        ...globals.node,
        ...globals.es2021,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
        sourceType: "module",
      },
    },
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      "react-refresh": reactRefreshPlugin,
      tailwindcss: tailwindcssPlugin,
    },
    rules: {
      ...(js.configs?.recommended?.rules || {}), // Ensure recommended config exists
      ...(reactPlugin.configs?.["jsx-runtime"]?.rules || {}),
      ...(reactHooksPlugin.configs?.recommended?.rules || {}),
      ...(tailwindcssPlugin.configs?.recommended || {}),
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
];
