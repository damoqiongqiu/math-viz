import rawCatalog from "./catalog.json";
import rawSujiaoCatalog from "./catalog-sujiao.json";
import rawBeijingCatalog from "./catalog-beijing.json";
import rawShanghaiCatalog from "./catalog-shanghai.json";
import rawBeishidaCatalog from "./catalog-beishida.json";
import rawQingdaoCatalog from "./catalog-qingdao.json";
import rawQingdao54Catalog from "./catalog-qingdao54.json";
import rawXinanCatalog from "./catalog-xinan.json";
import rawJijiaoCatalog from "./catalog-jijiao.json";

export interface CatalogItem {
  readonly id: string;
  readonly title: string;
  readonly grade: Grade;
  readonly volume: "上册" | "下册";
  readonly unit: string;
  readonly action: string;
  readonly href: string;
  readonly desc: string;
  readonly done: string;
}

export type Grade = "一年级" | "二年级" | "三年级" | "四年级" | "五年级" | "六年级";
export type Edition = "renjiao" | "sujiao" | "beijing" | "shanghai" | "beishida" | "qingdao" | "qingdao54" | "xinan" | "jijiao";

export interface GradeTheme {
  number: string;
  /** 浅色主题下的主色（同时用作深色主题下的实心色块底色）。 */
  color: string;
  /** 浅色主题下标签/图标的浅色底。 */
  soft: string;
  /** 深色主题下用于文字/图标的同色相浅色，保证在暗底上的对比度。 */
  darkInk: string;
  /** 深色主题下标签/图标的深色底。 */
  darkSoft: string;
}

export interface EditionMeta {
  readonly id: Edition;
  readonly label: string;
  /** 首页路由 hash，例如 #/ 或 #/sujiao。 */
  readonly hash: string;
  /** 首页「学习入口」推荐的课程 id。 */
  readonly featuredId: string;
  /** 页面上展示的年级范围（未补全的试点版本只上线一年级时写作「一年级（试点）」）。 */
  readonly stageLabel: string;
}

export const GRADES: Grade[] = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];

export const GRADE_THEMES: Record<Grade, GradeTheme> = {
  一年级: { number: "01", color: "#16866b", soft: "#dff4ec", darkInk: "#55ddb8", darkSoft: "#123a31" },
  二年级: { number: "02", color: "#246bb0", soft: "#e0effc", darkInk: "#79bcff", darkSoft: "#152d47" },
  三年级: { number: "03", color: "#bf7a09", soft: "#fff0c9", darkInk: "#f5c257", darkSoft: "#3b2d12" },
  四年级: { number: "04", color: "#bd3c74", soft: "#fbe1ec", darkInk: "#ff93c3", darkSoft: "#3d1d2d" },
  五年级: { number: "05", color: "#6b4bb0", soft: "#ece3f9", darkInk: "#bda6ff", darkSoft: "#2b2249" },
  六年级: { number: "06", color: "#c54a2b", soft: "#fbe2d9", darkInk: "#ff9f80", darkSoft: "#3d2119" }
};

export const EDITIONS: readonly EditionMeta[] = [
  { id: "renjiao", label: "人教版", hash: "#/", featuredId: "frac-intro", stageLabel: "1–6 年级" },
  { id: "sujiao", label: "苏教版", hash: "#/sujiao", featuredId: "sj-frac-intro", stageLabel: "1–6 年级" },
  { id: "beijing", label: "北京版", hash: "#/beijing", featuredId: "bj-prep-count", stageLabel: "1–6 年级" },
  { id: "shanghai", label: "沪教版", hash: "#/shanghai", featuredId: "sh-prep", stageLabel: "1–5 年级（五四制）" },
  { id: "beishida", label: "北师大版", hash: "#/beishida", featuredId: "bsd1-prep-count", stageLabel: "1–6 年级" },
  { id: "qingdao", label: "青岛版", hash: "#/qingdao", featuredId: "qd1-kindergarten", stageLabel: "1–6 年级" },
  { id: "qingdao54", label: "青岛版（五四制）", hash: "#/qingdao54", featuredId: "qd54-1-kindergarten", stageLabel: "1–5 年级（五四学制）" },
  { id: "xinan", label: "西南大学版", hash: "#/xinan", featuredId: "xn1-kindergarten", stageLabel: "1–6 年级" },
  { id: "jijiao", label: "冀教版", hash: "#/jijiao", featuredId: "jj1-kindergarten", stageLabel: "1–6 年级" }
];

/** 人教版 94 个知识点（默认教材版本，目录 renjiao/）。 */
export const catalog = rawCatalog as CatalogItem[];

/** 苏教版（2024 年审定，依据 2022 版课标修订）1–6 年级 12 册知识点。 */
export const sujiaoCatalog = rawSujiaoCatalog as CatalogItem[];

/** 北京版（2024 新教材）1–6 年级 12 册知识点。 */
export const beijingCatalog = rawBeijingCatalog as CatalogItem[];

/** 沪教版（五四制，2024 新教材）1–5 年级 10 册知识点（上海小学为 1–5 年级，不设六年级）。 */
export const shanghaiCatalog = rawShanghaiCatalog as CatalogItem[];

/** 北师大版（2024 新教材）1–6 年级 12 册 110 个知识点。 */
export const beishidaCatalog = rawBeishidaCatalog as CatalogItem[];

/** 青岛版（六三制，2024 新教材）1–6 年级 12 册 111 个知识点。 */
export const qingdaoCatalog = rawQingdaoCatalog as CatalogItem[];

/** 青岛版（五四学制，2024 新教材）1–5 年级 10 册 94 个知识点。 */
export const qingdao54Catalog = rawQingdao54Catalog as CatalogItem[];

/** 西南大学版（2024 新教材）1–6 年级 12 册 90 个知识点。 */
export const xinanCatalog = rawXinanCatalog as CatalogItem[];

/** 冀教版（2024 新教材）1–6 年级 12 册 82 个知识点。 */
export const jijiaoCatalog = rawJijiaoCatalog as CatalogItem[];

export function editionFromRoute(route: string): Edition {
  if (route === "/sujiao") return "sujiao";
  if (route === "/beijing") return "beijing";
  if (route === "/shanghai") return "shanghai";
  if (route === "/beishida") return "beishida";
  if (route === "/qingdao") return "qingdao";
  if (route === "/qingdao54") return "qingdao54";
  if (route === "/xinan") return "xinan";
  if (route === "/jijiao") return "jijiao";
  return "renjiao";
}

export function getEditionMeta(edition: Edition): EditionMeta {
  return EDITIONS.find(item => item.id === edition) ?? EDITIONS[0]!;
}

export function getCatalog(edition: Edition): readonly CatalogItem[] {
  if (edition === "sujiao") return sujiaoCatalog;
  if (edition === "beijing") return beijingCatalog;
  if (edition === "shanghai") return shanghaiCatalog;
  if (edition === "beishida") return beishidaCatalog;
  if (edition === "qingdao") return qingdaoCatalog;
  if (edition === "qingdao54") return qingdao54Catalog;
  if (edition === "xinan") return xinanCatalog;
  if (edition === "jijiao") return jijiaoCatalog;
  return catalog;
}

/** 课程页/目录页/试卷页顶部「返回首页」的相对地址（首页使用 hash 路由区分教材版本）。 */
export function editionHomeHref(edition: Edition): string {
  const meta = getEditionMeta(edition);
  return meta.hash === "#/" ? "../index.html" : `../index.html${meta.hash}`;
}

export const gradeCounts = GRADES.map(grade => ({
  grade,
  count: catalog.filter(item => item.grade === grade).length
}));

export function groupByGrade(items: readonly CatalogItem[]): Map<Grade, CatalogItem[]> {
  const groups = new Map<Grade, CatalogItem[]>();
  for (const item of items) {
    const list = groups.get(item.grade) ?? [];
    list.push(item);
    groups.set(item.grade, list);
  }
  return groups;
}

export function groupByUnit(
  items: readonly CatalogItem[]
): Array<{ key: string; volume: string; unit: string; items: CatalogItem[] }> {
  const groups = new Map<string, { key: string; volume: string; unit: string; items: CatalogItem[] }>();
  for (const item of items) {
    const key = `${item.volume}::${item.unit}`;
    const group = groups.get(key) ?? { key, volume: item.volume, unit: item.unit, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
}
