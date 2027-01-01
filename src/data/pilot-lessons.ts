// @ts-nocheck
/**
 * 北京版 / 沪教版（五四制）一年级课程数据（两版各一年级上、下册，共 29 页）：北京版二至六年级 94 页见
 * pilot-lessons-beijing.ts，沪教版二至五年级 59 页见 pilot-lessons-shanghai.ts；每页包含互动实验、三关挑战与单元综合练习。
 */
import type { Edition } from "./edition-meta.ts";

export type PilotEdition = Exclude<Edition, "renjiao" | "sujiao">;

export type PilotLab =
  | { kind: "count"; mode: "count"; target: number; label: string }
  | { kind: "count"; mode: "compare"; left: number; right: number; label: string }
  | { kind: "count"; mode: "place"; start: number; max: number; label: string }
  | { kind: "split"; total: number }
  | { kind: "addsub"; mode: "within10" | "carry" | "borrow" | "within100"; a: number; b: number; op: "+" | "-" }
  | { kind: "shapes"; mode: "solid" | "flat" }
  | { kind: "clock"; mode: "hour" | "half" | "both" }
  | { kind: "money"; price: number }
  | { kind: "classify"; bins: { name: string; items: string[] }[] }
  | { kind: "pattern"; rounds: { seq: string[]; options: string[]; answer: string; tip: string }[] }
  | { kind: "measure"; mode: "ruler"; left: number; right: number; unit: string }
  | { kind: "measure"; mode: "body"; rounds: { object: string; options: string[]; answer: string; tip: string }[] };

export interface PilotSection {
  readonly title: string;
  readonly body: string;
  readonly lab: PilotLab;
}

export interface PilotLesson {
  readonly key: string;
  readonly id: string;
  readonly edition: PilotEdition;
  readonly title: string;
  readonly grade: "一年级" | "二年级" | "三年级" | "四年级" | "五年级" | "六年级";
  readonly volume: "上册" | "下册";
  readonly unit: string;
  readonly action: string;
  readonly desc: string;
  readonly kicker: string;
  readonly lead: string;
  readonly stamp: string;
  readonly sections: readonly PilotSection[];
  readonly memory: string;
  readonly footerMeta: string;
  readonly challenge: { readonly g: string; readonly p?: Record<string, unknown>; readonly level?: number };
}

const B = "beijing";
const S = "shanghai";

const PILOT_LESSONS_BASE: readonly PilotLesson[] = [
  // ================= 北京版 一年级上册 =================
  {
    key: `${B}/bj-prep-count`, id: "bj-prep-count", edition: "beijing",
    title: "数一数 · 比多少", grade: "一年级", volume: "上册", unit: "我是小学生", action: "数一数",
    desc: "校园里的气球、小旗和苹果：一个一个数清楚，再用一一对应比出谁多谁少。",
    kicker: "一年级上册 · 我是小学生", lead: "一个一个地点数，数到几就是几个。\n把两种物体一个对一个配起来，谁有剩余谁就多。",
    stamp: "数一数\n比一比", memory: "数东西要一个一个点，比多少可以用一一对应。", footerMeta: "北京版 · 一年级上册 · 我是小学生",
    sections: [
      { title: "一个一个数气球", body: "点一点气球，点过的变亮，看看一共数出了几个。", lab: { kind: "count", mode: "count", target: 8, label: "气球" } },
      { title: "小旗和苹果谁多", body: "左右两边分别添上或拿走一个，再判断哪边多。", lab: { kind: "count", mode: "compare", left: 5, right: 3, label: "小旗" } }
    ],
    challenge: { g: "countCompare", p: { max: 10 }, level: 0 }
  },
  {
    key: `${B}/bj-num-1to5`, id: "bj-num-1to5", edition: "beijing",
    title: "1~5的认识与比大小", grade: "一年级", volume: "上册", unit: "5以内数的认识和加、减法", action: "认数",
    desc: "认一认 1~5，数出物体个数，再用大于、小于和等于比较两个数。",
    kicker: "一年级上册 · 5以内数的认识和加、减法", lead: "1、2、3、4、5，每个数都能表示物体的个数。\n比大小时，开口朝向大的数。",
    stamp: "1 ~ 5\n认一认", memory: "数物体的个数用 1~5 表示，比大小看哪边多。", footerMeta: "北京版 · 一年级上册 · 5以内数的认识和加、减法",
    sections: [
      { title: "数出 5 个苹果", body: "点一点苹果，把数量和数字对上号。", lab: { kind: "count", mode: "count", target: 5, label: "苹果" } },
      { title: "4 和 4 一样多", body: "添一添、减一减，看看两边什么时候同样多。", lab: { kind: "count", mode: "compare", left: 4, right: 4, label: "星星" } }
    ],
    challenge: { g: "numSense", p: { max: 5 }, level: 0 }
  },
  {
    key: `${B}/bj-addsub-5`, id: "bj-addsub-5", edition: "beijing",
    title: "5以内的加法和减法", grade: "一年级", volume: "上册", unit: "5以内数的认识和加、减法", action: "加减",
    desc: "把两堆合起来用加法，从一堆里拿走用减法，在 5 以内摆一摆、算一算。",
    kicker: "一年级上册 · 5以内数的认识和加、减法", lead: "把两部分合起来，求一共多少，用加法。\n从总数里去掉一部分，求还剩多少，用减法。",
    stamp: "合起来\n去掉", memory: "合起来用加法，去掉一部分用减法。", footerMeta: "北京版 · 一年级上册 · 5以内数的认识和加、减法",
    sections: [
      { title: "摆一摆 3＋2", body: "改变两个加数，观察圆点怎样合在一起。", lab: { kind: "addsub", mode: "within10", a: 3, b: 2, op: "+" } },
      { title: "5 可以分成几和几", body: "拖动或点击左右两边，把 5 分成两部分。", lab: { kind: "split", total: 5 } }
    ],
    challenge: { g: "addSub", p: { within: 5, aMax: 5, bMax: 5, op: "both", story: false }, level: 1 }
  },
  {
    key: `${B}/bj-shapes-solid`, id: "bj-shapes-solid", edition: "beijing",
    title: "认识立体图形", grade: "一年级", volume: "上册", unit: "认识立体图形", action: "分类",
    desc: "正方体、长方体、圆柱和球：认一认它们的名字，从一堆物品中把它们找出来。",
    kicker: "一年级上册 · 认识立体图形", lead: "正方体、长方体、圆柱和球都能立起来，占一定的空间。\n它们都有平平的或弯弯的面。",
    stamp: "立体\n图形", memory: "正方体、长方体、圆柱、球都是立体图形。", footerMeta: "北京版 · 一年级上册 · 认识立体图形",
    sections: [
      { title: "找出立体图形", body: "点一点图形，选出所有立体图形。", lab: { kind: "shapes", mode: "solid" } },
      { title: "立体图形和平面图形分一分", body: "把词语拖到或点到对应的分类框里。", lab: { kind: "classify", bins: [{ name: "立体图形", items: ["正方体", "圆柱", "球"] }, { name: "平面图形", items: ["三角形", "正方形", "圆"] }] } }
    ],
    challenge: { g: "shapes", p: { mode: "3d" }, level: 0 }
  },
  {
    key: `${B}/bj-num-6to10`, id: "bj-num-6to10", edition: "beijing",
    title: "6~10的认识与分与合", grade: "一年级", volume: "上册", unit: "10以内数的认识和加、减法", action: "分与合",
    desc: "数出 6~10 个物体，知道 10 可以分成 3 和 7 这样的两部分，为加减法打基础。",
    kicker: "一年级上册 · 10以内数的认识和加、减法", lead: "数到 10，再往前多 1 就是 10。\n一个数可以分成两部分，两部分合起来又是这个数。",
    stamp: "6~10\n分与合", memory: "一个数分成两部分，两部分合起来还是这个数。", footerMeta: "北京版 · 一年级上册 · 10以内数的认识和加、减法",
    sections: [
      { title: "数出 10 个小方块", body: "点一点小方块，数到 10 就全部亮起来。", lab: { kind: "count", mode: "count", target: 10, label: "小方块" } },
      { title: "分一分 8", body: "把 8 分成两部分，看看有几种分法。", lab: { kind: "split", total: 8 } }
    ],
    challenge: { g: "numSense", p: { max: 10 }, level: 1 }
  },
  {
    key: `${B}/bj-addsub-10`, id: "bj-addsub-10", edition: "beijing",
    title: "10以内的加减法与连加连减", grade: "一年级", volume: "上册", unit: "10以内数的认识和加、减法", action: "连算",
    desc: "在 10 以内算加法和减法，还能接着加、接着减，把两步算式一次算完。",
    kicker: "一年级上册 · 10以内数的认识和加、减法", lead: "算 10 以内的加减法，可以看着圆点数。\n连加连减按从左到右的顺序一步一步算。",
    stamp: "连加\n连减", memory: "连加连减从左往右按顺序计算。", footerMeta: "北京版 · 一年级上册 · 10以内数的认识和加、减法",
    sections: [
      { title: "摆一摆 6＋3", body: "调整两个数，观察圆点的总数变化。", lab: { kind: "addsub", mode: "within10", a: 6, b: 3, op: "+" } },
      { title: "把 10 分完", body: "看 10 可以分成哪两部分，再想想对应的加减法。", lab: { kind: "split", total: 10 } }
    ],
    challenge: { g: "addSub", p: { within: 10, aMax: 10, bMax: 10, op: "both", story: false }, level: 1 }
  },
  {
    key: `${B}/bj-carry-add`, id: "bj-carry-add", edition: "beijing",
    title: "20以内数的认识和进位加法", grade: "一年级", volume: "上册", unit: "20以内数的认识和进位加法", action: "进位加",
    desc: "认识 11~20 各数，用凑十法计算 9 加几、8 加几，体会个位满十向十位进一。",
    kicker: "一年级上册 · 20以内数的认识和进位加法", lead: "1 个十和几个一合起来就是十几。\n算 9 加几，先把 9 凑成 10，再加剩下的数。",
    stamp: "20以内\n进位加", memory: "看大数、拆小数、凑成十，再加剩下的数。", footerMeta: "北京版 · 一年级上册 · 20以内数的认识和进位加法",
    sections: [
      { title: "9＋4 凑十", body: "看 9 还差 1 就凑成 10，把 4 拆成 1 和 3。", lab: { kind: "addsub", mode: "carry", a: 9, b: 4, op: "+" } },
      { title: "8＋7 再试一次", body: "换一组数，用凑十法算一算。", lab: { kind: "addsub", mode: "carry", a: 8, b: 7, op: "+" } }
    ],
    challenge: { g: "addSub", p: { within: 20, aMin: 2, aMax: 9, bMin: 2, bMax: 9, op: "+", carry: true, story: true }, level: 1 }
  },
  {
    key: `${B}/bj-clock`, id: "bj-clock", edition: "beijing",
    title: "时间在哪里 · 认识钟表", grade: "一年级", volume: "上册", unit: "时间在哪里", action: "拨钟",
    desc: "钟面上有 12 个数字，短短的是时针，长长的是分针；拨一拨，认识整时。",
    kicker: "一年级上册 · 时间在哪里", lead: "分针指着 12，时针指着几就是几时。\n拨钟时，时针和分针一起动。",
    stamp: "认识\n钟表", memory: "分针指 12，时针指几，就是几时。", footerMeta: "北京版 · 一年级上册 · 时间在哪里",
    sections: [
      { title: "拨一拨整时", body: "用按钮把钟面拨快或拨慢，观察时针和分针的位置。", lab: { kind: "clock", mode: "hour" } }
    ],
    challenge: { g: "timeDate", p: { mode: "clock" }, level: 0 }
  },

  // ================= 北京版 一年级下册 =================
  {
    key: `${B}/bj-sub-borrow`, id: "bj-sub-borrow", edition: "beijing",
    title: "20以内的退位减法", grade: "一年级", volume: "下册", unit: "20以内的退位减法", action: "退位减",
    desc: "十几减 9、8、7……个位不够减，就从十位借 1 个十，拆开再减。",
    kicker: "一年级下册 · 20以内的退位减法", lead: "十几减 9，可以把 9 分成几和几，先减到 10。\n也可以用破十法：10 减 9 得 1，再加上个位上的数。",
    stamp: "破十法\n退位减", memory: "个位不够减，就用 10 去减，再加个位剩下的数。", footerMeta: "北京版 · 一年级下册 · 20以内的退位减法",
    sections: [
      { title: "15－9 怎么算", body: "看圆点演示破十法，再换几个数试一试。", lab: { kind: "addsub", mode: "borrow", a: 15, b: 9, op: "-" } },
      { title: "14－8 再试一次", body: "换一道退位减法，说说你先算什么。", lab: { kind: "addsub", mode: "borrow", a: 14, b: 8, op: "-" } }
    ],
    challenge: { g: "addSub", p: { within: 20, aMin: 11, aMax: 18, bMin: 2, bMax: 9, op: "-", borrow: true, story: true }, level: 1 }
  },
  {
    key: `${B}/bj-num-100`, id: "bj-num-100", edition: "beijing",
    title: "100以内数的认识", grade: "一年级", volume: "下册", unit: "100以内数的认识", action: "数到100",
    desc: "十个十是一百：通过捆小棒认识整十数，数出 100 以内的数，比较大小。",
    kicker: "一年级下册 · 100以内数的认识", lead: "1 捆小棒是 10 根，10 捆就是 100 根。\n几十几由几个十和几个一组成。",
    stamp: "100\n以内", memory: "10 个十是一百，几十几由几个十和几个一组成。", footerMeta: "北京版 · 一年级下册 · 100以内数的认识",
    sections: [
      { title: "捆一捆、数一数", body: "点击加一或减一，看看十和一是怎样合成一个数的。", lab: { kind: "count", mode: "place", start: 34, max: 100, label: "小棒" } }
    ],
    challenge: { g: "numSense", p: { max: 100 }, level: 1 }
  },
  {
    key: `${B}/bj-classify`, id: "bj-classify", edition: "beijing",
    title: "数据分类", grade: "一年级", volume: "下册", unit: "数据分类", action: "分类",
    desc: "把物品按一定标准分到两个框里，再数一数每一类有几个，学会用数据说话。",
    kicker: "一年级下册 · 数据分类", lead: "分类前先想好标准：可以按会不会飞分，也可以按种类分。\n分好后数一数，每一类各有几个。",
    stamp: "分一分\n数一数", memory: "分类要有标准，分好后再数出每类个数。", footerMeta: "北京版 · 一年级下册 · 数据分类",
    sections: [
      { title: "给动物分类", body: "点击动物旁边对应的分类框，把 6 只小动物分完。", lab: { kind: "classify", bins: [{ name: "会飞的", items: ["小鸟", "蝴蝶", "蜻蜓"] }, { name: "不会飞的", items: ["小鱼", "小猫", "乌龟"] }] } }
    ],
    challenge: { g: "dataInterpret", p: { mode: "basic" }, level: 1 }
  },
  {
    key: `${B}/bj-addsub-100a`, id: "bj-addsub-100a", edition: "beijing",
    title: "100以内的加法和减法（一）", grade: "一年级", volume: "下册", unit: "100以内的加法和减法（一）", action: "整十数",
    desc: "两位数加、减一位数或整十数：先把十位和十位相加，再把个位和个位相加。",
    kicker: "一年级下册 · 100以内的加法和减法（一）", lead: "34＋20，先算 30＋20＝50，再算 50＋4＝54。\n两位数减整十数，也用同样的方法想一想。",
    stamp: "两位数\n加减", memory: "相同数位对齐，十位加十位，个位加个位。", footerMeta: "北京版 · 一年级下册 · 100以内的加法和减法（一）",
    sections: [
      { title: "34＋20 摆一摆", body: "用成捆的小棒和单根小棒，看清十位和个位分别怎么变。", lab: { kind: "addsub", mode: "within100", a: 34, b: 20, op: "+" } },
      { title: "56－30 想一想", body: "先从十位减，再添上个位上的数。", lab: { kind: "addsub", mode: "within100", a: 56, b: 30, op: "-" } }
    ],
    challenge: { g: "addSub", p: { within: 100, aMax: 90, bMax: 90, op: "both", noCarry: true, noBorrow: true, story: true }, level: 1 }
  },
  {
    key: `${B}/bj-money`, id: "bj-money", edition: "beijing",
    title: "欢乐购物街 · 认识人民币", grade: "一年级", volume: "下册", unit: "欢乐购物街", action: "购物",
    desc: "1 元＝10 角；用 1 元、5 角和 1 角的硬币凑出商品的价钱，学会付钱和找钱。",
    kicker: "一年级下册 · 欢乐购物街", lead: "人民币的单位有元、角、分，1 元＝10 角。\n付钱时可以把几枚硬币合起来付。",
    stamp: "认识\n人民币", memory: "1 元＝10 角；付钱可以一枚一枚地凑。", footerMeta: "北京版 · 一年级下册 · 欢乐购物街",
    sections: [
      { title: "凑出 1 元 2 角", body: "点硬币把钱放进钱包，正好凑出 12 角。", lab: { kind: "money", price: 12 } }
    ],
    challenge: { g: "moneyMath", p: {}, level: 1 }
  },
  {
    key: `${B}/bj-addsub-100b`, id: "bj-addsub-100b", edition: "beijing",
    title: "两位数加、减两位数", grade: "一年级", volume: "下册", unit: "100以内的加法和减法（二）", action: "竖式",
    desc: "个位满十要向十位进一，个位不够减要从十位退一；用竖式把两位数加减算清楚。",
    kicker: "一年级下册 · 100以内的加法和减法（二）", lead: "计算两位数加两位数，相同数位对齐，从个位算起。\n个位相加满十，向十位进 1；个位不够减，从十位退 1 当 10。",
    stamp: "进位\n退位", memory: "从个位算起，满十进一，不够减向十位退一。", footerMeta: "北京版 · 一年级下册 · 100以内的加法和减法（二）",
    sections: [
      { title: "35＋27 进位加法", body: "看小棒图，个位 5＋7 满十，把 10 个一捆成 1 个十。", lab: { kind: "addsub", mode: "within100", a: 35, b: 27, op: "+" } },
      { title: "52－28 退位减法", body: "个位 2 减 8 不够，从十位退 1 个十。", lab: { kind: "addsub", mode: "within100", a: 52, b: 28, op: "-" } }
    ],
    challenge: { g: "addSub", p: { within: 100, aMax: 90, bMax: 90, op: "both", carry: true, borrow: true, story: true }, level: 1 }
  },
  {
    key: `${B}/bj-shapes-flat`, id: "bj-shapes-flat", edition: "beijing",
    title: "认识平面图形", grade: "一年级", volume: "下册", unit: "认识平面图形", action: "认图形",
    desc: "长方形、正方形、三角形和圆：认一认平面图形的边和角，在图形堆里找出来。",
    kicker: "一年级下册 · 认识平面图形", lead: "长方形和正方形都有 4 条边，三角形有 3 条边，圆没有角。\n平平地贴在纸上的图形就是平面图形。",
    stamp: "平面\n图形", memory: "长方形、正方形、三角形、圆都是平面图形。", footerMeta: "北京版 · 一年级下册 · 认识平面图形",
    sections: [
      { title: "找出平面图形", body: "点出图形堆里的平面图形，看看它们有什么共同点。", lab: { kind: "shapes", mode: "flat" } }
    ],
    challenge: { g: "shapes", p: { mode: "2d" }, level: 1 }
  },
  {
    key: `${B}/bj-pattern`, id: "bj-pattern", edition: "beijing",
    title: "七巧板与探索规律", grade: "一年级", volume: "下册", unit: "数学百花园", action: "找规律",
    desc: "用七巧板拼图形，再观察颜色、形状或数字的排列，找出重复的规律，补出下一个。",
    kicker: "一年级下册 · 数学百花园", lead: "七巧板里有三角形、正方形和平行四边形。\n找规律时要看清“重复的一组”是什么。",
    stamp: "七巧板\n找规律", memory: "找规律先找重复的一组，再往后推下一个。", footerMeta: "北京版 · 一年级下册 · 数学百花园",
    sections: [
      { title: "接着往下填", body: "选出问号处应该填的图形或数字。", lab: { kind: "pattern", rounds: [
        { seq: ["△", "○", "△", "○", "?"], options: ["△", "○", "□"], answer: "△", tip: "每两个图形一组：一个三角形、一个圆。" },
        { seq: ["2", "4", "6", "8", "?"], options: ["9", "10", "11"], answer: "10", tip: "每次多 2：2、4、6、8、10。" }
      ] } }
    ],
    challenge: { g: "patterns", p: { mode: "cycle" }, level: 1 }
  },

  // ================= 沪教版（五四制）一年级上册 =================
  {
    key: `${S}/sh-prep`, id: "sh-prep", edition: "shanghai",
    title: "我是小学生 · 数学游戏", grade: "一年级", volume: "上册", unit: "我是小学生", action: "玩一玩",
    desc: "说一说、玩一玩、认一认：在校园里数一数、比一比，感受数学就在身边。",
    kicker: "一年级上册 · 我是小学生", lead: "数学从数数开始：数一数有几个人、几样东西。\n把两排物品一个对一个配起来，就能看出谁多谁少。",
    stamp: "说一说\n玩一玩", memory: "数一数、比一比，生活里处处有数学。", footerMeta: "沪教版 · 一年级上册 · 我是小学生",
    sections: [
      { title: "数一数滑梯上的小朋友", body: "点一点小朋友，数出一共有几个。", lab: { kind: "count", mode: "count", target: 6, label: "小朋友" } },
      { title: "红花和黄花谁多", body: "左边添一朵、右边拿一朵，看看什么时候同样多。", lab: { kind: "count", mode: "compare", left: 4, right: 6, label: "小花" } }
    ],
    challenge: { g: "countCompare", p: { max: 10 }, level: 0 }
  },
  {
    key: `${S}/sh-shapes`, id: "sh-shapes", edition: "shanghai",
    title: "认识立体图形和平面图形", grade: "一年级", volume: "上册", unit: "认识图形", action: "认图形",
    desc: "先认正方体、长方体、圆柱和球，再从这些立体图形上找到长方形、正方形、三角形和圆。",
    kicker: "一年级上册 · 认识图形", lead: "立体图形能立在桌面上，平面图形平平地贴在纸面上。\n从正方体的一个面上可以找到正方形，从圆柱的底面可以找到圆。",
    stamp: "立体\n与平面", memory: "立体图形能立起来，平面图形平平的。", footerMeta: "沪教版 · 一年级上册 · 认识图形",
    sections: [
      { title: "找出立体图形", body: "在图形堆里点出所有立体图形。", lab: { kind: "shapes", mode: "solid" } },
      { title: "找出平面图形", body: "在图形堆里点出所有平面图形。", lab: { kind: "shapes", mode: "flat" } }
    ],
    challenge: { g: "shapes", p: { mode: "3d" }, level: 0 }
  },
  {
    key: `${S}/sh-num-10`, id: "sh-num-10", edition: "shanghai",
    title: "10以内的数与比一比", grade: "一年级", volume: "上册", unit: "10以内的数", action: "认数",
    desc: "认识 0~10 各数，知道分与合，会用大于、小于、等于比较 10 以内数的大小与第几。",
    kicker: "一年级上册 · 10以内的数", lead: "0 表示一个也没有，1~10 都能表示物体的个数。\n一个数可以分成两部分；两个数比较大小，用 >、< 或 = 连接。",
    stamp: "0~10\n认识", memory: "0 表示没有；比较大小看谁多谁少。", footerMeta: "沪教版 · 一年级上册 · 10以内的数",
    sections: [
      { title: "数出 10 个圆片", body: "点一点圆片，数到 10 全部变亮。", lab: { kind: "count", mode: "count", target: 10, label: "圆片" } },
      { title: "把 9 分成两部分", body: "调一调左边圆片的个数，右边的数会自动跟着变。", lab: { kind: "split", total: 9 } }
    ],
    challenge: { g: "numSense", p: { max: 10 }, level: 1 }
  },
  {
    key: `${S}/sh-addsub-10`, id: "sh-addsub-10", edition: "shanghai",
    title: "10以内数的加减法", grade: "一年级", volume: "上册", unit: "10以内数的加减法", action: "加减",
    desc: "用分与合来算 10 以内加减法，还会连加、连减和加减混合，一起玩“10 的游戏”。",
    kicker: "一年级上册 · 10以内数的加减法", lead: "算 4＋3，可以想 4 和 3 合起来是 7。\n算 9－4，可以想 9 可以分成 4 和 5，所以得 5。",
    stamp: "加减法\n分与合", memory: "用分与合算 10 以内加减法又快又准。", footerMeta: "沪教版 · 一年级上册 · 10以内数的加减法",
    sections: [
      { title: "摆一摆 4＋3", body: "改变加数和运算，观察两部分怎样合起来或去掉。", lab: { kind: "addsub", mode: "within10", a: 4, b: 3, op: "+" } },
      { title: "10 的游戏", body: "把 10 分成两部分，看看有几种分法。", lab: { kind: "split", total: 10 } }
    ],
    challenge: { g: "addSub", p: { within: 10, aMax: 10, bMax: 10, op: "both", story: false }, level: 1 }
  },
  {
    key: `${S}/sh-num-20`, id: "sh-num-20", edition: "shanghai",
    title: "11~20的认识", grade: "一年级", volume: "上册", unit: "20以内的数", action: "认识20",
    desc: "十几就是十和几：1 捆小棒加几根单根，认识 11~20 各数，并按顺序排列。",
    kicker: "一年级上册 · 20以内的数", lead: "1 个十和 3 个一合起来是 13。\n11 后面接着 12、13、14……一直到 20，20 是 2 个十。",
    stamp: "十一\n到二十", memory: "十几就是十和几；20 是 2 个十。", footerMeta: "沪教版 · 一年级上册 · 20以内的数",
    sections: [
      { title: "拨一拨 11~20", body: "加一加、减一减，看十位和个位怎样变化。", lab: { kind: "count", mode: "place", start: 15, max: 20, label: "小棒" } }
    ],
    challenge: { g: "numSense", p: { max: 20, digits: 2 }, level: 1 }
  },
  {
    key: `${S}/sh-add-carry`, id: "sh-add-carry", edition: "shanghai",
    title: "20以内的进位加法", grade: "一年级", volume: "上册", unit: "20以内数的加减法（一）", action: "凑十",
    desc: "9 加几、8 加几，用“凑十法”把 9 凑成 10，再加剩下的数；还会用交换加数的方法计算。",
    kicker: "一年级上册 · 20以内数的加减法（一）", lead: "算 9＋5，把 5 分成 1 和 4，9＋1＝10，10＋4＝14。\n两个加数交换位置，和不变。",
    stamp: "凑十法\n进位加", memory: "看大数，拆小数，凑成十，再加剩下的数。", footerMeta: "沪教版 · 一年级上册 · 20以内数的加减法（一）",
    sections: [
      { title: "9＋5 凑十", body: "看 9 还差几凑成 10，再把另一个加数拆开。", lab: { kind: "addsub", mode: "carry", a: 9, b: 5, op: "+" } },
      { title: "8＋6 再试一次", body: "换一组数，用凑十法算一算。", lab: { kind: "addsub", mode: "carry", a: 8, b: 6, op: "+" } }
    ],
    challenge: { g: "addSub", p: { within: 20, aMin: 2, aMax: 9, bMin: 2, bMax: 9, op: "+", carry: true, story: true }, level: 1 }
  },

  // ================= 沪教版（五四制）一年级下册 =================
  {
    key: `${S}/sh-sub-borrow`, id: "sh-sub-borrow", edition: "shanghai",
    title: "20以内数的加减法（二）", grade: "一年级", volume: "下册", unit: "20以内数的加减法（二）", action: "退位减",
    desc: "十几减 9、8、7……用破十法或想加算减，还会看一幅图写出两道加法和两道减法算式。",
    kicker: "一年级下册 · 20以内数的加减法（二）", lead: "算 14－8，可以把 14 分成 10 和 4，10－8＝2，2＋4＝6。\n也可以想 8＋几＝14，因为 8＋6＝14，所以 14－8＝6。",
    stamp: "破十法\n想加算减", memory: "拆出 10 去减，再加剩下的个位数。", footerMeta: "沪教版 · 一年级下册 · 20以内数的加减法（二）",
    sections: [
      { title: "14－8 破十", body: "观察圆点，先拿出 10 个去减 8。", lab: { kind: "addsub", mode: "borrow", a: 14, b: 8, op: "-" } },
      { title: "16－9 再试一次", body: "想加算减：9 加几等于 16？", lab: { kind: "addsub", mode: "borrow", a: 16, b: 9, op: "-" } }
    ],
    challenge: { g: "addSub", p: { within: 20, aMin: 11, aMax: 18, bMin: 2, bMax: 9, op: "-", borrow: true, story: true }, level: 1 }
  },
  {
    key: `${S}/sh-num-100`, id: "sh-num-100", edition: "shanghai",
    title: "100以内的数", grade: "一年级", volume: "下册", unit: "100以内的数", action: "数的组成",
    desc: "数数、读写、数的组成与大小比较：10 个十是一百，相邻的数和相邻的整十数可以帮我们数得快。",
    kicker: "一年级下册 · 100以内的数", lead: "几个十和几个一合起来就是几十几。\n比较两位数，先比十位，十位相同再比个位。",
    stamp: "百以内\n数的认识", memory: "10 个十是一百；先比十位，再比个位。", footerMeta: "沪教版 · 一年级下册 · 100以内的数",
    sections: [
      { title: "36 是怎样组成的", body: "看小棒图，说出几个十和几个一。", lab: { kind: "count", mode: "place", start: 36, max: 100, label: "小棒" } }
    ],
    challenge: { g: "numSense", p: { max: 100 }, level: 1 }
  },
  {
    key: `${S}/sh-time`, id: "sh-time", edition: "shanghai",
    title: "整时与半时", grade: "一年级", volume: "下册", unit: "时间的初步认识", action: "拨钟",
    desc: "分针指着 12、时针指着几就是几时；分针指着 6、时针走过几就是几时半。",
    kicker: "一年级下册 · 时间的初步认识", lead: "整时：分针指向 12，时针指向几。\n半时：分针指向 6，时针在两个数中间，走过几就是几时半。",
    stamp: "整时\n与半时", memory: "分针指 12 是整时，分针指 6 是半时。", footerMeta: "沪教版 · 一年级下册 · 时间的初步认识",
    sections: [
      { title: "拨一拨整时和半时", body: "用按钮拨动钟面，看看时针和分针的位置有什么不同。", lab: { kind: "clock", mode: "both" } }
    ],
    challenge: { g: "timeDate", p: { mode: "clock" }, level: 1 }
  },
  {
    key: `${S}/sh-addsub-100`, id: "sh-addsub-100", edition: "shanghai",
    title: "100以内数的加减法（一）", grade: "一年级", volume: "下册", unit: "100以内数的加减法（一）", action: "进位加法",
    desc: "100 以内的不进位加法、进位加法和连加：个位相加满十向十位进一，连加按顺序算。",
    kicker: "一年级下册 · 100以内数的加减法（一）", lead: "35＋24，个位 5＋4＝9，十位 30＋20＝50，合起来 59。\n个位相加满十，要向十位进一。",
    stamp: "不进位\n进位", memory: "从个位加起，满十向十位进一。", footerMeta: "沪教版 · 一年级下册 · 100以内数的加减法（一）",
    sections: [
      { title: "35＋24 不进位加", body: "看十位和个位分别相加，再说一说结果。", lab: { kind: "addsub", mode: "within100", a: 35, b: 24, op: "+" } },
      { title: "68－25 不退位减", body: "先算十位，再算个位，试一试。", lab: { kind: "addsub", mode: "within100", a: 68, b: 25, op: "-" } }
    ],
    challenge: { g: "addSub", p: { within: 100, aMax: 90, bMax: 90, op: "both", noCarry: true, noBorrow: true, story: true }, level: 1 }
  },
  {
    key: `${S}/sh-measure`, id: "sh-measure", edition: "shanghai",
    title: "长度比较与测量", grade: "一年级", volume: "下册", unit: "长度的比较与测量", action: "量一量",
    desc: "用同样长的小棒一根一根地量，比出两条彩带哪条长、长多少；认识线段并学会测量。",
    kicker: "一年级下册 · 长度的比较与测量", lead: "比较长短时，要从同一端开始，把物体放平。\n测量长度可以用同样长的小棒，量出有几根就是几个单位长度。",
    stamp: "量一量\n比一比", memory: "量长度要首尾相接，量出几个单位就是多长。", footerMeta: "沪教版 · 一年级下册 · 长度的比较与测量",
    sections: [
      { title: "量彩带", body: "数一数两条彩带各有几根小棒长，比一比哪条长。", lab: { kind: "measure", mode: "ruler", left: 4, right: 6, unit: "小棒" } }
    ],
    challenge: { g: "unitConvert", p: { family: "length", simple: true, body: false }, level: 0 }
  },
  {
    key: `${S}/sh-body-ruler`, id: "sh-body-ruler", edition: "shanghai",
    title: "身体上的尺子", grade: "一年级", volume: "下册", unit: "身体上的尺子", action: "用身体量",
    desc: "一拃、一步、一脚……身体上的“尺子”可以帮我们估计和测量长度，布置教室时也能用到。",
    kicker: "一年级下册 · 身体上的尺子", lead: "张开手掌，大拇指和中指间的距离叫“一拃”。\n量课桌用一拃更方便，量教室用一步更方便。",
    stamp: "一拃\n一步", memory: "量不同的物体，要选合适的身体尺。", footerMeta: "沪教版 · 一年级下册 · 身体上的尺子",
    sections: [
      { title: "选合适的身体尺", body: "给每种物体选择更合适的测量工具。", lab: { kind: "measure", mode: "body", rounds: [
        { object: "课桌的长", options: ["用拃量", "用步量"], answer: "用拃量", tip: "课桌只有几拃长，用一拃一拃地量正合适。" },
        { object: "教室的长", options: ["用拃量", "用步量"], answer: "用步量", tip: "教室比较长，用步子量更快。" },
        { object: "数学书的宽", options: ["用拃量", "用步量"], answer: "用拃量", tip: "数学书不大，用拃量最方便。" }
      ] } }
    ],
    challenge: { g: "unitConvert", p: { family: "length", simple: true, body: false }, level: 1 }
  },
  {
    key: `${S}/sh-pattern`, id: "sh-pattern", edition: "shanghai",
    title: "找规律与数墙的秘密", grade: "一年级", volume: "下册", unit: "数学广场", action: "找规律",
    desc: "观察图形和数字的排列规律，补出下一个；再看看数墙，下面两个数的和等于上面的数。",
    kicker: "一年级下册 · 数学广场", lead: "找规律先找“重复的一组”，再看后面的图形或数字怎么变。\n数墙里，下面两个数相加，结果写在它们上面的格子里。",
    stamp: "找规律\n数墙", memory: "数墙下方两数之和等于上方一数。", footerMeta: "沪教版 · 一年级下册 · 数学广场",
    sections: [
      { title: "接着往下填", body: "选出问号处应该填的图形或数字。", lab: { kind: "pattern", rounds: [
        { seq: ["●", "▲", "●", "▲", "●", "?"], options: ["●", "▲", "■"], answer: "▲", tip: "圆形和三角形交替出现。" },
        { seq: ["1", "3", "5", "7", "?"], options: ["8", "9", "10"], answer: "9", tip: "每次加 2：1、3、5、7、9。" }
      ] } }
    ],
    challenge: { g: "patterns", p: { mode: "number" }, level: 1 }
  }
];

import { BEIJING_LESSONS } from "./pilot-lessons-beijing.ts";
import { SHANGHAI_LESSONS } from "./pilot-lessons-shanghai.ts";
import { BEISHIDA_LESSONS } from "./pilot-lessons-beishida.ts";
import { QINGDAO_LESSONS } from "./pilot-lessons-qingdao.ts";
import { QINGDAO54_LESSONS } from "./pilot-lessons-qingdao54.ts";
import { XINAN_LESSONS } from "./pilot-lessons-xinan.ts";
import { JIJIAO_LESSONS } from "./pilot-lessons-jijiao.ts";

/** 北京版 110 + 沪教版 72 + 北师大版 110 + 青岛版 111 + 青岛版（五四制）94 + 西南大学版 90 + 冀教版 81（共 668 页试点课程） */
export const PILOT_LESSONS: readonly PilotLesson[] = [...PILOT_LESSONS_BASE, ...BEIJING_LESSONS, ...SHANGHAI_LESSONS, ...BEISHIDA_LESSONS, ...QINGDAO_LESSONS, ...QINGDAO54_LESSONS, ...XINAN_LESSONS, ...JIJIAO_LESSONS];

const byKey = new Map(PILOT_LESSONS.map(lesson => [lesson.key, lesson]));

export function getPilotLesson(key: string): PilotLesson | undefined {
  return byKey.get(key);
}

export function listPilotLessons(edition?: PilotEdition): PilotLesson[] {
  return edition ? PILOT_LESSONS.filter(lesson => lesson.edition === edition) : [...PILOT_LESSONS];
}
