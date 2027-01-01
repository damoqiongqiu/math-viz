import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildPostingEntries,
  intersectPostingLists,
  normalizeSearchText,
  rankSearchCandidates,
  searchEntries,
  tokenizeQuery,
  tokenizeText
} from "../../src/data/search-engine.ts";
import { readCookie, writeCookie } from "../../src/storage/client-store.ts";

const root = path.resolve(import.meta.dirname, "..", "..");
const corpus = JSON.parse(fs.readFileSync(path.join(root, "src/generated/search-index.json"), "utf8"));

test("搜索分词：中文按单字与相邻二元组、英文数字按词切分，查询与索引使用同一规范", () => {
  assert.equal(normalizeSearchText("  ＡＢＣ　分数 "), "abc 分数");
  const indexed = tokenizeText("观察物体");
  assert.ok(indexed.includes("观") && indexed.includes("观察") && indexed.includes("察物") && indexed.includes("物体"));
  assert.deepEqual(tokenizeQuery("观察物体"), ["观察", "察物", "物体"]);
  assert.deepEqual(tokenizeQuery("圆"), ["圆"]);
  assert.deepEqual(tokenizeQuery(" 百分数 "), ["百分", "分数"]);
  assert.deepEqual(tokenizeQuery("abc-12"), ["abc", "12"]);
  assert.deepEqual(tokenizeQuery("   "), []);
});

test("倒排检索：求交、排序与无结果兜底，标题命中优先于正文命中", () => {
  const entries = [
    { id: "a", title: "观察物体（二）", subtitle: "人教版 · 五年级下册", href: "renjiao/observe-2.html", edition: "renjiao", editionLabel: "人教版", kind: "lesson", text: "从不同方向观察物体" },
    { id: "b", title: "分数乘法", subtitle: "苏教版 · 六年级上册", href: "sujiao/sj-frac-mul.html", edition: "sujiao", editionLabel: "苏教版", kind: "lesson", text: "分数乘法与约分" },
    { id: "c", title: "思维专题", subtitle: "拔高区", href: "boost/a.html", edition: "boost", editionLabel: "拔高区", kind: "boost", text: "观察物体 空间想象 观察" }
  ];
  const postings = new Map(buildPostingEntries(entries).map(item => [item.term, item.ids]));
  assert.deepEqual(intersectPostingLists([postings.get("观察"), postings.get("物体")]).sort(), ["a", "c"]);
  assert.deepEqual(intersectPostingLists([postings.get("观察"), postings.get("分数")]), []);
  assert.deepEqual(intersectPostingLists([undefined]), []);
  const found = searchEntries(entries, "观察物体", 8);
  assert.equal(found.total, 2);
  assert.equal(found.items[0].id, "a", "标题完整命中应排在仅正文命中的条目之前");
  const ranked = rankSearchCandidates(entries, "分数", 1);
  assert.equal(ranked.items.length, 1);
  assert.equal(ranked.items[0].id, "b");
  assert.deepEqual(searchEntries(entries, "不存在的词"), { items: [], total: 0 });
  assert.deepEqual(searchEntries(entries, ""), { items: [], total: 0 });
});

test("全站搜索语料：979 条覆盖九版 891 个知识点 + 拔高 77 + 游戏 11，版本哈希与字段完整", () => {
  assert.equal(corpus.entries.length, 979);
  assert.match(corpus.version, /^[0-9a-f]{12}$/);
  assert.equal(new Set(corpus.entries.map(entry => entry.id)).size, 979);
  const counts = { lesson: 0, boost: 0, game: 0 };
  const editions = new Set();
  for (const entry of corpus.entries) {
    counts[entry.kind] += 1;
    assert.ok(entry.id && entry.title && entry.subtitle && entry.href && entry.edition && entry.editionLabel && entry.text);
    assert.match(entry.href, /^[a-z0-9-]+\/[a-z0-9-]+\.html$/, `${entry.id} href 非法`);
    assert.ok(!/https?:\/\//.test(entry.href), `${entry.id} 不应引用网络地址`);
    if (entry.kind === "lesson") editions.add(entry.edition);
  }
  assert.deepEqual(counts, { lesson: 891, boost: 77, game: 11 });
  assert.equal(editions.size, 9, "九版教材均应在搜索语料中");
  const found = searchEntries(corpus.entries, "观察物体", 20);
  assert.ok(found.total >= 10 && found.items.some(item => item.edition === "renjiao"));
  const crossEdition = new Set(found.items.map(item => item.edition));
  assert.ok(crossEdition.size >= 3, "全站搜索应能跨版本返回结果");
  assert.ok(searchEntries(corpus.entries, "凑24点", 5).items.some(item => item.kind === "game"));
});

test("Cookie 工具在无 DOM 环境下安全降级", () => {
  assert.equal(readCookie("math-viz-theme"), null);
  assert.doesNotThrow(() => writeCookie("math-viz-theme", "light"));
});
