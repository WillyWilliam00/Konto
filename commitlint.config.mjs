export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [2, "always", ["app", "server", "shared", "db", "ci", "docs", "deps", "repo"]],
    "header-max-length": [2, "always", 100],
  },
};
