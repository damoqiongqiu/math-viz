import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { compileDarkCss } from "../../src/dark-css/compile-dark-css.ts";
import { buildSharedDarkCss, OUTPUT_PATH, SHARED_VARS_PATH } from "../../scripts/build-course-dark-css.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = relative => fs.readFileSync(path.join(projectRoot, relative), "utf8");

test("深色编译器：选择器加深色作用域、保留 !important，跳过 @keyframes 与 @import", () => {
  const css = `@import url("./x.css");
@keyframes pulse { from { background: #ffffff; } to { background: #000000; } }
.card { background: #ffffff; color: #20384a; border: 1px solid #e3d4b6; }
.card .badge { background: #fff1c9 !important; }
@media (max-width: 600px) { .card { background: white; } }`;
  const dark = compileDarkCss(css);
  assert.match(dark, /html\[data-theme="dark"\] \.card\{/);
  assert.match(dark, /@media \(max-width: 600px\)\{html\[data-theme="dark"\] \.card\{/);
  assert.match(dark, /\.card \.badge\{background:#[0-9a-f]{6} !important\}/i, "原样保留 !important");
  assert.doesNotMatch(dark, /@keyframes/, "关键帧不生成深色覆盖");
  assert.doesNotMatch(dark, /@import/, "不复制 @import");
  // 白色纸底/卡片底被压成深色表面；深墨文字被提成浅色
  const cardRule = /html\[data-theme="dark"\] \.card\{([^}]*)\}/.exec(dark)?.[1] ?? "";
  assert.match(cardRule, /background:#[0-2][0-9a-f]{5}/i, `背景应压暗：${cardRule}`);
  assert.match(cardRule, /color:#[c-f][0-9a-f]{5}/i, `文字应提亮：${cardRule}`);
});

test("深色编译器：同一变量在文字与深色面板两种用法下按上下文分别映射", () => {
  const css = `:root { --ink: #17364c; --paper: #f4eddd; }
.hero { background: var(--ink); color: #ffffff; }
.note { color: var(--ink); }
.sheet { background: var(--paper); }
.ratio { color: var(--green); }`;
  const dark = compileDarkCss(css, { externalVars: { "--green": "#39745e" } });
  const valueOf = (selector, prop) => {
    const rule = new RegExp(`html\\[data-theme="dark"\\] ${selector.replace(".", "\\.")}\\{([^}]*)\\}`).exec(dark)?.[1] ?? "";
    return new RegExp(`${prop}:([^;]+)`).exec(rule)?.[1] ?? "";
  };
  const heroBg = valueOf(".hero", "background");
  const noteColor = valueOf(".note", "color");
  assert.match(heroBg, /^#[0-2][0-9a-f]{5}$/i, `.hero 作为深色面板背景应保持深色：${dark}`);
  assert.match(noteColor, /^#[c-f][0-9a-f]{5}$/i, `.note 作为文字应提亮：${dark}`);
  assert.notEqual(heroBg, noteColor);
  // 外部变量表：内联样式引用共享 token 时也能解析
  assert.match(valueOf(".ratio", "color"), /^#[c-f][0-9a-f]{5}$/i, "外部变量应参与文字提亮");
  // :root 变量覆盖仍保留在深色作用域内
  assert.match(dark, /html\[data-theme="dark"\]\{--ink:/);
});

test("深色编译器：别名变量、CSS 命名色、半透明高光与单页作用域", () => {
  const css = `:root { --blue: #3f78b5; --blue-soft: #d3e2f0; --card: #ffffff; }
.card { --tone: var(--blue); color: var(--tone); border: 1px solid var(--tone); }
.card.alt { --tone: var(--blue); --wash: var(--blue-soft); background: var(--card); box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.75); }
.card.alt .dot { background: white; }`;
  const dark = compileDarkCss(css, { scopePrefix: ':where([data-page-id="games/page-003"])' });
  assert.match(dark, /html\[data-theme="dark"\]:where\(\[data-page-id="games\/page-003"\]\)\{/);
  // 别名变量按上下文解析：--tone 用在文字与边框上 → 提亮后的浅蓝字面量，而不是把 var(--blue) 留着
  const toneMatches = [...dark.matchAll(/--tone:(#[0-9a-f]{6})/gi)].map(match => match[1]);
  assert.equal(toneMatches.length, 2, `别名变量应逐个作用域生成覆盖：${dark}`);
  for (const value of toneMatches) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(value.slice(i, i + 2), 16));
    assert.ok(r + g + b > 300, `--tone 应为较亮的强调色，实际 ${value}`);
  }
  // 命名色 white 被识别为背景并压暗
  assert.match(dark, /\.card\.alt \.dot\{background:#[0-2][0-9a-f]{5}\}/i, dark);
  // 近白半透明高光被压成极淡光晕（不是原来的 0.75 白）
  assert.doesNotMatch(dark, /rgba\(255, 255, 255, 0\.75\)/);
});

test("课程页共享深色样式与共享变量表保持最新（改共享 CSS 后需运行 npm run build:dark）", async () => {
  const savedCss = read(OUTPUT_PATH);
  const savedVars = read(SHARED_VARS_PATH);
  const built = await buildSharedDarkCss();
  assert.equal(built.output, savedCss, "course-dark.generated.css 过期，请运行 npm run build:dark");
  assert.equal(`${JSON.stringify(built.sharedVars, null, 2)}\n`, savedVars, "shared-course-vars.json 过期，请运行 npm run build:dark");
  // 单页样式带页面作用域，避免 :root / body 规则污染其它课程页
  assert.match(savedCss, /html\[data-theme="dark"\]:where\(\[data-page-id="boost\/page-026"\]\)/);
  assert.match(savedCss, /html\[data-theme="dark"\]:where\(\[data-page-id="games\/page-009"\]\) body/);
  assert.ok(Object.keys(built.sharedVars).includes("--accent"), "共享变量表应包含课程 token");
  assert.ok(!("--grade" in built.sharedVars), "年级主题色按 body[data-grade] 分作用域定义，不进入全局变量表");
});

test("课程页主题接入：首屏引导脚本、主题同步、深色样式入口与共享编译器", () => {
  const html = read("src/index.html");
  assert.match(html, /htmlWebpackPlugin\.options\.themeBoot/, "首页应复用同一份主题引导脚本");

  const boot = read("src/theme-boot.js");
  assert.match(boot, /math-viz:theme/);
  assert.match(boot, /dataset\.theme/);
  assert.match(boot, /colorScheme/);

  const webpackConfig = read("webpack.config.cjs");
  assert.match(webpackConfig, /themeBootScript\s*=\s*fs\.readFileSync\(path\.resolve\(root, "src\/theme-boot\.js"\), "utf8"\)/);
  assert.match(webpackConfig, /new PageManifestPlugin\(pageManifest, themeBootScript\)/);
  assert.match(webpackConfig, /<script>\$\{this\.themeBoot/);

  const runtime = read("src/page-runtime.tsx");
  assert.match(runtime, /initThemeSync\(\)/);
  assert.match(runtime, /import "\.\/styles\/course-dark\.generated\.css"/);
  assert.match(runtime, /import "\.\/styles\/course-dark\.css"/);
  assert.match(runtime, /document\.documentElement\.dataset\.pageId = pageId/);

  const contentPage = read("src/components/content/ContentLessonPage.tsx");
  assert.match(contentPage, /import \{ compileDarkCss \} from "\.\.\/\.\.\/dark-css\/compile-dark-css"/);
  assert.match(contentPage, /import sharedCourseVars from "\.\.\/\.\.\/generated\/shared-course-vars\.json"/);
  assert.match(contentPage, /compileDarkCss\(css, \{ externalVars: sharedCourseVars \}\)/);
  assert.match(contentPage, /dark-inline-style-/);

  const theme = read("src/theme.ts");
  assert.match(theme, /export function initThemeSync/);
  assert.match(theme, /addEventListener\("storage", onStorage\)/);

  // 308 个页面共用的运行时样式必须包含深色入口（课程页不会各自引入）
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.scripts["build:dark"], "node scripts/build-course-dark-css.mjs");
  assert.match(pkg.scripts.prebuild, /build-course-dark-css/);
});
