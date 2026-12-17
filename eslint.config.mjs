// Lints the Node side (api/, server/, scripts/, tests/). Browser sources in src/ are legacy global-scope scripts and are syntax-checked by the build instead.
export default [
  { ignores: ["dist/**", "node_modules/**", "src/**", "public/**"] },
  { files: ["**/*.js", "**/*.mjs"], languageOptions: { ecmaVersion: "latest", sourceType: "commonjs", globals: { process: "readonly", require: "readonly", module: "writable", console: "readonly", __dirname: "readonly", fetch: "readonly", Buffer: "readonly", AbortSignal: "readonly", URL: "readonly", URLSearchParams: "readonly", setTimeout: "readonly", clearTimeout: "readonly" } },
    rules: { "no-undef": "error", "no-unused-vars": ["warn", { args: "none", caughtErrors: "none" }], "no-dupe-keys": "error", "no-unreachable": "error" } },
  { files: ["**/*.mjs"], languageOptions: { sourceType: "module" } },
];
