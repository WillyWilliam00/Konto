#!/usr/bin/env node
// PostToolUse: format with Biome the file Claude just wrote or edited.
// Never blocks: if Biome is not installed or the file is not supported, exits silently.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SUPPORTED = /\.(js|jsx|ts|tsx|mjs|cjs|json|jsonc|css)$/;

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}

const file = input.tool_input?.file_path;
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const biome = join(root, "node_modules", ".bin", "biome");

if (!file || !SUPPORTED.test(file) || !existsSync(file) || !existsSync(biome)) process.exit(0);

spawnSync(
  biome,
  ["check", "--write", "--no-errors-on-unmatched", "--files-ignore-unknown=true", file],
  { cwd: root, stdio: "ignore" },
);
process.exit(0);
