import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "..", "..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");

function parseVars(block) {
  const vars = {};
  for (const match of block.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    const value = match[2].trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(value)) vars[match[1]] = value.toLowerCase();
  }
  return vars;
}

function firstBlock(css, selectorPattern) {
  const index = css.search(selectorPattern);
  assert.ok(index >= 0, `未找到选择器 ${selectorPattern}`);
  const start = css.indexOf("{", index);
  const end = css.indexOf("}", start);
  return parseVars(css.slice(start + 1, end));
}

function namedBlocks(css, pattern) {
  const out = {};
  for (const match of css.matchAll(pattern)) {
    out[match[1]] = parseVars(match[2]);
  }
  return out;
}

function hexToRgb(value) {
  let hex = value.replace("#", "");
  if (hex.length === 3) hex = [...hex].map(ch => ch + ch).join("");
  return [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
}

function luminance(value) {
  const [r, g, b] = hexToRgb(value).map(v => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function assertContrast(fg, bg, minimum, label) {
  const ratio = contrast(fg, bg);
  assert.ok(ratio >= minimum, `${label}：${fg} on ${bg} = ${ratio.toFixed(2)}，要求 ≥ ${minimum}`);
}

const appCss = read("src/styles/app.css");
const courseDarkCss = read("src/styles/course-dark.css");
const catalogCss = read("src/components/lesson/CourseCatalogPage.css");
const examCss = read("src/components/lesson/ExamPaperPage.css");
const lessonCss = read("src/static/site/assets/renjiao-lesson.css");
const sujiaoLessonCss = read("src/static/site/assets/sujiao-lesson.css");
const renjiaoLayoutCss = read("src/components/lesson/LessonLayout.css");
const sujiaoLayoutCss = read("src/components/lesson/SujiaoLessonLayout.css");

const stripPrefix = (vars, prefix) =>
  Object.fromEntries(Object.entries(vars).map(([key, value]) => [key.startsWith(`${prefix}-`) ? key.slice(prefix.length + 1) : key, value]));

const appLight = firstBlock(appCss, /^:root\s*\{/m);
const appDark = firstBlock(appCss, /^:root\[data-theme="dark"\]\s*\{/m);
const courseDark = firstBlock(courseDarkCss, /^html\[data-theme="dark"\]\s*\{/m);
const catalogLight = stripPrefix(firstBlock(catalogCss, /^:root\s*\{/m), "cd");
const catalogDark = stripPrefix(firstBlock(catalogCss, /^html\[data-theme="dark"\]\s*\{/m), "cd");
const examLight = stripPrefix(firstBlock(examCss, /^:root\s*\{/m), "ex");
const examDark = stripPrefix(firstBlock(examCss, /^html\[data-theme="dark"\]\s*\{/m), "ex");
const lessonLight = firstBlock(lessonCss, /^:root\s*\{/m);
const sujiaoLessonLight = firstBlock(sujiaoLessonCss, /^:root\s*\{/m);
const lessonGradesLight = namedBlocks(lessonCss, /body\[data-grade="(g[1-6])"\]\{([^}]*)\}/g);
const sujiaoGradesLight = namedBlocks(sujiaoLessonCss, /body\[data-grade="(g[1-6])"\]\{([^}]*)\}/g);
const courseGradesDark = namedBlocks(courseDarkCss, /body\[data-grade="(g[1-6])"\][^{]*\{([^}]*)\}/g);
const layoutGradesLight = namedBlocks(renjiaoLayoutCss, /\.renjiao-lesson-grade-(g[1-6])\s*\{([^}]*)\}/g);
const sujiaoLayoutGradesLight = namedBlocks(sujiaoLayoutCss, /\.sujiao-lesson-grade-(g[1-6])\s*\{([^}]*)\}/g);

test("配色令牌：晨光纸墨（浅色）与夜墨（深色）在全站页面族中保持一致", () => {
  // 浅色：首页应用 / 目录页 / 试卷页 / 222 个课程页共用同一纸底、表面、墨色与主色
  assert.equal(appLight.paper, "#f6f2e9");
  assert.equal(catalogLight.bg, appLight.paper);
  assert.equal(examLight.bg, appLight.paper);
  assert.equal(lessonLight.paper, appLight.paper);
  assert.equal(sujiaoLessonLight.paper, appLight.paper);
  assert.equal(catalogLight.surface, appLight["paper-raised"]);
  assert.equal(examLight.surface, appLight["paper-raised"]);
  assert.equal(lessonLight["paper-light"], appLight["paper-raised"]);
  assert.equal(catalogLight.ink, appLight.ink);
  assert.equal(examLight.ink, appLight.ink);
  assert.equal(lessonLight.ink, appLight.ink);
  assert.equal(catalogLight.blue, appLight.blue);
  assert.equal(examLight.blue, appLight.blue);
  assert.equal(lessonLight.blue, appLight.blue);
  assert.equal(lessonLight.accent, "#b04622");

  // 深色：首页应用 / 课程深色层 / 目录页 / 试卷页共用同一夜墨中性色与柔和强调色
  assert.equal(appDark.paper, "#121821");
  assert.equal(courseDark.paper, appDark.paper);
  assert.equal(catalogDark.bg, appDark.paper);
  assert.equal(examDark.bg, appDark.paper);
  assert.equal(courseDark["paper-light"], appDark["paper-raised"]);
  assert.equal(catalogDark.surface, appDark["paper-raised"]);
  assert.equal(examDark.surface, appDark["paper-raised"]);
  assert.equal(courseDark.ink, appDark.ink);
  assert.equal(catalogDark.ink, appDark.ink);
  assert.equal(examDark.ink, appDark.ink);
  assert.equal(courseDark.blue, appDark.blue);
  assert.equal(catalogDark.blue, appDark.blue);
  assert.equal(examDark.blue, appDark.blue);
  assert.equal(courseDark.accent, appDark.coral);
  assert.equal(catalogDark.accent, appDark.coral);
  assert.equal(examDark.accent, appDark.coral);

  // theme-color 与主题引导脚本同源
  const themeSource = read("src/theme.ts");
  assert.match(themeSource, /dark:\s*"#121821"/);
  assert.match(themeSource, /light:\s*"#1d3245"/);
  assert.match(read("src/theme-boot.js"), /"#1d3245" : "#121821"/);
  assert.match(read("src/index.html"), /name="theme-color" content="#121821"/);
  assert.match(read("webpack.config.cjs"), /name="theme-color" content="#121821"/);
  // 深色画布与拔高/游戏页底色统一
  assert.match(courseDarkCss, /html\[data-theme="dark"\] body\s*\{/);
  assert.match(courseDarkCss, /data-page-snap="boost"[\s\S]*?background-color: var\(--paper\)/);
  // 旧版首页深色底与电光蓝主色不再残留
  assert.ok(!appCss.includes("#0f131b"));
  assert.ok(!appCss.includes("#3157d5"));
  assert.ok(!courseDarkCss.includes("#0f131b"));
  assert.ok(!catalogCss.includes("#0f131b"));
  assert.ok(!examCss.includes("#0f131b"));
});

test("配色令牌：浅色主题核心色对达到 WCAG AA（正文主色 AAA）", () => {
  assertContrast(appLight.ink, appLight.paper, 7, "浅色正文墨色/纸底");
  assertContrast(appLight.ink, appLight["paper-raised"], 7, "浅色正文墨色/卡片");
  assertContrast(appLight["ink-soft"], appLight.paper, 4.5, "浅色次级文字/纸底");
  assertContrast(appLight["ink-soft"], appLight["paper-raised"], 4.5, "浅色次级文字/卡片");
  assertContrast(appLight["ink-faint"], appLight["paper-raised"], 4.5, "浅色辅助文字/卡片");
  assertContrast(appLight.blue, appLight.paper, 4.5, "浅色主色文字/纸底");
  assertContrast(appLight.blue, appLight["paper-raised"], 4.5, "浅色主色文字/卡片");
  assertContrast("#ffffff", appLight.blue, 4.5, "浅色主按钮白字/海蓝底");
  assertContrast(appLight.coral, appLight.paper, 4.5, "浅色强调色文字/纸底");
  assertContrast("#ffffff", appLight.coral, 4.5, "浅色强调按钮白字/陶土橙底");
  assertContrast(appLight.green, appLight.paper, 4.5, "浅色成功色文字/纸底");
  assertContrast(appLight.gold, appLight.paper, 4.5, "浅色金色文字/纸底");
  assertContrast(appLight.violet, appLight.paper, 4.5, "浅色鸢尾色文字/纸底");
  assertContrast(lessonLight.ink, lessonLight.paper, 7, "课程页浅色正文/纸底");
  assertContrast(lessonLight["ink-soft"], lessonLight["paper-light"], 4.5, "课程页浅色次级文字/卡片");
  assertContrast("#ffffff", lessonLight.accent, 4.5, "课程页强调色底白字");
  assertContrast("#ffffff", lessonLight.blue, 4.5, "课程页海蓝底白字");
  assertContrast("#ffffff", lessonLight.green, 4.5, "课程页翠绿底白字");
  assertContrast(lessonLight.gold, lessonLight.forest, 4.5, "课程页金色文字/深青绿底");
  assertContrast(lessonLight.accent, lessonLight["paper-light"], 4.5, "课程页橙红文字/卡片");
  // 目录页 / 试卷页标签与链接
  assertContrast(catalogLight["accent-ink"], catalogLight["accent-soft"], 4.5, "目录页橙色标签文字/浅橙底");
  assertContrast(catalogLight["accent-ink"], catalogLight["surface-2"], 4.5, "目录页橙色标签文字/次级表面");
  assertContrast(examLight["accent-ink"], examLight["accent-soft"], 4.5, "试卷页橙色标签文字/浅橙底");
  assertContrast(examLight.good, examLight["good-soft"], 4.5, "试卷页正确反馈/浅绿底");
});

test("配色令牌：深色主题核心色对达到 WCAG AA，暗底使用低饱和强调色", () => {
  assertContrast(appDark.ink, appDark.paper, 7, "深色正文/纸底");
  assertContrast(appDark.ink, appDark["paper-raised"], 7, "深色正文/卡片");
  assertContrast(appDark["ink-soft"], appDark.paper, 4.5, "深色次级文字/纸底");
  assertContrast(appDark["ink-soft"], appDark["paper-raised"], 4.5, "深色次级文字/卡片");
  assertContrast(appDark["ink-soft"], appDark["paper-blue"], 4.5, "深色次级文字/浮层");
  assertContrast(appDark["ink-faint"], appDark["paper-raised"], 4.5, "深色辅助文字/卡片");
  assertContrast(appDark.blue, appDark.paper, 4.5, "深色主色文字/纸底");
  assertContrast(appDark.blue, appDark["paper-raised"], 4.5, "深色主色文字/卡片");
  assertContrast(appDark.paper, appDark.blue, 4.5, "深色主按钮深墨字/柔和蓝底");
  assertContrast(appDark.coral, appDark.paper, 4.5, "深色强调色文字/纸底");
  assertContrast(appDark.paper, appDark.coral, 4.5, "深色强调按钮深墨字/珊瑚底");
  assertContrast(appDark.green, appDark["paper-raised"], 4.5, "深色成功色/卡片");
  assertContrast(appDark.gold, appDark["paper-raised"], 4.5, "深色金色/卡片");
  assertContrast(appDark.violet, appDark["paper-raised"], 4.5, "深色鸢尾色/卡片");
  assertContrast(courseDark.ink, courseDark.paper, 7, "课程页深色正文/纸底");
  assertContrast(courseDark["ink-soft"], courseDark["paper-light"], 4.5, "课程页深色次级文字/卡片");
  assertContrast(courseDark.paper, courseDark.accent, 4.5, "课程页深色强调色底深墨字");
  assertContrast(courseDark.paper, courseDark.blue, 4.5, "课程页深色海蓝底深墨字");
  assertContrast(catalogDark["accent-ink"], catalogDark["accent-soft"], 4.5, "目录页深色橙色标签文字/浅橙底");
  assertContrast(examDark["accent-ink"], examDark["accent-soft"], 4.5, "试卷页深色橙色标签文字/浅橙底");
  assertContrast(examDark.good, examDark["good-soft"], 4.5, "试卷页深色正确反馈/浅绿底");
  assertContrast(catalogDark["accent-ink"], catalogDark["surface-2"], 4.5, "目录页深色标签文字/次级表面");
  // 深色强调色饱和度低于浅色对应色（OKLCH/HSL 近似：深色蓝绿的 chroma 更克制）
  const chroma = c => {
    const [r, g, b] = hexToRgb(c).map(v => v / 255);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    return max === min ? 0 : (max - min) / (1 - Math.abs(2 * l - 1));
  };
  assert.ok(chroma(appDark.blue) < 0.9, `深色主色应比旧版电光蓝低饱和：${appDark.blue}`);
  assert.ok(chroma(appDark.coral) < 0.9, `深色强调色应比旧版荧光珊瑚低饱和：${appDark.coral}`);
  assert.ok(chroma(appDark.green) < 0.6, `深色成功色应低饱和：${appDark.green}`);
});

test("配色令牌：一到六年级主题（浅色 / 深色 + 课程布局类）全部满足 AA 且六色互不相同", () => {
  for (const [kind, lightGrades, darkGrades] of [
    ["课程详情页", lessonGradesLight, courseGradesDark],
    ["课程布局类", layoutGradesLight, courseGradesDark]
  ]) {
    assert.deepEqual(Object.keys(lightGrades).sort(), ["g1", "g2", "g3", "g4", "g5", "g6"], `${kind}浅色缺年级`);
    for (const grade of ["g1", "g2", "g3", "g4", "g5", "g6"]) {
      const light = lightGrades[grade];
      assert.ok(light.grade && light["grade-on"] && light["grade-soft"] && light["grade-text"], `${kind} ${grade} 浅色令牌缺失`);
      assertContrast(light["grade-on"], light.grade, 4.5, `${kind} ${grade} 浅色色块上的文字`);
      assertContrast(light["grade-text"], light["grade-soft"], 4.5, `${kind} ${grade} 浅色强调文字/浅底`);
      assertContrast(light["grade-text"], lessonLight["paper-light"], 4.5, `${kind} ${grade} 浅色强调文字/卡片`);
      assertContrast(light["grade-text"], lessonLight.paper, 4.5, `${kind} ${grade} 浅色强调文字/纸底`);
    }
  }
  // 苏教版浅色根令牌与年级主题与人教版一致
  assert.deepEqual(sujiaoLessonLight, lessonLight);
  assert.deepEqual(sujiaoGradesLight, lessonGradesLight);
  assert.deepEqual(sujiaoLayoutGradesLight, layoutGradesLight);
  // 深色年级主题（course-dark.css）按 body[data-grade] 与布局类同时覆盖
  assert.deepEqual(Object.keys(courseGradesDark).sort(), ["g1", "g2", "g3", "g4", "g5", "g6"]);
  for (const grade of ["g1", "g2", "g3", "g4", "g5", "g6"]) {
    const dark = courseGradesDark[grade];
    assert.ok(dark.grade && dark["grade-on"] && dark["grade-soft"] && dark["grade-text"], `深色 ${grade} 令牌缺失`);
    assertContrast(dark["grade-on"], dark.grade, 4.5, `深色 ${grade} 色块上的文字`);
    assertContrast(dark["grade-text"], dark["grade-soft"], 4.5, `深色 ${grade} 强调文字/浅底`);
    assertContrast(dark["grade-text"], courseDark.paper, 4.5, `深色 ${grade} 强调文字/纸底`);
    assertContrast(dark["grade-text"], courseDark["paper-light"], 4.5, `深色 ${grade} 强调文字/卡片`);
  }
  const darkSelectors = courseDarkCss.match(/body\[data-grade="g[1-6]"\][^{]*\{/g) ?? [];
  assert.equal(darkSelectors.length, 6);
  for (const grade of ["g1", "g2", "g3", "g4", "g5", "g6"]) {
    assert.ok(courseDarkCss.includes(`.renjiao-lesson-grade-${grade}`), `深色布局类缺少 ${grade}`);
    assert.ok(courseDarkCss.includes(`.sujiao-lesson-grade-${grade}`), `深色苏教版布局类缺少 ${grade}`);
  }
  // 六个年级主题互不相同（色相区分）
  const lightHues = ["g1", "g2", "g3", "g4", "g5", "g6"].map(g => lessonGradesLight[g].grade);
  assert.equal(new Set(lightHues).size, 6, "浅色六个年级主色应互不相同");
  const darkHues = ["g1", "g2", "g3", "g4", "g5", "g6"].map(g => courseGradesDark[g].grade);
  assert.equal(new Set(darkHues).size, 6, "深色六个年级主色应互不相同");
});
