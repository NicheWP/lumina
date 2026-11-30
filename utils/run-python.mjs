#!/usr/bin/env node
// Title: Cross-Platform Python Script Launcher
// Description: Runs Python utilities through the first available Python 3 launcher on macOS, Linux, or Windows.
// Parameter: <script> - Relative or absolute path to the Python script.
// Parameter: [arguments...] - Arguments forwarded unchanged to the script.
// Usage:
//   node utils/run-python.mjs utils/docs-scripts.py
//   npm run docs:scripts

import { spawnSync } from "node:child_process";

const moduleMode = process.argv[2] === "--module";
const [script, ...args] = process.argv.slice(moduleMode ? 3 : 2);

if (!script) {
  console.error(
    "Usage: node utils/run-python.mjs [--module] <script.py|module> [arguments...]",
  );
  process.exit(1);
}

const launchers = [
  { command: "python3", prefix: [] },
  { command: "python", prefix: [] },
  { command: "py", prefix: ["-3"] },
];

for (const { command, prefix } of launchers) {
  const targetArgs = moduleMode ? ["-m", script] : [script];
  const result = spawnSync(command, [...prefix, ...targetArgs, ...args], {
    stdio: "inherit",
  });

  if (result.error?.code === "ENOENT") {
    continue;
  }

  if (result.error) {
    throw result.error;
  }

  process.exit(result.status ?? 1);
}

console.error(
  "Python 3 was not found. Install Python and ensure python3, python, or py is on PATH.",
);
process.exit(1);
