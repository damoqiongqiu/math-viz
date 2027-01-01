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
  "assets/renjiao-lesson.js",
  "assets/renjiao-cube-observer.js",
  "assets/sujiao-lesson.js",
  "assets/sujiao-cube-observer.js",
  "assets/boost-practice-coach.js",
  "games/fold-game.bundle.js"
]);

const SUJIAO_FORBIDDEN = [
  /(?:from|import)\s+["'][^"']*(?:pages|content\/pages|content\/behaviors|features)\/renjiao\//,
  /from\s+["'][^"']*(?:pages|features)\/(?!sujiao\/)/,
  /EditionLessonPage|applyEditionChrome|useEditionLesson|SourcePage/
];

/** 读取苏教版源文件并断言它不引用任何人教版页面、特性、资源或版本映射上下文。 */
function assertSujiaoIndependent(file) {
  const source = fs.readFileSync(path.join(projectRoot, file), "utf8");
  for (const pattern of SUJIAO_FORBIDDEN) {
    assert.ok(!pattern.test(source), `${file} 不得引用人教版页面/组件：${pattern}`);
  }
  assert.ok(!/renjiao|Renjiao/.test(source), `${file} 仍出现 renjiao 标识`);
  return source;
}

function collectTsxFiles(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...collectTsxFiles(full));
    else if (entry.isFile() && entry.name.endsWith(".tsx")) files.push(full);
  }
  return files.sort();
}

function collectFiles(directory, pattern) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...collectFiles(full, pattern));
    else if (entry.isFile() && pattern.test(entry.name)) files.push(full);
  }
  return files.sort();
}

test("1007 个页面全部为 React 组件，旧 HTML 字符串模块与 LegacyPage 已清零", () => {
  assert.equal(manifest.pages.length, 1007);
  const counts = { renjiao: 0, boost: 0, games: 0, sujiao: 0, catalog: 0, exam: 0, beijing: 0, shanghai: 0, beishida: 0, qingdao: 0, qingdao54: 0, xinan: 0, jijiao: 0, mindmap: 0, regional: 0 };
  const dataPages = [];
  const handwritten = [];
  for (const page of manifest.pages) {
    counts[page.kind] = (counts[page.kind] ?? 0) + 1;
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
  assert.deepEqual(counts, { renjiao: 94, boost: 77, games: 11, sujiao: 128, catalog: 9, exam: 9, beijing: 110, shanghai: 72, beishida: 110, qingdao: 111, qingdao54: 94, xinan: 90, jijiao: 82, mindmap: 9, regional: 1 });
  assert.equal(dataPages.length, 285);
  assert.equal(dataPages.filter(page => page.kind === "sujiao").length, 114);
  assert.equal(handwritten.length, 722);
  assert.equal(handwritten.filter(page => page.kind === "sujiao").length, 14);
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
  assert.equal(behaviorCount, 345);
});

test("每个 React 组件文件头部都有中文功能/学习内容注释", () => {
  const files = collectTsxFiles(path.join(projectRoot, "src"));
  assert.equal(files.length, 1059, "组件数量变化时请检查注释覆盖");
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
  for (const page of manifest.pages.filter(item => item.dataModule || item.kind === "sujiao")) {
    const source = fs.readFileSync(path.join(projectRoot, page.componentModule), "utf8");
    const comment = source.slice(0, source.indexOf("*/"));
    assert.match(comment, /学习内容：/, `${page.id} 页面组件注释缺少“学习内容：”`);
    assert.match(comment, /组件职责：/, `${page.id} 页面组件注释缺少“组件职责：”`);
  }
});

test("目录、文件名与页面 URL 只使用英文 slug", () => {
  const asciiPath = /^[A-Za-z0-9/_.?=&%()-]+$/;
  for (const page of manifest.pages) {
    assert.match(page.sourcePath, /^(renjiao|boost|games|sujiao|beijing|shanghai|beishida|qingdao|qingdao54|xinan|jijiao|papers)\/[a-z0-9-]+\.html$/, `${page.id} sourcePath 不是英文 slug`);
    assert.equal(page.outputPath, page.sourcePath, `${page.id} outputPath 应与 sourcePath 一致`);
    if (page.kind === "sujiao") {
      assert.match(page.componentModule, /^src\/pages\/sujiao\/[a-z0-9-]+\.tsx$/, `${page.id} 苏教版组件路径不是英文 slug`);
    } else if (page.kind === "catalog") {
      assert.match(page.componentModule, /^src\/pages\/catalog\/(renjiao|sujiao|beijing|shanghai|beishida|qingdao|qingdao54|xinan|jijiao)\.tsx$/, `${page.id} 目录页组件路径不正确`);
    } else if (page.kind === "exam") {
      assert.match(page.componentModule, /^src\/pages\/exam\/(renjiao|sujiao|beijing|shanghai|beishida|qingdao|qingdao54|xinan|jijiao)\.tsx$/, `${page.id} 试卷页组件路径不正确`);
    } else if (page.kind === "beijing" || page.kind === "shanghai" || page.kind === "beishida" || page.kind === "qingdao" || page.kind === "qingdao54" || page.kind === "xinan" || page.kind === "jijiao") {
      assert.match(page.componentModule, /^src\/pages\/(beijing|shanghai|beishida|qingdao|qingdao54|xinan|jijiao)\/[a-z0-9-]+\.tsx$/, `${page.id} 试点课程页组件路径不正确`);
    } else if (page.kind === "mindmap") {
      assert.match(page.componentModule, /^src\/pages\/mindmap\/(renjiao|sujiao|beijing|shanghai|beishida|qingdao|qingdao54|xinan|jijiao)\.tsx$/, `${page.id} 思维导图页组件路径不正确`);
    } else if (page.kind === "regional") {
      assert.match(page.componentModule, /^src\/pages\/papers\/regional\.tsx$/, `${page.id} 各地区真题库页组件路径不正确`);
      assert.equal(page.outputPath, "papers/regional.html", `${page.id} 输出路径应为 papers/regional.html`);
    } else {
      assert.match(page.componentModule, /^src\/pages\/(renjiao|boost|games)\/page-\d{3}\.tsx$/, `${page.id} 组件路径不是英文`);
    }
    if (page.dataModule) {
      if (page.kind === "sujiao") {
        assert.match(page.dataModule, /^src\/content\/pages\/sujiao\/[a-z0-9-]+\.ts$/, `${page.id} 苏教版数据路径不是英文 slug`);
      } else {
        assert.match(page.dataModule, /^src\/content\/pages\/(renjiao|boost|games)\/page-\d{3}\.ts$/, `${page.id} 数据路径不是英文`);
      }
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
    assert.equal(item.href, `renjiao/${item.id}.html`, `${item.id} 目录链接应为 renjiao 英文 URL`);
  }
  const sujiaoCatalog = JSON.parse(fs.readFileSync(path.join(projectRoot, "src/data/catalog-sujiao.json"), "utf8"));
  const sujiaoIds = new Set();
  for (const item of sujiaoCatalog) {
    assert.match(item.id, /^[a-z0-9-]+$/, `${item.id} 苏教版目录 id 不是英文 slug`);
    assert.equal(item.href, `sujiao/${item.id}.html`, `${item.id} 苏教版链接应为英文 URL`);
    assert.ok(!sujiaoIds.has(item.id), `${item.id} 苏教版目录 id 重复`);
    sujiaoIds.add(item.id);
    assert.equal(item.sourceId, undefined, `${item.id} 不应再保留指向人教版条目的 sourceId`);
    assert.equal(item.headline, undefined, `${item.id} 苏教版标题应写在页面自身，不应保留 headline 覆盖字段`);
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
  // 唯一允许的外部地址：GA4 gtag.js（src/index.html 通过 HtmlWebpackPlugin 参数注入测量 ID，生成页由 webpack PageManifestPlugin 注入同一 ID）。
  const analyticsTagPattern = /https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=(?:G-[A-Z0-9]+|<%= htmlWebpackPlugin\.options\.gaMeasurementId %>)/g;
  for (const file of sourceFiles) {
    const source = fs.readFileSync(file, "utf8").replaceAll("http://www.w3.org/2000/svg", "");
    const relative = path.relative(projectRoot, file);
    const checkedSource =
      relative === "src/index.html" ? source.replace(analyticsTagPattern, "") : source;
    assert.ok(!/https?:\/\//i.test(checkedSource), `${relative} 引用了网络地址，图标/样式必须走 npm 本地模块`);
    assert.ok(!/(?:@import\s+url\(\s*["']?\/\/|fonts\.googleapis|cdnjs|unpkg\.com|jsdelivr\.net|use\.fontawesome)/i.test(checkedSource), `${relative} 引用了远程字体/CDN`);
    if (source.includes('from "@ant-design/icons"')) iconImports += 1;
  }
  assert.ok(iconImports >= 6, "首页/页头/实验台/侧栏/三关等组件应统一从 @ant-design/icons 引入图标");
  const indexHtml = fs.readFileSync(path.join(projectRoot, "src/index.html"), "utf8");
  const webpackSource = fs.readFileSync(path.join(projectRoot, "webpack.config.cjs"), "utf8");
  assert.ok(indexHtml.includes("googletagmanager.com/gtag/js?id=") && indexHtml.includes("gaMeasurementId"), "首页应通过 HtmlWebpackPlugin 注入 GA4 gtag.js 测量 ID");
  assert.ok(webpackSource.includes('G-JKXQ80HN01') && webpackSource.includes("gtag/js?id=") && webpackSource.includes("analyticsHeadHtml"), "webpack 应为全部生成页注入 GA4 gtag.js");
  assert.ok(!indexHtml.includes("GTM-NFJ6X8L2"), "不应再引用 404 的旧 GTM 容器");
});

test("课程目录抽成独立目录页，详情页不再挂载侧栏并统一返回 catalog.html", () => {
  const runtimeSource = fs.readFileSync(
    path.join(projectRoot, "src/components/content/ContentLessonPage.tsx"),
    "utf8"
  );
  assert.ok(!runtimeSource.includes("CourseSidebar"), "ContentLessonPage 不应再挂载课程侧栏");
  assert.ok(runtimeSource.includes("CoursePager"), "ContentLessonPage 应在底部挂载上一课/下一课导航");
  assert.ok(!fs.existsSync(path.join(projectRoot, "src/components/lesson/CourseSidebar.tsx")), "课程侧栏组件应已移除");
  assert.ok(!fs.existsSync(path.join(projectRoot, "src/components/lesson/CourseSidebar.css")), "课程侧栏样式应已移除");

  for (const layoutFile of ["src/components/lesson/LessonLayout.tsx", "src/components/lesson/SujiaoLessonLayout.tsx"]) {
    const layoutSource = fs.readFileSync(path.join(projectRoot, layoutFile), "utf8");
    assert.ok(!layoutSource.includes("CourseSidebar"), `${layoutFile} 不应再挂载课程侧栏`);
    assert.ok(layoutSource.includes('backHref = "catalog.html"'), `${layoutFile} 默认返回目录应指向 catalog.html`);
    assert.ok(layoutSource.includes("CoursePager"), `${layoutFile} 应挂载底部上一课/下一课导航`);
  }
  const sujiaoLayoutSource = fs.readFileSync(
    path.join(projectRoot, "src/components/lesson/SujiaoLessonLayout.tsx"),
    "utf8"
  );
  assert.ok(sujiaoLayoutSource.includes('getCatalog("sujiao")'), "苏教版骨架应只读取苏教版目录");

  // 所有课程详情页的返回目录链接都指向同目录 catalog.html
  for (const page of manifest.pages.filter(item => (item.kind === "renjiao" || item.kind === "sujiao") && item.dataModule)) {
    const source = fs.readFileSync(path.join(projectRoot, page.dataModule), "utf8");
    assert.ok(source.includes('"class":"back-link","href":"catalog.html"'), `${page.id} 返回目录应指向 catalog.html`);
    assert.ok(!source.includes("catalog-sidebar"), `${page.id} 不应再挂载旧侧栏脚本`);
  }

  // 独立目录页：人教 / 苏教各一个，均为手写 React 页并复用共享目录组件
  for (const [edition, title] of [["renjiao", "人教版课程目录"], ["sujiao", "苏教版课程目录"]]) {
    const entry = manifest.pages.find(item => item.id === `catalog/${edition}`);
    assert.ok(entry, `缺少独立目录页 catalog/${edition}`);
    assert.equal(entry.kind, "catalog", `${entry.id} kind 应为 catalog`);
    assert.equal(entry.outputPath, `${edition}/catalog.html`, `${entry.id} 输出路径应为 ${edition}/catalog.html`);
    assert.equal(entry.dataModule, undefined, `${entry.id} 目录页应为手写页`);
    const source = fs.readFileSync(path.join(projectRoot, entry.componentModule), "utf8");
    assert.ok(source.includes("CourseCatalogPage"), `${entry.id} 应复用 CourseCatalogPage`);
    assert.ok(entry.title.includes(title), `${entry.id} 标题应包含 ${title}`);
  }
  assert.ok(!fs.existsSync(path.join(projectRoot, "src/components/content/EditionLessonPage.tsx")), "版本映射组件 EditionLessonPage 应已删除");
  assert.ok(!runtimeSource.includes("applyEditionChrome"), "内容页不应再套用版本课头覆盖");
  assert.ok(!runtimeSource.includes("useEditionLesson"), "内容页不应再读取版本上下文");
  assert.ok(!fs.existsSync(path.join(projectRoot, "src/static/site/renjiao/catalog-sidebar.js")));
  const oldLayoutSource = fs.readFileSync(path.join(projectRoot, "src/components/lesson/LessonLayout.tsx"), "utf8");
  assert.ok(!oldLayoutSource.includes("useEditionLesson"), "人教版骨架不应再读取版本上下文");
});

test("苏教版目录覆盖 1–6 年级 12 册，且每个知识点都有独立页面", () => {
  const sujiaoCatalog = JSON.parse(fs.readFileSync(path.join(projectRoot, "src/data/catalog-sujiao.json"), "utf8"));
  const pagesByPath = new Map(manifest.pages.map(page => [page.outputPath, page]));
  const volumes = new Set();
  const grades = new Set();
  for (const item of sujiaoCatalog) {
    grades.add(item.grade);
    volumes.add(`${item.grade}${item.volume}`);
    assert.match(item.volume, /^(上册|下册)$/, `${item.id} 册次不正确`);
    assert.ok(item.title && item.unit && item.desc, `${item.id} 缺少标题/单元/说明`);
    const page = pagesByPath.get(item.href);
    assert.ok(page, `${item.id} 缺少苏教版页面 ${item.href}`);
    assert.equal(page.kind, "sujiao", `${item.id} 页面 kind 应为 sujiao`);
    const componentSource = fs.readFileSync(path.join(projectRoot, page.componentModule), "utf8");
    if (page.dataModule) {
      assert.ok(componentSource.includes("createContentPage(page"), `${item.id} 苏教版内容页应为薄组件`);
    } else {
      assert.ok(componentSource.includes("SujiaoCourseLessonLayout"), `${item.id} 苏教版手写页应使用苏教版课程骨架`);
    }
  }
  assert.equal(grades.size, 6, "苏教版目录应覆盖 1–6 年级");
  assert.equal(volumes.size, 12, "苏教版目录应覆盖 12 册");
  for (const page of manifest.pages.filter(item => item.kind === "sujiao")) {
    assert.match(page.id, /^sujiao\/[a-z0-9-]+$/, `${page.id} 页面 id 格式不正确`);
  }
});

test("苏教版内容、行为、样式与手写特性库完全独立编写，不引用人教版资源", () => {
  const sujiaoCatalog = JSON.parse(fs.readFileSync(path.join(projectRoot, "src/data/catalog-sujiao.json"), "utf8"));
  const itemsById = new Map(sujiaoCatalog.map(item => [item.id, item]));
  const sujiaoPages = manifest.pages.filter(page => page.kind === "sujiao");
  assert.equal(sujiaoPages.length, sujiaoCatalog.length, "每个苏教版目录条目都应有独立页面");

  for (const page of sujiaoPages) {
    const slug = page.id.replace(/^sujiao\//, "");
    const item = itemsById.get(slug);
    const componentSource = assertSujiaoIndependent(page.componentModule);

    if (page.dataModule) {
      const dataSource = assertSujiaoIndependent(page.dataModule);
      const start = dataSource.indexOf("{", dataSource.indexOf("export const page"));
      const model = JSON.parse(dataSource.slice(start, dataSource.lastIndexOf("}") + 1));
      assert.equal(model.id, page.id, `${page.id} 数据模块 id 不一致`);
      assert.equal(model.sourcePath, page.sourcePath, `${page.id} 数据模块 sourcePath 不一致`);
      assert.equal(model.title, `${item.title}（苏教版）｜看得见的数学`, `${page.id} 数据模块标题不一致`);
      assert.equal(model.description, item.desc, `${page.id} 数据模块简介应为苏教版目录说明`);
      assert.ok(model.styleLinks.length > 0 && model.styleLinks.every(href => href.startsWith("../assets/sujiao-")), `${page.id} 样式应全部指向 sujiao- 副本`);
      for (const href of model.styleLinks) {
        assert.ok(fs.existsSync(resolvePageAsset(page.sourcePath, href)), `${page.id} 缺少样式文件 ${href}`);
      }
      for (const script of model.scripts) {
        if (script.kind === "shared") {
          assert.ok(script.shared.startsWith("assets/sujiao-"), `${page.id} 共享脚本应为苏教版副本 ${script.shared}`);
          assert.equal(script.src, `../${script.shared}`, `${page.id} 共享脚本 src 与 shared 不一致`);
        } else {
          const behaviorFile = `src/content/behaviors/sujiao/${slug}-${script.index}.ts`;
          assertSujiaoIndependent(behaviorFile);
          assert.ok(readInlineBehaviorSource(model.id, script.index).length > 0, `${page.id} 行为模块 #${script.index} 为空`);
        }
      }
      const html = renderPageHtml(readPageSource(page.sourcePath));
      const label = `${item.grade}${item.volume} · ${item.unit}`;
      assert.ok(html.includes('class="back-link" href="catalog.html"'), `${page.id} 返回目录应指向苏教版独立目录页`);
      assert.ok(html.includes(`<p class="lesson-kicker">${label}</p>`), `${page.id} 课头眉题应为苏教版年级册次与单元`);
      const footer = html.slice(html.lastIndexOf('<footer class="lesson-footer"'));
      assert.ok(footer.includes(`<span>${label}</span>`), `${page.id} 页脚册次应为苏教版年级册次与单元`);
      assert.ok(footer.includes("一句话记住："), `${page.id} 页脚应保留“一句话记住”`);
      assert.ok(!html.includes("人教版"), `${page.id} 页面文案不应出现人教版`);
    } else {
      assert.ok(componentSource.includes('from "../../components/lesson/SujiaoLessonLayout"'), `${page.id} 手写页应使用苏教版课程骨架`);
      assert.ok(componentSource.includes(`currentId="${item.id}"`), `${page.id} 手写页 currentId 应为苏教版目录 id`);
    }
  }

  // 苏教版手写特性库、课程骨架样式与共享脚本都是独立副本
  const sujiaoFeatureFiles = collectFiles(path.join(projectRoot, "src/features/sujiao"), /\.(ts|tsx|css)$/);
  assert.ok(sujiaoFeatureFiles.length >= 30, "苏教版手写特性库不应为空");
  for (const file of sujiaoFeatureFiles) {
    const relative = path.relative(projectRoot, file);
    const source = fs.readFileSync(file, "utf8");
    assert.ok(!/renjiao|Renjiao/.test(source), `${relative} 仍引用人教版特性或资源`);
    assert.ok(!/["'](?:\.\.\/)+(?:features\/(?!sujiao)|pages|content\/pages|content\/behaviors)\//.test(source), `${relative} 引用了苏教版以外的源码目录`);
  }
  const assetsDir = path.join(projectRoot, "src/static/site/assets");
  for (const name of fs.readdirSync(assetsDir).filter(name => name.startsWith("sujiao-"))) {
    const source = fs.readFileSync(path.join(assetsDir, name), "utf8");
    assert.ok(!/renjiao|Renjiao/.test(source), `assets/${name} 仍引用人教版资源`);
  }
  for (const required of ["sujiao-lesson.css", "sujiao-lesson.js", "sujiao-cube-observer.js", "sujiao-model-experiments.css", "sujiao-upper-models.css", "sujiao-place-value.css", "sujiao-ten-strategy.css", "sujiao-fraction-lab.css"]) {
    assert.ok(fs.existsSync(path.join(assetsDir, required)), `缺少苏教版静态资源 assets/${required}`);
  }
  const sharedSource = fs.readFileSync(path.join(projectRoot, "src/components/content/shared-scripts.ts"), "utf8");
  assert.ok(sharedSource.includes('"assets/sujiao-lesson.js": sujiaoLesson'), "共享脚本映射缺少苏教版判题脚本");
  assert.ok(sharedSource.includes('"assets/sujiao-cube-observer.js": sujiaoCubeObserver'), "共享脚本映射缺少苏教版立体观察脚本");
  const sujiaoLayoutCss = fs.readFileSync(path.join(projectRoot, "src/components/lesson/SujiaoLessonLayout.css"), "utf8");
  assert.ok(sujiaoLayoutCss.includes(".sujiao-lesson-grade-g1"), "苏教版课程骨架样式应使用 sujiao 年级主题类");
  assert.ok(!sujiaoLayoutCss.includes("renjiao"), "苏教版课程骨架样式不应包含 renjiao 类名");
  assert.ok(!fs.existsSync(path.join(projectRoot, "scripts/build-sujiao-pages.mjs")), "苏教版映射生成脚本应已删除");
});
