import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export type HundredLabMode = "sticks" | "table";

export const MIN_HUNDRED = 1;
export const MAX_HUNDRED = 100;
export const DEFAULT_HUNDRED = 46;

export const HUNDRED_MODES: readonly { readonly value: HundredLabMode; readonly label: string }[] = [
  { value: "sticks", label: "十捆与散棒" },
  { value: "table", label: "百数表" }
];

export const HUNDRED_STEPS: readonly { readonly value: string; readonly label: string }[] = [
  { value: "-10", label: "−10" },
  { value: "-1", label: "−1" },
  { value: "1", label: "＋1" },
  { value: "10", label: "＋10" }
];

export function clampHundredNumber(value: number): number {
  if (!Number.isFinite(value)) return MIN_HUNDRED;
  return Math.max(MIN_HUNDRED, Math.min(MAX_HUNDRED, Math.round(value)));
}

/** 百数表位置：第几行第几列（从 1 开始）。 */
export function hundredPosition(value: number): { readonly row: number; readonly col: number } {
  return { row: Math.ceil(value / 10), col: ((value - 1) % 10) + 1 };
}

export function hundredCellClassName(value: number, current: number): string {
  const cell = hundredPosition(value);
  const target = hundredPosition(current);
  const classes: string[] = [];
  if (value === current) classes.push("active");
  else if (cell.row === target.row) classes.push("same-row");
  else if (cell.col === target.col) classes.push("same-col");
  return ["hundred-cell", ...classes].join(" ");
}

export function stepHundredNumber(current: number, delta: number): number {
  return clampHundredNumber(current + delta);
}

export function randomHundredNumber(rng: () => number = Math.random): number {
  return MIN_HUNDRED + Math.floor(rng() * (MAX_HUNDRED - MIN_HUNDRED + 1));
}

export interface HundredLabStat {
  readonly label: string;
  readonly value: string | number;
}

export interface HundredLabView {
  readonly mode: HundredLabMode;
  readonly number: number;
  readonly tens: number;
  readonly ones: number;
  readonly row: number;
  readonly col: number;
  readonly stageTask: string;
  readonly stageLabel: string;
  readonly decomposeText: string;
  readonly stats: readonly [HundredLabStat, HundredLabStat, HundredLabStat];
  readonly message: string;
  readonly canRemoveBundle: boolean;
  readonly canAddBundle: boolean;
  readonly canRemoveOne: boolean;
  readonly canAddOne: boolean;
  readonly left: string | number;
  readonly right: string | number;
  readonly up: string | number;
  readonly down: string | number;
}

export function createHundredLabView(mode: HundredLabMode, raw: number): HundredLabView {
  const number = clampHundredNumber(raw);
  const tens = Math.floor(number / 10);
  const ones = number % 10;
  const { row, col } = hundredPosition(number);
  const left = number > 1 && col > 1 ? number - 1 : "—";
  const right = number < MAX_HUNDRED && col < 10 ? number + 1 : "—";
  const up = number > 10 ? number - 10 : "—";
  const down = number <= 90 ? number + 10 : "—";

  if (mode === "sticks") {
    return {
      mode,
      number,
      tens,
      ones,
      row,
      col,
      stageTask: "点虚线位置放小棒；点已有小棒把它拿走",
      stageLabel: `${number}＝${tens}个十＋${ones}个一`,
      decomposeText: `${tens} 个十 ＋ ${ones} 个一`,
      stats: [
        { label: "几个十", value: tens },
        { label: "几个一", value: ones },
        { label: "合起来", value: number }
      ],
      message:
        number === MAX_HUNDRED
          ? "100 由 10 个十组成，也可以说是 1 个百。"
          : `${number} 由 ${tens} 个十和 ${ones} 个一组成。`,
      canRemoveBundle: number > 10,
      canAddBundle: number <= 90,
      canRemoveOne: number > MIN_HUNDRED,
      canAddOne: number < MAX_HUNDRED,
      left,
      right,
      up,
      down
    };
  }

  return {
    mode,
    number,
    tens,
    ones,
    row,
    col,
    stageTask: "直接点百数表中的数，看同排同列",
    stageLabel: `选中 ${number}：第${row}行第${col}列`,
    decomposeText: `${tens} 个十 ＋ ${ones} 个一`,
    stats: [
      { label: "左 / 右", value: `${left} / ${right}` },
      { label: "上 / 下", value: `${up} / ${down}` },
      { label: "当前数", value: number }
    ],
    message: `从 ${number} 左右走一格相差 1，上下走一格相差 10。`,
    canRemoveBundle: number > 10,
    canAddBundle: number <= 90,
    canRemoveOne: number > MIN_HUNDRED,
    canAddOne: number < MAX_HUNDRED,
    left,
    right,
    up,
    down
  };
}

export const HUNDRED_LAB_QUIZ: readonly QuizQuestion[] = [
  {
    id: "hundred-1",
    tag: "LEVEL 1 · 看数位",
    question: "46 里面有几个一？",
    visual: { kind: "place", tens: 4, ones: 6 },
    answers: ["6"],
    placeholder: "填几个一",
    inputMode: "numeric",
    hint: "“几个一”看个位。",
    explanation: "46 的十位是 4，个位是 6，也就是 6 个一。"
  },
  {
    id: "hundred-2",
    tag: "LEVEL 2 · 按组成写数",
    question: "7 个十和 3 个一组成多少？",
    support: "先写十位上的数字，再写个位上的数字。",
    answers: ["73"],
    placeholder: "填这个数",
    inputMode: "numeric",
    hint: "十位写 7，个位写 3。",
    explanation: "7 个十写在十位，3 个一写在个位，得到 73。"
  },
  {
    id: "hundred-3",
    tag: "LEVEL 3 · 百数表移动",
    question: "百数表里，36 正下方是几？",
    visual: { kind: "hundred", from: 36, to: 46 },
    answers: ["46"],
    placeholder: "填数字",
    inputMode: "numeric",
    hint: "百数表向下一格，不是加 1，而是加 10。",
    explanation: "百数表向下一格增加 10，所以 36＋10＝46。"
  }
];
