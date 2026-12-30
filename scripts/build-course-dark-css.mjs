/**
 * 生成课程页共享深色样式：
 * 1) 课程共享 CSS（人教版 14 个静态样式；苏教版与之同构直接复用同一份编译结果；课程组件与手写实验样式）
 *    → src/styles/course-dark.generated.css；
 * 2) 提取共享设计 token（唯一的纯颜色变量）→ src/generated/shared-course-vars.json，
 *    供 ContentLessonPage 在运行时编译页面内联样式时解析 var(--accent) 这类引用；
 * 3) 只服务单个页面的样式（和差问题手写页、找规律 / 推箱子游戏样式）加 `:where([data-page-id=...])` 作用域单独编译，
 *    避免它们的 :root 变量与 body 规则污染其它课程页。
 *
 * 编译器 src/dark-css/compile-dark-css.ts 与页面运行时共用同一份规则；
 * 页面内联 <style> 由 ContentLessonPage 运行时调用同一个编译器生成深色覆盖。
 * 修改共享 CSS 后运行 `npm run build:dark`（已挂在 prebuild / prestart / prewatch 上自动执行）。
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { compileDarkCss } from "../src/dark-css/compile-dark-css.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** 全局共享的课程样式（renjiao/sujiao 同构，只需编译一份）。 */
export const LESSON_SHARED_SOURCES = [
  "src/static/site/assets/renjiao-decimal-numberline.css",
  "src/static/site/assets/renjiao-fraction-lab.css",
  "src/static/site/assets/renjiao-geometry.css",
  "src/static/site/assets/renjiao-lesson.css",
  "src/static/site/assets/renjiao-logic-data.css",
  "src/static/site/assets/renjiao-measurement.css",
  "src/static/site/assets/renjiao-model-experiments.css",
  "src/static/site/assets/renjiao-multiplication-division.css",
  "src/static/site/assets/renjiao-number-algorithms.css",
  "src/static/site/assets/renjiao-operation-workshop.css",
  "src/static/site/assets/renjiao-place-value.css",
  "src/static/site/assets/renjiao-spatial-planning.css",
  "src/static/site/assets/renjiao-ten-strategy.css",
  "src/static/site/assets/renjiao-upper-models.css",
  "src/components/lesson/CourseSidebar.css",
  "src/components/lesson/LessonLayout.css",
  "src/components/lesson/SujiaoLessonLayout.css",
  "src/components/lesson/QuizVisual.css",
  "src/components/lesson/LabWorkbench.css",
  "src/features/counting/counting.css",
  "src/features/place-value/place-value.css",
  "src/features/sujiao/counting/counting.css",
  "src/features/sujiao/place-value/place-value.css"
];

/** 只在单个页面加载的样式：加页面作用域单独编译，避免 :root / body 规则影响其它页面。 */
export const SCOPED_SOURCES = [
  {
    pageId: "boost/page-026",
    files: ["src/features/algebra/SumDifferenceLesson.css"]
  },
  {
    pageId: "games/page-011",
    files: ["src/static/site/games/pattern-game.css"]
  },
  {
    pageId: "games/page-009",
    files: ["src/static/site/games/sokoban-game.css"]
  }
];

export const OUTPUT_PATH = "src/styles/course-dark.generated.css";
export const SHARED_VARS_PATH = "src/generated/shared-course-vars.json";

const read = relative => readFile(path.join(root, relative), "utf8");

/** 收集全局共享样式里的唯一纯颜色变量，作为运行时编译内联样式的外部变量表。 */
async function collectSharedVars() {
  const counts = new Map();
  const values = new Map();
  for (const relative of LESSON_SHARED_SOURCES) {
    const css = await read(relative);
    for (const match of css.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) {
      const name = match[1];
      const value = (match[2] ?? "").trim();
      if (!name || !/^#[0-9a-fA-F]{3,8}$|^rgba?\([^)]*\)$/.test(value)) continue;
      counts.set(name, (counts.get(name) ?? 0) + 1);
      values.set(name, value);
    }
  }
  const result = {};
  for (const [name, count] of [...counts.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (count === 1) result[name] = values.get(name);
  }
  return result;
}

export async function buildSharedDarkCss() {
  const chunks = [
    "/* 由 scripts/build-course-dark-css.mjs 自动生成，请勿手改；运行 npm run build:dark 重新生成。 */"
  ];

  const lessonParts = [];
  for (const relative of LESSON_SHARED_SOURCES) {
    lessonParts.push(`/* ===== ${relative} ===== */\n${await read(relative)}`);
  }
  const lessonCss = lessonParts.join("\n");
  const lessonCompiled = compileDarkCss(lessonCss);
  chunks.push(`/* ===== 课程共享样式（${LESSON_SHARED_SOURCES.length} 个文件合并编译） ===== */\n${lessonCompiled}`);

  for (const group of SCOPED_SOURCES) {
    const parts = [];
    for (const relative of group.files) {
      parts.push(`/* ===== ${relative} ===== */\n${await read(relative)}`);
    }
    const css = parts.join("\n");
    const compiled = compileDarkCss(css, { scopePrefix: `:where([data-page-id="${group.pageId}"])` });
    chunks.push(`/* ===== 单页样式（${group.pageId}） ===== */\n${compiled}`);
  }

  const output = `${chunks.join("\n")}\n`;
  await writeFile(path.join(root, OUTPUT_PATH), output, "utf8");
  const sharedVars = await collectSharedVars();
  await writeFile(path.join(root, SHARED_VARS_PATH), `${JSON.stringify(sharedVars, null, 2)}\n`, "utf8");
  return {
    output,
    sharedVars,
    stats: [{
      files: LESSON_SHARED_SOURCES.length + SCOPED_SOURCES.reduce((n, group) => n + group.files.length, 0),
      input: lessonCss.length,
      output: output.length
    }]
  };
}

const invokedDirectly = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (invokedDirectly) {
  const { stats, sharedVars } = await buildSharedDarkCss();
  const inTotal = stats.reduce((sum, item) => sum + item.input, 0);
  const outTotal = stats.reduce((sum, item) => sum + item.output, 0);
  console.log(
    `course-dark.generated.css：${stats[0].files} 个共享样式文件，${inTotal} → ${outTotal} 字节；共享颜色变量 ${Object.keys(sharedVars).length} 个`
  );
}
