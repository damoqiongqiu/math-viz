/**
 * 全站搜索倒排索引（纯函数，浏览器与 Node 测试共用）：
 * - 中文按“单字 + 相邻二元组”切词，英文/数字按词切分；
 * - `buildPostingEntries()` 生成 IndexedDB 持久化的 term → ids 倒排表；
 * - `rankSearchCandidates()` 对候选条目按标题命中、副标题命中、正文出现次数和条目类型打分排序。
 */

export type SearchKind = "lesson" | "boost" | "game";

export interface SearchEntry {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly href: string;
  readonly edition: string;
  readonly editionLabel: string;
  readonly kind: SearchKind;
  readonly text: string;
}

export interface SearchCorpus {
  readonly version: string;
  readonly entries: readonly SearchEntry[];
}

export interface SearchResult {
  readonly items: readonly SearchEntry[];
  readonly total: number;
}

const HAN_RUN = /[\u3400-\u9fff]+/g;
const TOKEN_RUN = /[\u3400-\u9fff]+|[a-z0-9]+/g;

export function normalizeSearchText(input: string): string {
  return String(input ?? "")
    .normalize("NFKC")
    .toLocaleLowerCase("zh-CN")
    .replace(/\s+/g, " ")
    .trim();
}

/** 索引端切词：中文输出每个单字与相邻二元组，英文/数字输出完整单词。 */
export function tokenizeText(text: string): string[] {
  const normalized = normalizeSearchText(text);
  const tokens: string[] = [];
  for (const match of normalized.matchAll(/[\u3400-\u9fff]+|[a-z0-9]+/g)) {
    const run = match[0];
    if (/^[\u3400-\u9fff]/.test(run)) {
      for (let i = 0; i < run.length; i += 1) {
        tokens.push(run[i]!);
        if (i + 1 < run.length) tokens.push(run.slice(i, i + 2));
      }
    } else if (run.length >= 1) {
      tokens.push(run);
    }
  }
  return Array.from(new Set(tokens));
}

/** 查询端切词：中文整词用相邻二元组匹配，单字用单字；英文/数字按词匹配。 */
export function tokenizeQuery(query: string): string[] {
  const normalized = normalizeSearchText(query);
  const tokens: string[] = [];
  for (const match of normalized.matchAll(TOKEN_RUN)) {
    const run = match[0];
    if (/^[\u3400-\u9fff]/.test(run)) {
      if (run.length === 1) tokens.push(run);
      else for (let i = 0; i + 1 < run.length; i += 1) tokens.push(run.slice(i, i + 2));
    } else if (run.length >= 1) {
      tokens.push(run);
    }
  }
  return Array.from(new Set(tokens));
}

/** 从条目文本构建 term → ids 倒排表（按条目顺序，id 去重）。 */
export function buildPostingEntries(entries: readonly SearchEntry[]): { term: string; ids: string[] }[] {
  const map = new Map<string, string[]>();
  for (const entry of entries) {
    const haystack = `${entry.title} ${entry.subtitle} ${entry.text}`;
    for (const term of tokenizeText(haystack)) {
      const list = map.get(term);
      if (!list) map.set(term, [entry.id]);
      else if (list[list.length - 1] !== entry.id) list.push(entry.id);
    }
  }
  return Array.from(map.entries())
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .map(([term, ids]) => ({ term, ids }));
}

/** 多关键词取交集（AND）：返回同时在所有 posting 中的条目 id。 */
export function intersectPostingLists(lists: readonly (readonly string[] | undefined)[]): string[] {
  if (lists.length === 0) return [];
  if (lists.some(list => !list || list.length === 0)) return [];
  const sorted = [...lists].sort((a, b) => (a!.length - b!.length));
  const rest = sorted.slice(1).map(list => new Set(list));
  const base = sorted[0]!;
  return base.filter(id => rest.every(set => set.has(id)));
}

function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  let count = 0;
  let from = 0;
  while (from <= haystack.length - needle.length) {
    const at = haystack.indexOf(needle, from);
    if (at < 0) break;
    count += 1;
    from = at + Math.max(1, needle.length);
  }
  return count;
}

/** 对已命中的候选条目打分排序：标题完整命中 > 副标题 > 正文多次出现，同分保持稳定顺序。 */
export function rankSearchCandidates(candidates: readonly SearchEntry[], query: string, limit = 12): SearchResult {
  const normalized = normalizeSearchText(query);
  const tokens = tokenizeQuery(query);
  const scored = candidates.map((entry, index) => {
    const title = normalizeSearchText(entry.title);
    const subtitle = normalizeSearchText(entry.subtitle);
    const text = normalizeSearchText(entry.text);
    let score = 0;
    if (normalized && title.includes(normalized)) score += 48;
    if (normalized && subtitle.includes(normalized)) score += 12;
    score += Math.min(5, countOccurrences(title, normalized)) * 8;
    score += Math.min(3, countOccurrences(subtitle, normalized)) * 3;
    score += Math.min(5, countOccurrences(text, normalized)) * 3;
    for (const token of tokens) {
      if (title.includes(token)) score += 5;
      if (subtitle.includes(token)) score += 2;
      if (text.includes(token)) score += 1;
    }
    if (entry.kind === "lesson") score += 2;
    score -= Math.min(6, title.length / 20);
    return { entry, score, index };
  });
  scored.sort((a, b) => b.score - a.score || a.index - b.index);
  return { items: scored.slice(0, limit).map(item => item.entry), total: scored.length };
}

/** 内存版全量搜索（IndexedDB 不可用时的兜底，也用于 Node 单元测试）。 */
export function searchEntries(entries: readonly SearchEntry[], query: string, limit = 12): SearchResult {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return { items: [], total: 0 };
  const postings = new Map(buildPostingEntries(entries).map(item => [item.term, item.ids]));
  const ids = intersectPostingLists(tokens.map(token => postings.get(token)));
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  const candidates = ids.map(id => byId.get(id)).filter((entry): entry is SearchEntry => Boolean(entry));
  return rankSearchCandidates(candidates, query, limit);
}
