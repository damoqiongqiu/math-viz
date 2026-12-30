/**
 * 按 SemVer 更新 package.json 的 version，并同步 package-lock.json 根部与 packages[""] 的版本号，
 * 保证「唯一来源」与 lockfile 一致；页面上的版本徽标由构建时读取 package.json 注入，无需再改任何页面代码。
 *
 * 用法：
 *   npm run version:bump -- patch|minor|major   # 递增对应位（同时清除预发布后缀）
 *   npm run version:bump -- 2.3.0               # 直接指定版本号
 *   npm run version:bump -- patch --dry-run     # 只打印结果，不写文件
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packagePath = path.join(root, "package.json");
const lockPath = path.join(root, "package-lock.json");

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const target = args.find(arg => !arg.startsWith("--")) ?? "";

function fail(message) {
  console.error(`version:bump: ${message}`);
  console.error("用法：npm run version:bump -- patch|minor|major|<x.y.z> [--dry-run]");
  process.exit(1);
}

function parse(version, label) {
  const match = SEMVER.exec(version);
  if (!match) fail(`${label} 当前版本不是合法 SemVer：${version}`);
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), prerelease: match[4] ?? null };
}

function nextVersion(current, spec) {
  if (spec === "patch" || spec === "minor" || spec === "major") {
    const { major, minor, patch } = parse(current, "package.json");
    if (spec === "major") return `${major + 1}.0.0`;
    if (spec === "minor") return `${major}.${minor + 1}.0`;
    return `${major}.${minor}.${patch + 1}`;
  }
  if (SEMVER.test(spec)) return spec;
  fail(`无法识别的版本参数：${spec || "(空)"}`);
}

const packageJson = JSON.parse(await readFile(packagePath, "utf8"));
const packageLock = JSON.parse(await readFile(lockPath, "utf8"));
const current = String(packageJson.version ?? "");
const next = nextVersion(current, target);

if (next === current) fail(`新版本与当前版本相同：${current}`);

if (!dryRun) {
  packageJson.version = next;
  if (packageLock.version !== undefined) packageLock.version = next;
  if (packageLock.packages?.[""]) packageLock.packages[""].version = next;
  await writeFile(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`, "utf8");
  await writeFile(lockPath, `${JSON.stringify(packageLock, null, 2)}\n`, "utf8");
}

console.log(
  `${dryRun ? "[dry-run] 仅预览，未写入文件：" : ""}版本号 ${current} → ${next}${dryRun ? "" : "（已同步 package.json 与 package-lock.json）"}`
);
console.log("下一步：npm run build 重新构建，首页左上角版本徽标会自动显示新版本；提交时把两个版本文件一起提交。");
