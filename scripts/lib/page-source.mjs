import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const manifest = JSON.parse(
  fs.readFileSync(path.join(projectRoot, "src/generated/page-manifest.json"), "utf8")
);

const RAW_TEXT_TAGS = new Set(["script", "style"]);
const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr"
]);

function escapeText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** 把内容树重新序列化成 HTML（供内容断言与游戏脚本抽取复用）。 */
export function serializeContentNodes(nodes) {
  let html = "";
  for (const node of nodes) {
    if (typeof node === "string") {
      html += escapeText(node);
      continue;
    }
    const [tag, attrs, children] = node;
    html += `<${tag}`;
    if (attrs) {
      for (const [name, value] of Object.entries(attrs)) {
        html += ` ${name}="${escapeAttr(value)}"`;
      }
    }
    html += ">";
    if (VOID_TAGS.has(tag)) continue;
    if (children) {
      html += RAW_TEXT_TAGS.has(tag) ? children.join("") : serializeContentNodes(children);
    }
    html += `</${tag}>`;
  }
  return html;
}

function parsePageModule(modulePath) {
  const source = fs.readFileSync(modulePath, "utf8");
  const exportIndex = source.search(/^export const page/m);
  const start = exportIndex < 0 ? -1 : source.indexOf("{", exportIndex);
  const end = source.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error(`${modulePath} 不是受支持的页面数据模块`);
  }
  return JSON.parse(source.slice(start, end + 1));
}

const INLINE_START = "// <<<PAGE_BEHAVIOR_START>>>\n";
const INLINE_END = "\n// <<<PAGE_BEHAVIOR_END>>>";

/** 从行为模块中还原原始内联脚本代码（逐字符一致，供测试与断言复用）。 */
export function readInlineBehaviorSource(pageId, index) {
  const file = path.join(projectRoot, "src/content/behaviors", `${pageId}-${index}.ts`);
  const source = fs.readFileSync(file, "utf8");
  const start = source.indexOf(INLINE_START);
  const end = source.lastIndexOf(INLINE_END);
  if (start < 0 || end < 0 || end < start) {
    throw new Error(`${file} 不是受支持的行为模块`);
  }
  return source.slice(start + INLINE_START.length, end);
}

/** 读取内容树页面数据：元信息 + 样式引用 + 内容树 + 还原出的脚本清单。 */
export function readPageSource(sourcePath) {
  const metadata = manifest.pages.find(page => page.sourcePath === sourcePath);
  if (!metadata) throw new Error(`页面清单中找不到 ${sourcePath}`);
  if (!metadata.dataModule) throw new Error(`${sourcePath} 没有结构化内容模块`);
  const data = parsePageModule(path.join(projectRoot, metadata.dataModule));
  const bodyHtml = serializeContentNodes(data.content);
  const headHtml = [
    ...data.styleLinks.map(href => `<link rel="stylesheet" href="${escapeAttr(href)}">`),
    ...data.inlineStyles.map(css => `<style>${css}</style>`)
  ].join("");
  const scripts = data.scripts.map(script =>
    script.kind === "shared"
      ? { src: script.src, shared: script.shared }
      : { code: readInlineBehaviorSource(data.id, script.index) }
  );

  return {
    ...data,
    ...metadata,
    bodyHtml,
    headHtml,
    scripts
  };
}

/** 用内容树还原出完整 HTML（含样式引用与还原后的脚本标签），供内容断言复用。 */
export function renderPageHtml(page) {
  const scripts = page.scripts
    .map(script =>
      "code" in script
        ? `<script>${script.code}</script>`
        : `<script src="${script.src}"></script>`
    )
    .join("");
  return (
    `<!doctype html><html><head><title>${page.title}</title>` +
    `<meta name="description" content="${page.description}">${page.headHtml}</head>` +
    `<body>${page.bodyHtml}${scripts}</body></html>`
  );
}

/** 把页面里的相对资源引用解析成 src/static/site 下的真实文件路径。 */
export function resolvePageAsset(sourcePath, reference) {
  const cleanReference = decodeURIComponent(reference.split(/[?#]/)[0]);
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(sourcePath), cleanReference));
  if (resolved === "catalog.html") return path.join(projectRoot, "src/catalog-entry.html");
  if (resolved === "index.html") return path.join(projectRoot, "src/index.html");
  // 独立课程目录页由页面清单生成（renjiao/catalog.html、sujiao/catalog.html），对应手写 React 页面组件
  if (resolved === "renjiao/catalog.html" || resolved === "sujiao/catalog.html") {
    return path.join(projectRoot, "src/pages/catalog", `${resolved.split("/")[0]}.tsx`);
  }
  return path.join(projectRoot, "src/static/site", resolved);
}

export function inlineScripts(page) {
  return page.scripts.filter(script => "code" in script).map(script => script.code);
}

export { manifest, projectRoot };
