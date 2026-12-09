#!/usr/bin/env node
// Stop: before Claude reports a task as done, run lint, typecheck and tests
// on the packages touched since origin/main. On failure, block (exit 2) and send
// the error back to Claude, up to 3 times per session: then let it stop, and
// Claude must report the failure to the person (rule in CLAUDE.md).
import { execSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MAX_BLOCKS = 3;
const CODE = /\.(js|jsx|ts|tsx|mjs|cjs|json|jsonc|css)$/;

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {}

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const sh = (cmd) => {
  try {
    return execSync(cmd, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
};

if (!existsSync(join(root, "node_modules"))) process.exit(0);

const base = sh("git rev-parse --verify --quiet origin/main") ? "origin/main" : "HEAD";
const changed = [
  ...sh(`git diff --name-only ${base}`).split("\n"),
  ...sh("git ls-files --others --exclude-standard").split("\n"),
].filter((f) => CODE.test(f));

if (changed.length === 0) process.exit(0);

const steps = [
  [
    "lint",
    [
      "exec",
      "biome",
      "check",
      "--no-errors-on-unmatched",
      "--files-ignore-unknown=true",
      ...changed,
    ],
  ],
  ["typecheck", ["-r", "--if-present", "--filter", `...[${base}]`, "run", "typecheck"]],
  ["test", ["-r", "--if-present", "--filter", `...[${base}]`, "run", "test"]],
];

// If pnpm is not on PATH (mise not activated in the shell), go through `mise exec`.
const hasPnpm = !spawnSync("pnpm", ["--version"], { stdio: "ignore" }).error;
const run = (args) => (hasPnpm ? ["pnpm", args] : ["mise", ["exec", "--", "pnpm", ...args]]);

for (const [name, args] of steps) {
  const [bin, argv] = run(args);
  const r = spawnSync(bin, argv, {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, CI: "1" },
  });
  if (r.status === 0) continue;

  const counter = join(tmpdir(), `konto-stop-${input.session_id ?? "unknown"}`);
  const count = existsSync(counter) ? Number(readFileSync(counter, "utf8")) || 0 : 0;
  if (count >= MAX_BLOCKS) process.exit(0);
  writeFileSync(counter, String(count + 1));

  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n").slice(-60).join("\n");
  process.stderr.write(
    `Check "${name}" failed (attempt ${count + 1}/${MAX_BLOCKS}). Fix it before finishing the task.\n\n${out}\n`,
  );
  process.exit(2);
}
process.exit(0);
