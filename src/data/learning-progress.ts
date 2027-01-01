/**
 * 学习进度持久化：把用户最近一次进入的课程（人教版 / 苏教版 / 拔高区 / 游戏区）记录到 localStorage，
 * 供首页“继续上次学习”卡片直接跳回；兼容旧版只保存 id 的键。
 */
import type { Grade } from "./catalog.ts";
import { EDITIONS, EDITION_IDS_PATTERN, getEditionMeta } from "./edition-meta.ts";
import { recordLessonActivity, rememberLastEdition } from "../storage/client-store.ts";
import type { Edition } from "./edition-meta.ts";

export type LessonKind = Edition | "boost" | "games";

export interface LastLesson {
  readonly id: string;
  readonly kind: LessonKind;
  readonly title: string;
  readonly href: string;
  readonly subtitle: string;
  readonly grade?: Grade;
  readonly visitedAt: number;
}

export interface LessonCatalogItem {
  readonly id: string;
  readonly title: string;
  readonly href: string;
  readonly grade: Grade;
  readonly unit: string;
  readonly volume?: "上册" | "下册";
}

export interface LearningStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const LAST_LESSON_KEY = "math-viz:last-lesson";
/** 旧版首页只存 catalog id 的键，仅用于读取迁移。 */
export const LEGACY_LAST_LESSON_KEY = "math-viz:last-react-lesson";

const VALID_GRADES: readonly Grade[] = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];
const HREF_PATTERN = new RegExp(`^(${EDITION_IDS_PATTERN}|boost|games)/[a-z0-9-]+\\.html$`);
const EDITION_HREF_PATTERN = new RegExp(`^(${EDITION_IDS_PATTERN})/`);
const VALID_KINDS: ReadonlySet<string> = new Set<string>([...EDITIONS.map(item => item.id), "boost", "games"]);

function browserStorage(): LearningStorage | null {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

/** 清理页面标题后缀，得到适合首页卡片展示的课程短标题。 */
export function displayLessonTitle(rawTitle: string): string {
  const segments = (rawTitle.split("｜")[0] ?? "")
    .split(" · ")
    .map(segment => segment.trim())
    .filter(segment => segment && segment !== "拔高区" && segment !== "思维训练营");
  return segments.join(" · ") || rawTitle.trim();
}

export function lessonFromCatalogItem(item: LessonCatalogItem): Omit<LastLesson, "visitedAt"> {
  const edition = (item.href.match(EDITION_HREF_PATTERN)?.[1] ?? "renjiao") as LessonKind;
  const label = edition === "renjiao" ? "" : getEditionMeta(edition as Edition).label;
  const subtitle = edition === "renjiao" ? `${item.grade} · ${item.unit}` : `${label} · ${item.grade}${item.volume ?? ""} · ${item.unit}`;
  return {
    id: item.id,
    kind: edition as LessonKind,
    title: item.title,
    href: item.href,
    subtitle,
    grade: item.grade
  };
}

/** 写入最近学习的课程；存储不可用（隐私模式/配额满）时静默忽略。 */
export function rememberLesson(
  entry: Omit<LastLesson, "visitedAt">,
  storage: LearningStorage | null = browserStorage()
): LastLesson {
  const next: LastLesson = { ...entry, visitedAt: Date.now() };
  try {
    storage?.setItem(LAST_LESSON_KEY, JSON.stringify(next));
  } catch {
    // 本地存储不可用时不影响学习页渲染。
  }
  rememberLastEdition(entry.kind);
  void recordLessonActivity({
    id: entry.id,
    title: displayLessonTitle(entry.title),
    href: entry.href,
    edition: entry.kind,
    kind: entry.kind,
    ...(entry.grade ? { grade: entry.grade } : {})
  });
  return next;
}

export function parseLastLesson(raw: string | null): LastLesson | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<LastLesson> | null;
    if (!value || typeof value !== "object") return null;
    const { id, kind, title, href, subtitle, grade, visitedAt } = value;
    if (typeof id !== "string" || typeof title !== "string" || typeof subtitle !== "string") {
      return null;
    }
    if (typeof href !== "string" || !HREF_PATTERN.test(href)) return null;
    if (typeof kind !== "string" || !VALID_KINDS.has(kind)) return null;
    if (!href.startsWith(`${kind}/`)) return null;
    const validGrade = VALID_GRADES.find(item => item === grade);
    return {
      id,
      kind,
      title,
      href,
      subtitle,
      ...(validGrade ? { grade: validGrade } : {}),
      visitedAt: typeof visitedAt === "number" && Number.isFinite(visitedAt) ? visitedAt : 0
    };
  } catch {
    return null;
  }
}

export function readLastLesson(storage: LearningStorage | null = browserStorage()): LastLesson | null {
  if (!storage) return null;
  try {
    return parseLastLesson(storage.getItem(LAST_LESSON_KEY));
  } catch {
    return null;
  }
}

/** 读取旧版存储的课程 id（仅旧键存在时非空），供首页映射回目录条目。 */
export function readLegacyLessonId(storage: LearningStorage | null = browserStorage()): string | null {
  if (!storage) return null;
  try {
    const id = storage.getItem(LEGACY_LAST_LESSON_KEY);
    return id && /^[a-z0-9-]+$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
