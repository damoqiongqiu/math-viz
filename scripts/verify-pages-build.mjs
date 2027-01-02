import { access, readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const SITE_URL = "https://damoqiongqiu.github.io/math-viz/";
const githubBase = new URL(SITE_URL);
const manifest = JSON.parse(
  await readFile(path.join(root, "src/generated/page-manifest.json"), "utf8")
);
const failures = [];

const requiredFiles = ["index.html", "catalog.html", "404.html", ".nojekyll", "favicon.svg", "search-index.json", "sitemap.xml", "robots.txt", "assets/og-cover.png"];
const requiredDirectories = ["assets", "renjiao", "sujiao", "beijing", "shanghai", "beishida", "qingdao", "qingdao54", "xinan", "jijiao", "boost", "games"];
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
  ["games", 11]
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
// 全站允许引入的外部统计脚本（GA4 gtag.js，兼容旧 GTM 容器脚本）与 canonical 使用的站点自身绝对地址；其余绝对地址仍视为破坏 GitHub Pages 子路径。
const allowedExternalPattern = /^https:\/\/www\.googletagmanager\.com\/(?:gtm\.js\?id=GTM-|gtag\/js\?id=G-)[A-Z0-9]+$/;
const siteAbsolutePattern = /^https:\/\/damoqiongqiu\.github\.io\/math-viz\/(?:[a-z0-9][a-z0-9/_-]*\.html)?$/i;

function isAllowedExternal(reference) {
  return allowedExternalPattern.test(reference) || siteAbsolutePattern.test(reference);
}

function attrValue(tag, name) {
  if (!tag) return "";
  const match = tag.match(new RegExp(`(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? match[1] ?? match[2] ?? match[3] ?? "" : "";
}

function parseSeoHead(html) {
  const headEnd = html.indexOf("</head>");
  const head = headEnd >= 0 ? html.slice(0, headEnd) : html;
  const metaTags = [...head.matchAll(/<meta\b[^>]*>/gi)].map(match => match[0]);
  const linkTags = [...head.matchAll(/<link\b[^>]*>/gi)].map(match => match[0]);
  const findMeta = (attr, key) => metaTags.find(tag => attrValue(tag, attr) === key) || "";
  const ldJsons = [...head.matchAll(/<script\b[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1].trim());
  return {
    title: (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim() || "",
    description: attrValue(findMeta("name", "description"), "content"),
    keywords: attrValue(findMeta("name", "keywords"), "content"),
    robots: attrValue(findMeta("name", "robots"), "content"),
    canonical: attrValue(linkTags.find(tag => attrValue(tag, "rel") === "canonical") || "", "href"),
    ogTitle: attrValue(findMeta("property", "og:title"), "content"),
    ogDescription: attrValue(findMeta("property", "og:description"), "content"),
    ogUrl: attrValue(findMeta("property", "og:url"), "content"),
    ogImage: attrValue(findMeta("property", "og:image"), "content"),
    ogType: attrValue(findMeta("property", "og:type"), "content"),
    twitterCard: attrValue(findMeta("name", "twitter:card"), "content"),
    twitterTitle: attrValue(findMeta("name", "twitter:title"), "content"),
    twitterDescription: attrValue(findMeta("name", "twitter:description"), "content"),
    twitterImage: attrValue(findMeta("name", "twitter:image"), "content"),
    ldJsons
  };
}

function seoFailures(seo, expectedCanonical, label) {
  const issues = [];
  if (!seo.title) issues.push("缺少 title");
  if (!seo.description || seo.description.trim().length < 16) issues.push("缺少或过短的 meta description");
  if (!seo.keywords) issues.push("缺少 meta keywords");
  if (seo.robots !== "index,follow") issues.push(`robots 应为 index,follow，实际「${seo.robots || "缺失"}」`);
  if (seo.canonical !== expectedCanonical) issues.push(`canonical 应为 ${expectedCanonical}，实际「${seo.canonical || "缺失"}」`);
  for (const [key, value] of [
    ["og:title", seo.ogTitle],
    ["og:description", seo.ogDescription],
    ["og:url", seo.ogUrl],
    ["og:image", seo.ogImage],
    ["og:type", seo.ogType],
    ["twitter:card", seo.twitterCard],
    ["twitter:title", seo.twitterTitle],
    ["twitter:description", seo.twitterDescription],
    ["twitter:image", seo.twitterImage]
  ]) {
    if (!value) issues.push(`缺少 ${key}`);
  }
  if (seo.ogUrl && seo.ogUrl !== expectedCanonical) issues.push("og:url 与 canonical 不一致");
  if (!seo.ldJsons.length) issues.push("缺少 JSON-LD 结构化数据");
  for (const raw of seo.ldJsons) {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed["@context"] || (!parsed["@type"] && !parsed["@graph"])) issues.push("JSON-LD 缺少 @context/@type");
    } catch {
      issues.push("JSON-LD 不是合法 JSON");
    }
  }
  return issues;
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
if (indexHtml) {
  const indexSeo = parseSeoHead(indexHtml);
  if (!indexSeo.title.includes("看得见的数学")) failures.push("index.html 的 title 应包含品牌名「看得见的数学」");
  for (const issue of seoFailures(indexSeo, SITE_URL, "index.html")) failures.push(`index.html: ${issue}`);
}
const seoDescriptions = new Map();
const seoKeywords = new Map();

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
  const seo = parseSeoHead(html);
  for (const issue of seoFailures(seo, `${SITE_URL}${page.outputPath}`, page.id)) {
    failures.push(`${page.id}: ${issue}`);
  }
  const descriptionKey = seo.description.trim();
  if (descriptionKey) {
    if (seoDescriptions.has(descriptionKey)) failures.push(`meta description 重复：${page.id} 与 ${seoDescriptions.get(descriptionKey)}`);
    else seoDescriptions.set(descriptionKey, page.id);
  }
  const keywordsKey = seo.keywords.trim();
  if (keywordsKey) {
    if (seoKeywords.has(keywordsKey)) failures.push(`meta keywords 重复：${page.id} 与 ${seoKeywords.get(keywordsKey)}`);
    else seoKeywords.set(keywordsKey, page.id);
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
  if (!/^(renjiao|sujiao|beijing|shanghai|beishida|qingdao|qingdao54|xinan|jijiao|boost|games)\/[a-z0-9-]+\.html$/.test(page.outputPath)) {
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

try {
  const sitemapXml = await readFile(path.join(dist, "sitemap.xml"), "utf8");
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  if (locs.length !== manifest.pages.length + 1) {
    failures.push(`sitemap.xml 应包含 1 个首页 + ${manifest.pages.length} 个页面，实际 ${locs.length} 条`);
  }
  if (!locs.includes(SITE_URL)) failures.push("sitemap.xml 缺少首页地址");
  if (!locs.includes(`${SITE_URL}${manifest.pages[0].outputPath}`)) failures.push("sitemap.xml 缺少页面地址示例");
} catch {
  // 缺失文件已在上方记录。
}
try {
  const robotsTxt = await readFile(path.join(dist, "robots.txt"), "utf8");
  if (!robotsTxt.includes(`Sitemap: ${SITE_URL}sitemap.xml`)) failures.push("robots.txt 缺少 Sitemap 声明");
  if (!/Allow:\s*\//.test(robotsTxt)) failures.push("robots.txt 应允许抓取");
} catch {
  // 缺失文件已在上方记录。
}
try {
  const notFoundHtml = await readFile(path.join(dist, "404.html"), "utf8");
  if (!/<title>[^<]*404[^<]*<\/title>/.test(notFoundHtml)) failures.push("404.html 缺少含 404 的标题");
  if (!/name=["']?robots["']?\s+content=["']?noindex/.test(notFoundHtml)) failures.push("404.html 应设置 noindex");
  if (!/href=["']?https:\/\/damoqiongqiu\.github\.io\/math-viz\/["'\\s>]/.test(notFoundHtml)) failures.push("404.html 缺少回到首页的链接");
  if (!/href=["']?https:\/\/damoqiongqiu\.github\.io\/math-viz\/sujiao\/catalog\.html["'\\s>]/.test(notFoundHtml)) failures.push("404.html 缺少课程目录链接");
  const editionLinks = new Set(
    [...notFoundHtml.matchAll(/href=["']?https:\/\/damoqiongqiu\.github\.io\/math-viz\/([a-z0-9]+)\/catalog\.html/g)].map(match => match[1])
  );
  if (editionLinks.size < 9) failures.push(`404.html 应包含九版教材目录入口，实际 ${editionLinks.size} 个`);
  if (/<link[^>]+href=["']?\.\.?\//.test(notFoundHtml) || /<script[^>]+src=/.test(notFoundHtml)) {
    failures.push("404.html 不应引用相对路径的样式 / 脚本（在任意 URL 下会失效）");
  }
  if (!notFoundHtml.includes("math-viz:theme")) failures.push("404.html 缺少主题引导脚本");
  if (!notFoundHtml.includes("[data-theme")) failures.push("404.html 缺少深色 / 浅色主题样式");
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
    `${manifest.pages.length} page chunks, SEO metadata verified, .nojekyll present`
);
