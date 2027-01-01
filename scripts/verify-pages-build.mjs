import { access, readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const githubBase = new URL("https://damoqiongqiu.github.io/math-viz/");
const manifest = JSON.parse(
  await readFile(path.join(root, "src/generated/page-manifest.json"), "utf8")
);
const failures = [];

const requiredFiles = ["index.html", "catalog.html", ".nojekyll", "favicon.svg", "search-index.json"];
const requiredDirectories = ["assets", "renjiao", "sujiao", "beijing", "shanghai", "beishida", "qingdao", "qingdao54", "xinan", "jijiao", "boost", "games", "papers"];
const expectedHtmlCounts = new Map([
  ["renjiao", 97],
  ["sujiao", 131],
  ["beijing", 113],
  ["shanghai", 75],
  ["beishida", 113],
  ["qingdao", 114],
  ["qingdao54", 97],
  ["xinan", 93],
  ["jijiao", 85],
  ["boost", 77],
  ["games", 11],
  ["papers", 1]
]);
const asciiPathPattern = /^[\x20-\x7E]+$/;

for (const file of requiredFiles) {
  try {
    const fileStats = await stat(path.join(dist, file));
    if (!fileStats.isFile()) failures.push(`dist/${file} 不是文件`);
  } catch {
    failures.push(`dist/${file} 不存在`);
  }
}

for (const directory of requiredDirectories) {
  try {
    const stats = await readdir(path.join(dist, directory), { withFileTypes: true });
    const expectedCount = expectedHtmlCounts.get(directory);
    if (expectedCount !== undefined) {
      const actualCount = stats.filter(entry => entry.isFile() && entry.name.endsWith(".html")).length;
      if (actualCount !== expectedCount) {
        failures.push(`dist/${directory} 应有 ${expectedCount} 个 HTML，实际 ${actualCount} 个`);
      }
    }
  } catch {
    failures.push(`dist/${directory}/ 不存在`);
  }
}

const attributePattern = /(?:src|href)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s"'=<>`]+))/gi;
// 全站允许引入的外部统计脚本（GA4 gtag.js，兼容旧 GTM 容器脚本）；其余绝对地址仍视为破坏 GitHub Pages 子路径。
const allowedExternalPattern = /^https:\/\/www\.googletagmanager\.com\/(?:gtm\.js\?id=GTM-|gtag\/js\?id=G-)[A-Z0-9]+$/;

function isAllowedExternal(reference) {
  return allowedExternalPattern.test(reference);
}

async function verifyReferences(html, documentPath, { requireMinimum = 0, allowPageLinks = true } = {}) {
  let referenceCount = 0;
  const documentUrl = new URL(documentPath.split(path.sep).join("/"), githubBase);

  for (const match of html.matchAll(attributePattern)) {
    const reference = (match[1] ?? match[2] ?? match[3] ?? "").replaceAll("&amp;", "&");
    if (!reference || /^(?:#|data:|mailto:|tel:|javascript:)/i.test(reference)) continue;
    if (isAllowedExternal(reference)) continue;
    referenceCount += 1;

    if (/^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(reference) || reference.startsWith("/")) {
      failures.push(`${documentPath} 使用了非相对地址：${reference}`);
      continue;
    }

    const resolved = new URL(reference, documentUrl);
    if (!resolved.pathname.startsWith(githubBase.pathname)) {
      failures.push(`${documentPath} 的资源无法在 GitHub Pages 子路径解析：${reference}`);
      continue;
    }

    const relativePath = decodeURIComponent(resolved.pathname.slice(githubBase.pathname.length));
    if (!relativePath) continue;
    if (!allowPageLinks && relativePath.endsWith(".html")) continue;
    try {
      await access(path.join(dist, relativePath));
    } catch {
      failures.push(`${documentPath} 引用的文件不存在：${relativePath}`);
    }
  }

  if (referenceCount < requireMinimum) {
    failures.push(`${documentPath} 只找到 ${referenceCount} 个静态资源引用，构建结果不完整`);
  }
  return referenceCount;
}

let indexHtml = "";
try {
  indexHtml = await readFile(path.join(dist, "index.html"), "utf8");
} catch {
  // 缺失文件已在上方记录。
}
const rootReferenceCount = await verifyReferences(indexHtml, "index.html", { requireMinimum: 3 });

for (const page of manifest.pages) {
  const builtPath = path.join(dist, page.outputPath);
  let html;
  try {
    html = await readFile(builtPath, "utf8");
  } catch {
    failures.push(`缺少源码生成的页面：dist/${page.outputPath}`);
    continue;
  }
  if (!html.includes(`data-page-id=${page.id}`) && !html.includes(`data-page-id="${page.id}"`)) {
    failures.push(`dist/${page.outputPath} 缺少源码页面标识 ${page.id}`);
  }
  if (!html.includes("page-runtime.") || !html.includes("../assets/")) {
    failures.push(`dist/${page.outputPath} 没有引用相对路径的 page-runtime`);
  }
  await verifyReferences(html, page.outputPath);

  try {
    await access(path.join(root, page.componentModule));
  } catch {
    failures.push(`${page.sourcePath} 的 React 组件缺失`);
  }

  if (page.contentModule || page.headHtml) {
    failures.push(`${page.sourcePath} 仍保留旧格式字段 contentModule/headHtml`);
  }
  if (page.dataModule) {
    try {
      await access(path.join(root, page.dataModule));
    } catch {
      failures.push(`${page.sourcePath} 的结构化内容模块缺失`);
    }
  }
}

// 站点产物、页面 URL 与资源路径一律只用英文/ASCII 字符。
async function checkAsciiPaths(directory, relative = "") {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const relativePath = relative ? `${relative}/${entry.name}` : entry.name;
    if (!asciiPathPattern.test(relativePath)) {
      failures.push(`产物路径含非英文/非 ASCII 字符：${relativePath}`);
    }
    if (entry.isDirectory()) {
      await checkAsciiPaths(path.join(directory, entry.name), relativePath);
    }
  }
}
try {
  await checkAsciiPaths(dist);
} catch {
  failures.push("无法遍历 dist/ 检查英文路径");
}
for (const page of manifest.pages) {
  if (!/^(renjiao|sujiao|beijing|shanghai|beishida|qingdao|qingdao54|xinan|jijiao|boost|games|papers)\/[a-z0-9-]+\.html$/.test(page.outputPath)) {
    failures.push(`页面 URL 不是规范英文 slug：${page.outputPath}`);
  }
}

try {
  const assetChunkDir = path.join(dist, "assets/chunks");
  const chunkEntries = await readdir(assetChunkDir);
  // 共享依赖拆到独立的 vendor / shared chunk，按页源码块仍统一以 page- 前缀命名
  const chunkFiles = chunkEntries.filter(file => file.endsWith(".js") && file.startsWith("page-"));
  const sharedChunks = chunkEntries.filter(file => file.endsWith(".js") && !file.startsWith("page-"));
  if (chunkFiles.length !== manifest.pages.length) {
    failures.push(`按页源码块应有 ${manifest.pages.length} 个，实际 ${chunkFiles.length} 个`);
  }
  if (sharedChunks.length === 0) {
    failures.push("缺少共享依赖 chunk：生产构建应启用 splitChunks 拆分跨页公共模块");
  }
  const oversizedPageChunks = [];
  for (const file of chunkFiles) {
    const info = await stat(path.join(assetChunkDir, file));
    if (info.size > 300 * 1024) oversizedPageChunks.push(`${file}（${Math.round(info.size / 1024)}KB）`);
  }
  if (oversizedPageChunks.length) {
    failures.push(`按页源码块异常偏大，共享依赖可能未拆分：${oversizedPageChunks.slice(0, 3).join("、")}`);
  }
} catch {
  failures.push("dist/assets/chunks/ 不存在");
}

const retiredSourceEntries = [
  "小学",
  "拔高区",
  "游戏",
  "renjiao",
  "boost",
  "games",
  "assets",
  "data",
  "index.html",
  "catalog.html"
];
for (const entry of retiredSourceEntries) {
  try {
    await stat(path.join(root, entry));
    failures.push(`项目根目录不应存在构建产物/旧源副本：${entry}`);
  } catch {
    // 正常情况：旧源副本已经删除。
  }
}

try {
  const catalogEntry = await readFile(path.join(dist, "catalog.html"), "utf8");
  if (!catalogEntry.includes("sujiao/catalog.html")) {
    failures.push("dist/catalog.html 应默认跳转到苏教版独立目录页 sujiao/catalog.html");
  }
} catch {
  // 缺失文件已在上方记录。
}

if (failures.length) {
  console.error("GitHub Pages 产物检查失败：");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(
  `GitHub Pages artifact verified: ${requiredDirectories.length} directories, ` +
    `97 Renjiao + 131 Sujiao + 113 Beijing + 75 Shanghai + 113 Beishida + 114 Qingdao + 97 Qingdao54 + 93 Xinan + 85 Jijiao + 77 boost + 11 games source-built React pages, ${rootReferenceCount} relative root assets, ` +
    `${manifest.pages.length} page chunks, .nojekyll present`
);
