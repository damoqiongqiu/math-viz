/**
 * 内容树页面构建工具：根据 `src/content/pages/**` 的 ContentPageDefinition
 * 重新生成全部内容树页面（人教版 84 + 苏教版 114 + 拔高区 77 + 游戏区 10 = 285 个）的薄组件（createContentPage）与头部中文注释。
 *
 * 只重写 `src/pages/<kind>/page-NNN.tsx` 或 `src/pages/sujiao/<slug>.tsx`，不会修改内容树、行为模块与手写页面。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "src/generated/page-manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

const KIND_LABEL = { renjiao: "人教版", sujiao: "苏教版", boost: "拔高区", games: "游戏区" };

function parsePageModule(modulePath) {
  const source = fs.readFileSync(modulePath, "utf8");
  const exportIndex = source.search(/^export const page/m);
  const start = exportIndex < 0 ? -1 : source.indexOf("{", exportIndex);
  const end = source.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error(`无法解析页面数据模块：${modulePath}`);
  return JSON.parse(source.slice(start, end + 1));
}

function normalizeCommentText(value) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .replace(/\*\//g, "* /")
    .trim();
}

function nodeText(node) {
  if (typeof node === "string") return node;
  return (node[2] ?? []).map(nodeText).join("");
}

function findTagTexts(nodes, tag, out = []) {
  for (const node of nodes) {
    if (typeof node === "string") continue;
    if (node[0] === tag) out.push(normalizeCommentText(nodeText(node)));
    if (node[2]) findTagTexts(node[2], tag, out);
  }
  return out.filter(Boolean);
}

function titleSegments(metadata) {
  return metadata.title
    .split("｜")[0]
    .split(" · ")
    .map(segment => normalizeCommentText(segment).replace(/（苏教版）$/, ""))
    .filter(segment => segment && segment !== "拔高区" && segment !== "思维训练营");
}

/** 为页面组件生成中文头部注释：区域/课名 + 学习内容 + 页面章节 + 组件职责。 */
function buildPageComment(metadata, data, behaviorCount) {
  const kindLabel = KIND_LABEL[metadata.kind] ?? "课程";
  const segments = titleSegments(metadata);
  const shortTitle = segments[0] ?? normalizeCommentText(metadata.title);
  const direction = segments.slice(1).join("、");
  const h1s = findTagTexts(data.content, "h1");
  const h2s = findTagTexts(data.content, "h2");
  const h1 = h1s[0] ?? shortTitle;
  const description = normalizeCommentText(data.description);
  let learning = description;
  if (!learning) {
    if (metadata.kind === "games") {
      learning = direction
        ? `思维训练营游戏“${shortTitle}”，训练方向：${direction}。`
        : `思维训练营游戏“${shortTitle}”。`;
    } else if (metadata.kind === "boost") {
      learning = `拔高区专题“${shortTitle}”，核心内容：${h1}。`;
    } else if (metadata.kind === "sujiao") {
      learning = `苏教版页面“${shortTitle}”，核心内容：${h1}。`;
    } else {
      learning = `人教版页面“${shortTitle}”，核心内容：${h1}。`;
    }
  }
  const structure = h2s.length > 0 ? h2s.slice(0, 5).join(" / ") : h1;
  let duty;
  if (behaviorCount === 0) {
    duty = "渲染页面内容树并加载共享脚本，交互逻辑由共享脚本提供。";
  } else if (metadata.kind === "games") {
    duty = `渲染游戏外壳与操作区，并挂载 ${behaviorCount} 个行为模块提供出题、判题与操作逻辑。`;
  } else if (metadata.kind === "boost") {
    duty = `渲染专题课头、规则讲解、实验台与三关练习，并挂载 ${behaviorCount} 个行为模块恢复交互。`;
  } else {
    duty = `渲染课头、实验台与三关练习，并挂载 ${behaviorCount} 个行为模块恢复直接操作与三关判题。`;
  }
  const lines = [
    `${kindLabel} · ${shortTitle}`,
    `学习内容：${learning}`,
    `页面章节：${structure}`,
    `组件职责：${duty}`
  ];
  return `/**\n${lines.map(line => ` * ${line}`).join("\n")}\n */\n`;
}

function renderPageComponent(kind, fileId, behaviorIndexes, comment) {
  const behaviorImports = behaviorIndexes
    .map(
      index =>
        `import { run as runBehavior${index} } from "../../content/behaviors/${kind}/${fileId}-${index}";`
    )
    .join("\n");
  const behaviorArg =
    behaviorIndexes.length > 0
      ? `[${behaviorIndexes.map(index => `runBehavior${index}`).join(", ")}]`
      : "";
  return (
    `${comment}` +
    `import { createContentPage } from "../../components/content/createContentPage";\n` +
    `import { page } from "../../content/pages/${kind}/${fileId}";\n` +
    (behaviorImports ? `${behaviorImports}\n` : "") +
    `\nexport default createContentPage(page${behaviorArg ? `, ${behaviorArg}` : ""});\n`
  );
}

let refreshed = 0;
for (const metadata of manifest.pages) {
  if (!metadata.dataModule) continue;
  const fileId = path.basename(metadata.componentModule, ".tsx");
  const data = parsePageModule(path.join(root, metadata.dataModule));
  const behaviorIndexes = (data.scripts ?? [])
    .filter(script => script.kind === "page")
    .map(script => script.index)
    .sort((a, b) => a - b);
  fs.writeFileSync(
    path.join(root, metadata.componentModule),
    renderPageComponent(
      metadata.kind,
      fileId,
      behaviorIndexes,
      buildPageComment(metadata, data, behaviorIndexes.length)
    )
  );
  refreshed += 1;
}

console.log(`Refreshed ${refreshed} content page wrappers.`);
