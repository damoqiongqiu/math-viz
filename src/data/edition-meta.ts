/**
 * 全站教材版本元数据的唯一来源：版本 id / 名称 / 首页路由 / 推荐首课 / 年级范围 / 出版社说明 / 年级数 / 目录页导语。
 * catalog.ts（目录与首页路由）、AppHeader（版本下拉）、learning-progress（学习进度标签）、
 * mindmap.ts（知识点导图册数与年级数）、exam-scopes.ts（试卷版本与试卷 id 正则）均从此派生；
 * 新增教材版本只需改本文件 + 对应 catalog-*.json / pilot-lessons-*.ts 数据与页面壳。
 */

export const EDITION_IDS = ["renjiao", "sujiao", "beijing", "shanghai", "beishida", "qingdao", "qingdao54", "xinan", "jijiao"] as const;

export type Edition = (typeof EDITION_IDS)[number];

export interface EditionMeta {
  readonly id: Edition;
  readonly label: string;
  /** 首页路由 hash，例如 #/ 或 #/sujiao。 */
  readonly hash: string;
  /** 首页「学习入口」推荐的课程 id。 */
  readonly featuredId: string;
  /** 页面上展示的年级范围。 */
  readonly stageLabel: string;
  /** 版本下拉里的出版社与册数说明。 */
  readonly notes: string;
  /** 独立课程目录页的导语。 */
  readonly lead: string;
  /** 该版本覆盖的年级数（5 = 五四制 1–5 年级；6 = 1–6 年级）。 */
  readonly grades: number;
}

export const EDITIONS: readonly EditionMeta[] = [
  {
    id: "renjiao", label: "人教版", hash: "#/", featuredId: "frac-intro", stageLabel: "1–6 年级", grades: 6,
    notes: "人民教育出版社 · 12 册",
    lead: "按教材册次与单元整理：从年级、册次到单元，选一课就可以直接进入互动课堂。"
  },
  {
    id: "sujiao", label: "苏教版", hash: "#/sujiao", featuredId: "sj-frac-intro", stageLabel: "1–6 年级", grades: 6,
    notes: "江苏凤凰教育出版社 · 12 册",
    lead: "按 2024 年审定教材整理：从年级、册次到单元，选一课就可以直接进入互动课堂。"
  },
  {
    id: "beijing", label: "北京版", hash: "#/beijing", featuredId: "bj-prep-count", stageLabel: "1–6 年级", grades: 6,
    notes: "北京出版社 · 1–6 年级（12 册）",
    lead: "按北京版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
  },
  {
    id: "shanghai", label: "沪教版", hash: "#/shanghai", featuredId: "sh-prep", stageLabel: "1–5 年级（五四制）", grades: 5,
    notes: "上海教育出版社 · 五四制 · 1–5 年级（10 册）",
    lead: "按沪教版（五四制）2024 新教材整理（一至五年级 10 册）：从年级、册次到单元，选一课直接进入互动课堂。"
  },
  {
    id: "beishida", label: "北师大版", hash: "#/beishida", featuredId: "bsd1-prep-count", stageLabel: "1–6 年级", grades: 6,
    notes: "北京师范大学出版社 · 1–6 年级（12 册）",
    lead: "按北师大版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
  },
  {
    id: "qingdao", label: "青岛版", hash: "#/qingdao", featuredId: "qd1-kindergarten", stageLabel: "1–6 年级", grades: 6,
    notes: "青岛出版社 · 六三制 · 1–6 年级（12 册）",
    lead: "按青岛版（六三制）2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
  },
  {
    id: "qingdao54", label: "青岛版（五四制）", hash: "#/qingdao54", featuredId: "qd54-1-kindergarten", stageLabel: "1–5 年级（五四学制）", grades: 5,
    notes: "青岛出版社 · 五四学制 · 1–5 年级（10 册）",
    lead: "按青岛版（五四学制）2024 新教材整理（1–5 年级 10 册）：从年级、册次到单元，选一课直接进入互动课堂。"
  },
  {
    id: "xinan", label: "西南大学版", hash: "#/xinan", featuredId: "xn1-kindergarten", stageLabel: "1–6 年级", grades: 6,
    notes: "西南大学出版社 · 1–6 年级（12 册）",
    lead: "按西南大学版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
  },
  {
    id: "jijiao", label: "冀教版", hash: "#/jijiao", featuredId: "jj1-kindergarten", stageLabel: "1–6 年级", grades: 6,
    notes: "河北教育出版社 · 1–6 年级（12 册）",
    lead: "按冀教版 2024 新教材整理（1–6 年级 12 册）：从年级、册次到单元，选一课直接进入互动课堂。"
  }
];

export function getEditionMeta(edition: Edition): EditionMeta {
  return EDITIONS.find(item => item.id === edition) ?? EDITIONS[0]!;
}

/** 所有教材版本 id 的正则片段（供试卷 id、学习进度路径等正则复用）。 */
export const EDITION_IDS_PATTERN = EDITION_IDS.join("|");
