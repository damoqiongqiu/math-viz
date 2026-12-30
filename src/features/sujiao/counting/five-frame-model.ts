import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export type FiveFrameMode = "number" | "add" | "sub";
export type DotGroup = "a" | "b" | "remain" | "taken";

export interface FiveFrameOperands {
  readonly a: number;
  readonly b: number;
}

export const MIN_FIVE = 1;
export const MAX_FIVE = 5;
export const DEFAULT_FIVE = 3;

export const FIVE_FRAME_MODES: readonly {
  readonly value: FiveFrameMode;
  readonly label: string;
}[] = [
  { value: "number", label: "数字与数量" },
  { value: "add", label: "加法 · 合起来" },
  { value: "sub", label: "减法 · 拿走" }
];

export function clampFrameNumber(value: number): number {
  if (!Number.isFinite(value)) return MIN_FIVE;
  return Math.max(MIN_FIVE, Math.min(MAX_FIVE, Math.round(value)));
}

export function clampOperand(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(MAX_FIVE, Math.round(value)));
}

/** 结果永远不超过 5：加法 a＋b≤5，减法 b≤a。 */
export function normalizeOperands(
  mode: FiveFrameMode,
  rawA: number,
  rawB: number
): FiveFrameOperands {
  const a = clampOperand(rawA);
  let b = clampOperand(rawB);
  if (mode === "add" && a + b > MAX_FIVE) b = MAX_FIVE - a;
  if (mode === "sub" && b > a) b = a;
  return { a, b };
}

export function randomFrameNumber(rng: () => number = Math.random): number {
  return MIN_FIVE + Math.floor(rng() * (MAX_FIVE - MIN_FIVE + 1));
}

export function randomFrameOperands(rng: () => number = Math.random): FiveFrameOperands {
  return {
    a: 1 + Math.floor(rng() * MAX_FIVE),
    b: Math.floor(rng() * (MAX_FIVE + 1))
  };
}

export type FiveFrameTarget =
  | { readonly kind: "dot"; readonly group: DotGroup }
  | { readonly kind: "blank"; readonly group: "a" | "b" };

/** 右侧圆点区的直接操作：点圆点拿走 / 放回，点空白放入。 */
export function applyFiveFramePointer(
  mode: FiveFrameMode,
  operands: FiveFrameOperands,
  target: FiveFrameTarget
): FiveFrameOperands {
  const current = normalizeOperands(mode, operands.a, operands.b);
  if (mode === "number") return current;
  let { a, b } = current;

  if (mode === "add") {
    if (target.kind === "dot") {
      if (target.group === "a") a = Math.max(0, a - 1);
      if (target.group === "b") b = Math.max(0, b - 1);
    } else if (a + b < MAX_FIVE) {
      if (target.group === "a") a += 1;
      if (target.group === "b") b += 1;
    }
  } else if (target.kind === "dot") {
    if (target.group === "remain") b = Math.min(a, b + 1);
    if (target.group === "taken") b = Math.max(0, b - 1);
  } else if (target.group === "a" && a < MAX_FIVE) {
    a += 1;
  }

  return normalizeOperands(mode, a, b);
}

export interface FiveFrameStat {
  readonly label: string;
  readonly value: number;
}

export interface FiveFrameView {
  readonly mode: FiveFrameMode;
  readonly number: number;
  readonly a: number;
  readonly b: number;
  readonly result: number;
  readonly operator: "＋" | "－";
  readonly stageTask: string;
  readonly stageLabel: string;
  readonly stats: readonly [FiveFrameStat, FiveFrameStat, FiveFrameStat];
  readonly message: string;
}

export function createFiveFrameView(
  mode: FiveFrameMode,
  rawNumber: number,
  rawA: number,
  rawB: number
): FiveFrameView {
  const number = clampFrameNumber(rawNumber);
  const { a, b } = normalizeOperands(mode, rawA, rawB);

  if (mode === "number") {
    return {
      mode,
      number,
      a,
      b,
      result: number,
      operator: "＋",
      stageTask: "直接点格子摆出数量",
      stageLabel: `${number} 表示 ${number} 个`,
      stats: [
        { label: "当前数字", value: number },
        { label: "已经放入", value: number },
        { label: "空格", value: MAX_FIVE - number }
      ],
      message: `直接点任意格，把数量摆成 1 到 5；现在 ${number} 个圆点对应数字 ${number}。`
    };
  }

  const add = mode === "add";
  const result = add ? a + b : a - b;
  return {
    mode,
    number,
    a,
    b,
    result,
    operator: add ? "＋" : "－",
    stageTask: add
      ? "点两边空白放入圆点，点圆点拿回"
      : "直接点右框圆点，把它拿走或放回",
    stageLabel: `${a}${add ? "＋" : "－"}${b}＝${result}`,
    stats: add
      ? [
          { label: "第一部分", value: a },
          { label: "第二部分", value: b },
          { label: "合起来", value: result }
        ]
      : [
          { label: "原来有", value: a },
          { label: "拿走", value: b },
          { label: "还剩", value: result }
        ],
    message: add
      ? `点空白增加圆点，点圆点拿回；现在 ${a} 个和 ${b} 个合起来是 ${result} 个。`
      : `直接点右框蓝点把它拿走，点淡橙点可以放回；现在还剩 ${result} 个。`
  };
}

export const FIVE_FRAME_QUIZ: readonly QuizQuestion[] = [
  {
    id: "five-1",
    tag: "LEVEL 1 · 数量对应",
    question: "十格里有几个蓝圆点？",
    visual: { kind: "five", blue: 4 },
    answers: ["4"],
    placeholder: "填数字",
    inputMode: "numeric",
    hint: "点一个，说一个数。",
    explanation: "四个圆点对应数字 4。"
  },
  {
    id: "five-2",
    tag: "LEVEL 2 · 合起来",
    question: "2＋3 等于几？",
    visual: { kind: "five", blue: 2, orange: 3 },
    answers: ["5"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "把蓝色和橙色全部数一遍。",
    explanation: "2 个和 3 个合起来，一共 5 个。"
  },
  {
    id: "five-3",
    tag: "LEVEL 3 · 拿走",
    question: "5－2 等于几？",
    support: "从 5 个里划掉 2 个，只数没有划掉的。",
    answers: ["3"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "拿走 2 个后，从 3 开始往前数。",
    explanation: "5 个拿走 2 个，还剩 3 个。"
  }
];
