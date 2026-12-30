import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  manifest,
  projectRoot,
  readInlineBehaviorSource,
  readPageSource,
  renderPageHtml,
  resolvePageAsset
} from "../../scripts/lib/page-source.mjs";

const ALLOWED_SHARED = new Set([
  "assets/ordinary-lesson.js",
  "assets/ordinary-cube-observer.js",
  "assets/boost-practice-coach.js",
  "games/fold-game.bundle.js"
]);

test("181 个页面全部为 React 组件，旧 HTML 字符串模块与 LegacyPage 已清零", () => {
  assert.equal(manifest.pages.length, 181);
  const counts = { ordinary: 0, boost: 0, games: 0 };
  const dataPages = [];
  const handwritten = [];
  for (const page of manifest.pages) {
    counts[page.kind] += 1;
    assert.equal(page.migration, undefined, `${page.id} 不应保留迁移标记 migration`);
    assert.equal(page.headHtml, undefined, `${page.id} 不应保留 headHtml`);
    assert.equal(page.contentModule, undefined, `${page.id} 不应保留 contentModule`);
    const componentSource = fs.readFileSync(path.join(projectRoot, page.componentModule), "utf8");
    assert.ok(!componentSource.includes("LegacyPage"), `${page.id} 仍在引用 LegacyPage`);
    assert.ok(!componentSource.includes("dangerouslySetInnerHTML"), `${page.id} 仍注入 HTML`);
    assert.ok(!componentSource.includes("bodyHtml"), `${page.id} 仍读取 bodyHtml`);
    if (page.dataModule) {
      dataPages.push(page);
      const dataSource = fs.readFileSync(path.join(projectRoot, page.dataModule), "utf8");
      assert.ok(!dataSource.includes('"bodyHtml"'), `${page.id} 内容模块仍是 HTML 字符串`);
      assert.ok(componentSource.includes("createContentPage(page"), `${page.id} 薄组件未复用页面工厂`);
    } else {
      handwritten.push(page);
      assert.ok(!componentSource.includes("createContentPage"), `${page.id} 手写页面不应走内容树工厂`);
    }
  }
  assert.deepEqual(counts, { ordinary: 93, boost: 77, games: 11 });
  assert.equal(dataPages.length, 171);
  assert.equal(handwritten.length, 10);
  assert.ok(!fs.existsSync(path.join(projectRoot, "src/components/LegacyPage.tsx")));
  assert.ok(!fs.existsSync(path.join(projectRoot, "src/types/legacy.ts")));
});

test("结构化内容页：内容树可还原完整页面，行为模块与样式引用齐全", () => {
  let behaviorCount = 0;
  for (const page of manifest.pages.filter(item => item.dataModule)) {
    const sourcePage = readPageSource(page.sourcePath);
    const html = renderPageHtml(sourcePage);
    assert.equal((html.match(/<h1[\s>]/gi) || []).length, 1, `${page.id} 应有且只有一个 h1`);
    assert.ok(sourcePage.bodyHtml.length > 200, `${page.id} 内容过短`);
    assert.ok(sourcePage.scripts.length > 0, `${page.id} 缺少脚本/行为`);
    for (const script of sourcePage.scripts) {
      if ("code" in script) {
        assert.ok(script.code.length > 0, `${page.id} 行为模块为空`);
        behaviorCount += 1;
      } else {
        const normalized = script.shared.split("?")[0];
        assert.ok(ALLOWED_SHARED.has(normalized), `${page.id} 使用了未知共享脚本 ${script.shared}`);
      }
    }
    const styles = [...sourcePage.headHtml.matchAll(/(?:href|src)=["']([^"']+)["']/gi)].map(match => match[1]);
    for (const reference of styles) {
      if (/^(?:#|data:|https?:|javascript:)/i.test(reference)) continue;
      assert.ok(fs.existsSync(resolvePageAsset(page.sourcePath, reference)), `${page.id} 样式不存在 ${reference}`);
    }
    const raw = fs.readFileSync(path.join(projectRoot, page.dataModule), "utf8");
    const start = raw.indexOf("{", raw.indexOf("export const page"));
    const model = JSON.parse(raw.slice(start, raw.lastIndexOf("}") + 1));
    assert.ok(Array.isArray(model.content) && model.content.length > 0, `${page.id} 内容树为空`);
    for (const script of model.scripts) {
      if (script.kind === "page") {
        const code = readInlineBehaviorSource(model.id, script.index);
        assert.ok(code.length > 0, `${page.id} 行为源码缺失 #${script.index}`);
      }
    }
  }
  assert.equal(behaviorCount, 197);
});

function collectTsxFiles(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...collectTsxFiles(full));
    else if (entry.isFile() && entry.name.endsWith(".tsx")) files.push(full);
  }
  return files.sort();
}

test("每个 React 组件文件头部都有中文功能/学习内容注释", () => {
  const files = collectTsxFiles(path.join(projectRoot, "src"));
  assert.equal(files.length, 209, "组件数量变化时请同步检查注释覆盖");
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    const relative = path.relative(projectRoot, file);
    assert.ok(source.startsWith("/**"), `${relative} 头部缺少注释块`);
    const end = source.indexOf("*/");
    assert.ok(end > 0 && end < 700, `${relative} 头部注释过长或未闭合`);
    const comment = source.slice(0, end);
    assert.match(comment, /[\u4e00-\u9fff]/, `${relative} 头部注释需要中文说明`);
    assert.ok(comment.length >= 20, `${relative} 头部注释内容过短`);
  }
  for (const page of manifest.pages.filter(item => item.dataModule)) {
    const source = fs.readFileSync(path.join(projectRoot, page.componentModule), "utf8");
    const comment = source.slice(0, source.indexOf("*/"));
    assert.match(comment, /学习内容：/, `${page.id} 页面组件注释缺少“学习内容：”`);
    assert.match(comment, /组件职责：/, `${page.id} 页面组件注释缺少“组件职责：”`);
  }
});

test("目录、文件名与页面 URL 只使用英文 slug", () => {
  const asciiPath = /^[A-Za-z0-9/_.?=&%()-]+$/;
  for (const page of manifest.pages) {
    assert.match(page.sourcePath, /^(ordinary|boost|games)\/[a-z0-9-]+\.html$/, `${page.id} sourcePath 不是英文 slug`);
    assert.equal(page.outputPath, page.sourcePath, `${page.id} outputPath 应与 sourcePath 一致`);
    assert.match(page.componentModule, /^src\/pages\/(ordinary|boost|games)\/page-\d{3}\.tsx$/, `${page.id} 组件路径不是英文`);
    if (page.dataModule) {
      assert.match(page.dataModule, /^src\/content\/pages\/(ordinary|boost|games)\/page-\d{3}\.ts$/, `${page.id} 数据路径不是英文`);
      for (const script of readPageSource(page.sourcePath).scripts) {
        if ("src" in script) assert.match(script.src, asciiPath, `${page.id} 共享脚本路径含非英文：${script.src}`);
      }
    }
  }
  const files = collectTsxFiles(path.join(projectRoot, "src"));
  for (const file of files) {
    const relative = path.relative(projectRoot, file);
    assert.match(relative, asciiPath, `组件路径含非英文：${relative}`);
  }
  for (const entry of fs.readdirSync(path.join(projectRoot, "src/static/site"), { recursive: true })) {
    assert.ok(!/[^\x00-\x7F]/.test(String(entry)), `静态资源路径含非英文字符：${entry}`);
  }
  const catalog = JSON.parse(fs.readFileSync(path.join(projectRoot, "src/data/catalog.json"), "utf8"));
  for (const item of catalog) {
    assert.equal(item.href, `ordinary/${item.id}.html`, `${item.id} 目录链接应为英文 URL`);
  }
});

test("图标与样式只使用 npm 模块本地打包，不引用网络 CDN 或远程图标字体", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(projectRoot, "package.json"), "utf8"));
  const lock = JSON.parse(fs.readFileSync(path.join(projectRoot, "package-lock.json"), "utf8"));
  assert.ok(pkg.dependencies["@ant-design/icons"], "缺少 @ant-design/icons npm 依赖");
  for (const [name, version] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
    assert.match(version, /^\d+\.\d+\.\d+$/, `${name} 必须使用精确版本`);
  }
  assert.equal(
    lock.packages["node_modules/@ant-design/icons"]?.version,
    pkg.dependencies["@ant-design/icons"],
    "package-lock 中的 @ant-design/icons 版本需与 package.json 一致"
  );

  const sourceFiles = [];
  (function walk(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const full = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx|css|js|html)$/.test(entry.name)) sourceFiles.push(full);
    }
  })(path.join(projectRoot, "src"));

  let iconImports = 0;
  for (const file of sourceFiles) {
    const source = fs.readFileSync(file, "utf8").replaceAll("http://www.w3.org/2000/svg", "");
    const relative = path.relative(projectRoot, file);
    assert.ok(!/https?:\/\//i.test(source), `${relative} 引用了网络地址，图标/样式必须走 npm 本地模块`);
    assert.ok(!/(?:@import\s+url\(\s*["']?\/\/|fonts\.googleapis|cdnjs|unpkg\.com|jsdelivr\.net|use\.fontawesome)/i.test(source), `${relative} 引用了远程字体/CDN`);
    if (source.includes('from "@ant-design/icons"')) iconImports += 1;
  }
  assert.ok(iconImports >= 6, "首页/页头/实验台/侧栏/三关等组件应统一从 @ant-design/icons 引入图标");
});

test("普通区页面复用共享 React 侧栏 CourseSidebar，不再保留重复的目录脚本与数据", () => {
  const runtimeSource = fs.readFileSync(
    path.join(projectRoot, "src/components/content/ContentLessonPage.tsx"),
    "utf8"
  );
  assert.ok(runtimeSource.includes("CourseSidebar"), "ContentLessonPage 应复用 CourseSidebar");
  assert.ok(runtimeSource.includes('page.id.startsWith("ordinary/")'), "普通区页面应挂载共享侧栏");
  assert.ok(!fs.existsSync(path.join(projectRoot, "src/static/site/ordinary/catalog-sidebar.js")));
  for (const page of manifest.pages.filter(item => item.kind === "ordinary" && item.dataModule)) {
    const source = fs.readFileSync(path.join(projectRoot, page.dataModule), "utf8");
    assert.ok(!source.includes("catalog-sidebar"), `${page.id} 不应再挂载旧侧栏脚本`);
  }
});
