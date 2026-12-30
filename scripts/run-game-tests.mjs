import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tests = readdirSync(path.join(root, "tests/games"))
  .filter(filename => filename.startsWith("verify_") && filename.endsWith(".mjs"))
  .sort();

for (const test of tests) {
  const result = spawnSync(process.execPath, [path.join(root, "tests/games", test)], {
    cwd: root,
    stdio: "inherit"
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log(`game verification passed: ${tests.length} mathematical test suites`);
