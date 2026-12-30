import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { APP_VERSION, formatVersion } from "../../src/app-version.ts";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

test("版本号：package.json 与 package-lock.json 保持同一合法 SemVer 版本", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(projectRoot, "package.json"), "utf8"));
  const lock = JSON.parse(fs.readFileSync(path.join(projectRoot, "package-lock.json"), "utf8"));
  assert.match(pkg.version, semver, "package.json 的 version 必须是合法 SemVer");
  assert.equal(lock.version, pkg.version, "package-lock.json 根节点 version 需与 package.json 一致");
  assert.equal(lock.packages?.[""]?.version, pkg.version, "package-lock.json packages[\"\"] 的 version 需与 package.json 一致");
});

test("版本号：首页版本徽标来自构建时注入的 package.json 版本，不在组件里硬编码", () => {
  const webpackConfig = fs.readFileSync(path.join(projectRoot, "webpack.config.cjs"), "utf8");
  assert.match(webpackConfig, /__APP_VERSION__:\s*JSON\.stringify\(packageJson\.version\)/, "webpack 需从 package.json.version 注入 __APP_VERSION__");

  const header = fs.readFileSync(path.join(projectRoot, "src/components/AppHeader.tsx"), "utf8");
  assert.match(header, /import\s*\{\s*APP_VERSION,\s*formatVersion\s*\}\s*from\s*"\.\.\/app-version"/);
  assert.match(header, /className="brand-version"/, "AppHeader 需渲染 .brand-version 版本徽标");
  assert.match(header, /\{formatVersion\(APP_VERSION\)\}/, "徽标内容需由 formatVersion(APP_VERSION) 生成");
  assert.doesNotMatch(header, /\bv\d+\.\d+\.\d+\b/, "AppHeader 不应硬编码版本号");

  const pkg = JSON.parse(fs.readFileSync(path.join(projectRoot, "package.json"), "utf8"));
  assert.equal(formatVersion(pkg.version), `v${pkg.version}`);
  assert.equal(formatVersion("2.1.3"), "v2.1.3");
  assert.equal(formatVersion("v2.1.3"), "v2.1.3");
  assert.equal(formatVersion("  "), "v0.0.0");
  // 未经过 webpack 注入（如测试环境）时回退为 0.0.0，不抛错
  assert.equal(APP_VERSION, "0.0.0");
});
