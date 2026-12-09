export default [
  {
    ignores: [
      ".gemini/.gemini/**",
      ".gemini/tmp/**",
      "node_modules/**",
      ".gemini/node_modules/**",
    ],
  },
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      // Use core.* instead of console.* in GitHub workflow scripts
      "no-console": "error",
    },
  },
  {
    files: [".gemini/**/*.js", "gemini-dir-update.js"],
    rules: {
      // Local agent platform, orchestrator, skills, and hooks run in terminal and report via console
      "no-console": "off",
    },
  },
];
