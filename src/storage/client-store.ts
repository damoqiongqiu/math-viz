/**
 * 浏览器端用户状态与本地索引（无服务端）：
 * - IndexedDB `math-viz-client`：学习活动 `activity`、搜索历史 `searchHistory`、
 *   搜索语料 `searchEntries` 与倒排表 `searchPostings`、索引元信息 `meta`；
 * - localStorage 兜底：IndexedDB 不可用时退化为本地数组存储，搜索语料内存构建；
 * - Cookie：主题偏好（供首屏 theme-boot 回退读取）与最近教材版本提示。
 * 所有浏览器 API 调用均做特性检测，Node 测试环境静默跳过。
 */
import {
  buildPostingEntries,
  intersectPostingLists,
  rankSearchCandidates,
  tokenizeQuery
} from "../data/search-engine.ts";
import type { SearchCorpus, SearchEntry, SearchResult } from "../data/search-engine.ts";

export const CLIENT_DB_NAME = "math-viz-client";
export const CLIENT_DB_VERSION = 1;
export const THEME_COOKIE = "math-viz-theme";
export const LAST_EDITION_COOKIE = "math-viz-edition";
const ACTIVITY_FALLBACK_KEY = "math-viz:activity-fallback";
const SEARCH_HISTORY_FALLBACK_KEY = "math-viz:search-history";

export interface LessonActivity {
  readonly id: string;
  readonly title: string;
  readonly href: string;
  readonly edition: string;
  readonly kind: string;
  readonly grade?: string;
  readonly visitedAt: number;
  readonly visits: number;
}

export interface SearchIndexInfo {
  readonly entries: number;
  readonly terms: number;
  readonly updatedAt: number;
  readonly version: string;
}

let dbPromise: Promise<IDBDatabase | null> | null = null;
let corpusPromise: Promise<SearchCorpus | null> | null = null;
let indexBuildPromise: Promise<"idb" | "memory" | "none"> | null = null;
let memoryPostings: Map<string, string[]> | null = null;
let memoryInfo: SearchIndexInfo | null = null;

export function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  try {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
    return match ? decodeURIComponent(match[1]!) : null;
  } catch {
    return null;
  }
}

export function writeCookie(name: string, value: string, maxAgeDays = 365): void {
  if (typeof document === "undefined") return;
  try {
    const secure = typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${Math.max(1, Math.round(maxAgeDays * 86400))}; Path=/; SameSite=Lax${secure}`;
  } catch {
    /* Cookie 被禁用时忽略，不影响主流程 */
  }
}

export function rememberLastEdition(edition: string): void {
  writeCookie(LAST_EDITION_COOKIE, edition, 180);
}

function localGetJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function localSetJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* 存储不可用时忽略 */
  }
}

export function openClientDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise(resolve => {
    let settled = false;
    const finish = (value: IDBDatabase | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    try {
      const request = indexedDB.open(CLIENT_DB_NAME, CLIENT_DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains("activity")) db.createObjectStore("activity", { keyPath: "id" });
        if (!db.objectStoreNames.contains("searchHistory")) db.createObjectStore("searchHistory", { keyPath: "query" });
        if (!db.objectStoreNames.contains("searchEntries")) db.createObjectStore("searchEntries", { keyPath: "id" });
        if (!db.objectStoreNames.contains("searchPostings")) db.createObjectStore("searchPostings", { keyPath: "term" });
        if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta", { keyPath: "key" });
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        finish(db);
      };
      request.onerror = () => finish(null);
      request.onblocked = () => finish(null);
    } catch {
      finish(null);
    }
  });
  return dbPromise;
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction aborted"));
  });
}

/** 记录一次课程/知识点访问（IndexedDB 持久化，失败时退化到 localStorage 最近 30 条）。 */
export async function recordLessonActivity(entry: Omit<LessonActivity, "visitedAt" | "visits">): Promise<void> {
  const at = Date.now();
  try {
    const db = await openClientDb();
    if (db) {
      const tx = db.transaction("activity", "readwrite");
      const store = tx.objectStore("activity");
      const done = transactionDone(tx);
      const getReq = store.get(entry.id);
      getReq.onsuccess = () => {
        const existing = getReq.result as LessonActivity | undefined;
        store.put({
          ...entry,
          visitedAt: at,
          visits: (existing?.visits ?? 0) + 1
        } satisfies LessonActivity);
      };
      await done;
      return;
    }
  } catch {
    /* 落到 localStorage 兜底 */
  }
  const list = localGetJson<LessonActivity[]>(ACTIVITY_FALLBACK_KEY, []);
  const existing = list.find(item => item.id === entry.id);
  const next = existing
    ? list.map(item => (item.id === entry.id ? { ...item, ...entry, visitedAt: at, visits: item.visits + 1 } : item))
    : [...list, { ...entry, visitedAt: at, visits: 1 }];
  next.sort((a, b) => b.visitedAt - a.visitedAt);
  localSetJson(ACTIVITY_FALLBACK_KEY, next.slice(0, 30));
}

export async function listRecentActivity(limit = 6): Promise<LessonActivity[]> {
  try {
    const db = await openClientDb();
    if (db) {
      const tx = db.transaction("activity", "readonly");
      const done = transactionDone(tx);
      const rows = await requestResult<LessonActivity[]>(tx.objectStore("activity").getAll());
      await done;
      return rows.sort((a, b) => b.visitedAt - a.visitedAt).slice(0, limit);
    }
  } catch {
    /* 兜底 */
  }
  return localGetJson<LessonActivity[]>(ACTIVITY_FALLBACK_KEY, [])
    .sort((a, b) => b.visitedAt - a.visitedAt)
    .slice(0, limit);
}

/** 写入一条搜索历史（去重、保留最近 12 条，IndexedDB 失败时退化 localStorage）。 */
export async function addSearchQuery(rawQuery: string): Promise<void> {
  const query = rawQuery.trim().slice(0, 40);
  if (!query) return;
  const at = Date.now();
  // 先同步写入 localStorage 镜像：即使用户马上跳转导致 IndexedDB 事务被中断，返回首页仍能看到最近搜索
  const localRows = localGetJson<{ query: string; at: number }[]>(SEARCH_HISTORY_FALLBACK_KEY, []);
  localSetJson(SEARCH_HISTORY_FALLBACK_KEY, [{ query, at }, ...localRows.filter(row => row.query !== query)].slice(0, 12));
  try {
    const db = await openClientDb();
    if (db) {
      const tx = db.transaction("searchHistory", "readwrite");
      const store = tx.objectStore("searchHistory");
      const done = transactionDone(tx);
      store.put({ query, at });
      await done;
    }
  } catch {
    /* localStorage 镜像已写入，忽略 IndexedDB 失败 */
  }
}

export async function listSearchHistory(limit = 6): Promise<string[]> {
  const merged = new Map<string, number>();
  for (const row of localGetJson<{ query: string; at: number }[]>(SEARCH_HISTORY_FALLBACK_KEY, [])) {
    merged.set(row.query, Math.max(merged.get(row.query) ?? 0, row.at));
  }
  try {
    const db = await openClientDb();
    if (db) {
      const tx = db.transaction("searchHistory", "readonly");
      const done = transactionDone(tx);
      const rows = await requestResult<{ query: string; at: number }[]>(tx.objectStore("searchHistory").getAll());
      await done;
      for (const row of rows) merged.set(row.query, Math.max(merged.get(row.query) ?? 0, row.at));
    }
  } catch {
    /* 兜底：仅使用 localStorage 镜像 */
  }
  return Array.from(merged.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([query]) => query);
}

export async function clearSearchHistory(): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(SEARCH_HISTORY_FALLBACK_KEY);
    } catch {
      /* ignore */
    }
  }
  try {
    const db = await openClientDb();
    if (db) {
      const tx = db.transaction("searchHistory", "readwrite");
      const done = transactionDone(tx);
      tx.objectStore("searchHistory").clear();
      await done;
    }
  } catch {
    /* 兜底镜像已清理 */
  }
}

function fetchSearchCorpus(): Promise<SearchCorpus | null> {
  if (typeof fetch === "undefined") return Promise.resolve(null);
  if (!corpusPromise) {
    corpusPromise = fetch("search-index.json", { cache: "force-cache" })
      .then(async response => {
        if (!response.ok) return null;
        const data = (await response.json()) as Partial<SearchCorpus>;
        if (!data || !Array.isArray(data.entries) || typeof data.version !== "string") return null;
        return { version: data.version, entries: data.entries as SearchEntry[] };
      })
      .catch(() => null);
  }
  return corpusPromise;
}

async function readIndexMeta(db: IDBDatabase): Promise<SearchIndexInfo | null> {
  try {
    const tx = db.transaction("meta", "readonly");
    const done = transactionDone(tx);
    const row = await requestResult<{ key: string; value: SearchIndexInfo } | undefined>(tx.objectStore("meta").get("searchIndex"));
    await done;
    if (!row || !row.value) return null;
    return row.value;
  } catch {
    return null;
  }
}

async function buildIdbIndex(db: IDBDatabase, corpus: SearchCorpus): Promise<SearchIndexInfo> {
  const postings = buildPostingEntries(corpus.entries);
  const tx = db.transaction(["searchEntries", "searchPostings", "meta"], "readwrite");
  const entriesStore = tx.objectStore("searchEntries");
  const postingsStore = tx.objectStore("searchPostings");
  const metaStore = tx.objectStore("meta");
  entriesStore.clear();
  postingsStore.clear();
  for (const entry of corpus.entries) entriesStore.put(entry);
  for (const posting of postings) postingsStore.put(posting);
  const info: SearchIndexInfo = { entries: corpus.entries.length, terms: postings.length, updatedAt: Date.now(), version: corpus.version };
  metaStore.put({ key: "searchIndex", value: info });
  await transactionDone(tx);
  return info;
}

async function ensureSearchIndex(): Promise<"idb" | "memory" | "none"> {
  if (indexBuildPromise) return indexBuildPromise;
  indexBuildPromise = (async () => {
    const corpus = await fetchSearchCorpus();
    if (!corpus) return "none";
    const db = await openClientDb();
    if (db) {
      try {
        const meta = await readIndexMeta(db);
        if (meta && meta.version === corpus.version && meta.entries === corpus.entries.length) return "idb";
        await buildIdbIndex(db, corpus);
        return "idb";
      } catch {
        /* 建索引失败时使用内存倒排兜底 */
      }
    }
    return "memory";
  })();
  return indexBuildPromise;
}

/** 预热全站搜索：首页搜索框获得焦点时调用，提前拉取语料并把倒排索引写入 IndexedDB。 */
export async function primeGlobalSearch(): Promise<void> {
  await ensureSearchIndex();
}

/** 读取本地索引状态（供首页搜索面板展示本地缓存信息）。 */
export async function getSearchIndexInfo(): Promise<SearchIndexInfo | null> {
  const mode = await ensureSearchIndex();
  const corpus = await fetchSearchCorpus();
  if (!corpus) return null;
  if (mode === "idb") {
    const db = await openClientDb();
    if (db) {
      const info = await readIndexMeta(db);
      if (info) return info;
    }
  }
  if (!memoryPostings) {
    memoryPostings = new Map(buildPostingEntries(corpus.entries).map(item => [item.term, item.ids]));
    memoryInfo = { entries: corpus.entries.length, terms: memoryPostings.size, updatedAt: Date.now(), version: corpus.version };
  }
  return memoryInfo;
}

export async function searchGlobal(query: string, limit = 12): Promise<SearchResult & { mode: "idb" | "memory" | "none" }> {
  const keyword = query.trim();
  if (!keyword) return { items: [], total: 0, mode: await ensureSearchIndex() };
  const mode = await ensureSearchIndex();
  const corpus = await fetchSearchCorpus();
  if (!corpus) return { items: [], total: 0, mode: "none" };
  const tokens = tokenizeQuery(keyword);
  if (tokens.length === 0) return { items: [], total: 0, mode };
  const db = mode === "idb" ? await openClientDb() : null;
  if (db) {
    try {
      const postTx = db.transaction("searchPostings", "readonly");
      const postDone = transactionDone(postTx);
      const postStore = postTx.objectStore("searchPostings");
      const postingRows = await Promise.all(tokens.map(token => requestResult<{ term: string; ids: string[] } | undefined>(postStore.get(token))));
      await postDone;
      const ids = intersectPostingLists(postingRows.map(row => row?.ids));
      if (ids.length === 0) return { items: [], total: 0, mode: "idb" };
      const entryTx = db.transaction("searchEntries", "readonly");
      const entryDone = transactionDone(entryTx);
      const entryStore = entryTx.objectStore("searchEntries");
      const rows = await Promise.all(ids.map(id => requestResult<SearchEntry | undefined>(entryStore.get(id))));
      await entryDone;
      const candidates = rows.filter((entry): entry is SearchEntry => Boolean(entry));
      const ranked = rankSearchCandidates(candidates, keyword, limit);
      return { ...ranked, mode: "idb" };
    } catch {
      /* 继续走内存兜底 */
    }
  }
  if (!memoryPostings) {
    memoryPostings = new Map(buildPostingEntries(corpus.entries).map(item => [item.term, item.ids]));
  }
  const ids = intersectPostingLists(tokens.map(token => memoryPostings!.get(token)));
  if (ids.length === 0) return { items: [], total: 0, mode: "memory" };
  const byId = new Map(corpus.entries.map(entry => [entry.id, entry]));
  const candidates = ids.map(id => byId.get(id)).filter((entry): entry is SearchEntry => Boolean(entry));
  const ranked = rankSearchCandidates(candidates, keyword, limit);
  return { ...ranked, mode: "memory" };
}
