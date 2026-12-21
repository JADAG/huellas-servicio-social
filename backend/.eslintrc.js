module.exports = {
  root: true, // Make sure eslint picks up the config at the root of the project
  env: {
    browser: true, // Enables browser globals like window and document
    es2021: true, // Enables ES2021 globals (e.g. Promise)
    node: true, // Enables Node.js global variables and Node.js scoping
  },
  parserOptions: {
    ecmaVersion: 12, // Use the latest ecmascript standard
    sourceType: "module", // Allows using import/export statements
  },
  plugins: [
    "@typescript-eslint", // TypeScript specific linting rules
    "prettier", // Prettier plugin
  ],
  extends: [
    "eslint:recommended", // Use recommended rules
    "plugin:@typescript-eslint/recommended", // Recommended rules from the @typescript-eslint/eslint-plugin
    "plugin:prettier/recommended", // Enables eslint-plugin-prettier and displays prettier errors as ESLint errors. Make sure this is always the last configuration in the extends array.
  ],
  rules: {
    "prettier/prettier": "error", // Make Prettier errors actual errors
    "@typescript-eslint/explicit-module-boundary-types": "off",
    "@typescript-eslint/no-explicit-any": "off",
  },
};
