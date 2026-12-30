import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const packageLock = JSON.parse(await readFile(path.join(root, "package-lock.json"), "utf8"));
const npmrc = await readFile(path.join(root, ".npmrc"), "utf8");
const failures = [];
const exactVersion = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const lockRoot = packageLock.packages?.[""] ?? {};
const dependencySections = ["dependencies", "devDependencies", "optionalDependencies"];

const sortedEntries = value =>
  Object.fromEntries(Object.entries(value ?? {}).sort(([left], [right]) => left.localeCompare(right)));

for (const section of dependencySections) {
  const declared = packageJson[section] ?? {};
  const locked = lockRoot[section] ?? {};

  if (JSON.stringify(sortedEntries(declared)) !== JSON.stringify(sortedEntries(locked))) {
    failures.push(`${section} 与 package-lock.json 根节点不一致`);
  }

  for (const [name, version] of Object.entries(declared)) {
    if (!exactVersion.test(version)) {
      failures.push(`${section}.${name} 不是精确版本：${version}`);
      continue;
    }

    const lockedPackage = packageLock.packages?.[`node_modules/${name}`];
    if (!lockedPackage) {
      failures.push(`package-lock.json 缺少 ${name}`);
      continue;
    }
    if (lockedPackage.version !== version) {
      failures.push(`${name} 锁定为 ${lockedPackage.version}，声明为 ${version}`);
    }
    if (!lockedPackage.resolved || !lockedPackage.integrity) {
      failures.push(`${name} 缺少 resolved 或 integrity，无法验证下载内容`);
    }

    try {
      const installed = JSON.parse(
        await readFile(path.join(root, "node_modules", name, "package.json"), "utf8")
      );
      if (installed.version !== version) {
        failures.push(`node_modules/${name} 实际版本为 ${installed.version}，声明为 ${version}`);
      }
    } catch {
      failures.push(`node_modules/${name} 尚未安装；请先执行 npm ci`);
    }
  }
}

if (packageLock.lockfileVersion !== 3) {
  failures.push(`package-lock.json 的 lockfileVersion 应为 3，实际为 ${packageLock.lockfileVersion}`);
}

if (!exactVersion.test(packageJson.engines?.node ?? "")) {
  failures.push(`engines.node 必须是精确版本，实际为 ${packageJson.engines?.node ?? "未设置"}`);
} else if (process.versions.node !== packageJson.engines.node) {
  failures.push(`当前 Node.js 为 ${process.versions.node}，要求 ${packageJson.engines.node}`);
}

const packageManagerMatch = /^npm@(\d+\.\d+\.\d+)$/.exec(packageJson.packageManager ?? "");
if (!packageManagerMatch) {
  failures.push(`packageManager 必须写成 npm@精确版本，实际为 ${packageJson.packageManager ?? "未设置"}`);
} else {
  const npmAgent = /^npm\/(\d+\.\d+\.\d+)/.exec(process.env.npm_config_user_agent ?? "");
  if (npmAgent && npmAgent[1] !== packageManagerMatch[1]) {
    failures.push(`当前 npm 为 ${npmAgent[1]}，要求 ${packageManagerMatch[1]}`);
  }
}

const npmSettings = new Map(
  npmrc
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith("#") && !line.startsWith(";"))
    .map(line => {
      const separator = line.indexOf("=");
      return separator === -1 ? [line, ""] : [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
    })
);

for (const setting of ["save-exact=true", "engine-strict=true", "package-lock=true"]) {
  const [key, expected] = setting.split("=");
  if (npmSettings.get(key) !== expected) {
    failures.push(`.npmrc 缺少 ${setting}`);
  }
}

if (failures.length) {
  console.error("依赖锁定检查失败：");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

const directCount = dependencySections.reduce(
  (count, section) => count + Object.keys(packageJson[section] ?? {}).length,
  0
);
console.log(
  `dependency lock verified: ${directCount} direct packages pinned exactly; Node ${packageJson.engines.node}; ${packageJson.packageManager}`
);
