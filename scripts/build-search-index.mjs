/**
 * 构建全站搜索语料：把九版教材目录（891 个知识点）、拔高专题与思维训练游戏合并成
 * `src/generated/search-index.json`（构建时再复制到 dist/search-index.json）。
 * 浏览器首次搜索时会把这份语料切成倒排索引并持久化到 IndexedDB，供离线本地搜索复用。
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EDITIONS } from "../src/data/edition-meta.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "src", "generated", "search-index.json");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "src", "generated", "page-manifest.json"), "utf8"));

const catalogFile = id => path.join(root, "src", "data", id === "renjiao" ? "catalog.json" : `catalog-${id}.json`);
const entries = [];

for (const edition of EDITIONS) {
  const items = JSON.parse(fs.readFileSync(catalogFile(edition.id), "utf8"));
  for (const item of items) {
    entries.push({
      id: `${edition.id}/${item.id}`,
      title: item.title,
      subtitle: `${edition.label} · ${item.grade}${item.volume} · ${item.unit}`,
      href: item.href,
      edition: edition.id,
      editionLabel: edition.label,
      kind: "lesson",
      text: `${item.title} ${item.grade} ${item.volume} ${item.unit} ${item.action} ${item.desc} ${edition.label}`
    });
  }
}

for (const page of manifest.pages.filter(item => item.kind === "boost")) {
  const isHub = page.outputPath === "boost/hub.html";
  const title = isHub ? "拔高区 · 图解小学数学思维训练题" : page.title.replace(/\s*·\s*拔高区$/, "");
  entries.push({
    id: page.id,
    title,
    subtitle: "拔高区 · 思维专题",
    href: page.outputPath,
    edition: "boost",
    editionLabel: "拔高区",
    kind: "boost",
    text: `${title} 拔高区 思维 专题 ${page.description ?? ""}`
  });
}

for (const page of manifest.pages.filter(item => item.kind === "games")) {
  const isHub = page.outputPath === "games/hub.html";
  const title = isHub ? "思维训练营 · 选择训练" : page.title.replace(/\s*·\s*思维训练营$/, "");
  entries.push({
    id: page.id,
    title,
    subtitle: "思维训练营 · 数学游戏",
    href: page.outputPath,
    edition: "games",
    editionLabel: "思维训练营",
    kind: "game",
    text: `${title} 思维训练营 数学游戏 ${page.description ?? ""}`
  });
}

const version = crypto.createHash("sha1").update(JSON.stringify(entries)).digest("hex").slice(0, 12);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify({ version, entries })}\n`, "utf8");
const lessons = entries.filter(entry => entry.kind === "lesson").length;
const boosts = entries.filter(entry => entry.kind === "boost").length;
const games = entries.filter(entry => entry.kind === "game").length;
console.log(`search-index.json：${entries.length} 条（课程 ${lessons} + 拔高 ${boosts} + 游戏 ${games}），版本 ${version}`);
