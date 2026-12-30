import rawCatalog from "./catalog.json";

export interface CatalogItem {
  id: string;
  title: string;
  grade: Grade;
  volume: "上册" | "下册";
  unit: string;
  action: string;
  href: string;
  desc: string;
  done: string;
}

export type Grade = "一年级" | "二年级" | "三年级" | "四年级" | "五年级" | "六年级";

export interface GradeTheme {
  number: string;
  color: string;
  soft: string;
}

export const GRADES: Grade[] = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];

export const GRADE_THEMES: Record<Grade, GradeTheme> = {
  一年级: { number: "01", color: "#16866b", soft: "#dff4ec" },
  二年级: { number: "02", color: "#246bb0", soft: "#e0effc" },
  三年级: { number: "03", color: "#bf7a09", soft: "#fff0c9" },
  四年级: { number: "04", color: "#bd3c74", soft: "#fbe1ec" },
  五年级: { number: "05", color: "#6b4bb0", soft: "#ece3f9" },
  六年级: { number: "06", color: "#c54a2b", soft: "#fbe2d9" }
};

export const catalog = rawCatalog as CatalogItem[];

export const gradeCounts = GRADES.map(grade => ({
  grade,
  count: catalog.filter(item => item.grade === grade).length
}));

export function groupByGrade(items: CatalogItem[]): Map<Grade, CatalogItem[]> {
  const groups = new Map<Grade, CatalogItem[]>();
  for (const item of items) {
    const list = groups.get(item.grade) ?? [];
    list.push(item);
    groups.set(item.grade, list);
  }
  return groups;
}

export function groupByUnit(items: CatalogItem[]): Array<{ key: string; volume: string; unit: string; items: CatalogItem[] }> {
  const groups = new Map<string, { key: string; volume: string; unit: string; items: CatalogItem[] }>();
  for (const item of items) {
    const key = `${item.volume}::${item.unit}`;
    const group = groups.get(key) ?? { key, volume: item.volume, unit: item.unit, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
}

const LAST_LESSON_KEY = "math-viz:last-react-lesson";

export function readLastLesson(): CatalogItem | null {
  try {
    const id = window.localStorage.getItem(LAST_LESSON_KEY);
    return catalog.find(item => item.id === id) ?? null;
  } catch {
    return null;
  }
}

export function rememberLesson(item: CatalogItem): void {
  try {
    window.localStorage.setItem(LAST_LESSON_KEY, item.id);
  } catch {
    // 本地存储不可用时不影响跳转。
  }
}
