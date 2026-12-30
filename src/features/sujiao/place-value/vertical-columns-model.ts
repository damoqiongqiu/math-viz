import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export type VerticalColumnsMode = "add" | "sub";
export type VerticalStep = 0 | 1 | 2;
export type VerticalColumn = "ones" | "tens";
export type NumberPair = readonly [number, number];

export const VERTICAL_COLUMNS_MODES: readonly {
  readonly value: VerticalColumnsMode;
  readonly label: string;
}[] = [
  { value: "add", label: "进位加法" },
  { value: "sub", label: "退位减法" }
];

export const VERTICAL_COLUMNS_SAMPLES: Readonly<
  Record<VerticalColumnsMode, readonly NumberPair[]>
> = {
  add: [
    [38, 25],
    [47, 36],
    [67, 18]
  ],
  sub: [
    [52, 27],
    [71, 46],
    [83, 58]
  ]
};

export const VERTICAL_STEPS: readonly { readonly value: VerticalStep; readonly label: string }[] = [
  { value: 0, label: "① 对齐" },
  { value: 1, label: "② 个位" },
  { value: 2, label: "③ 十位" }
];

export function defaultVerticalPair(mode: VerticalColumnsMode): NumberPair {
  return VERTICAL_COLUMNS_SAMPLES[mode][0] ?? [0, 0];
}

export function verticalSamplePair(mode: VerticalColumnsMode, index: number): NumberPair {
  return VERTICAL_COLUMNS_SAMPLES[mode][index] ?? defaultVerticalPair(mode);
}

export function findVerticalSampleIndex(mode: VerticalColumnsMode, pair: NumberPair): number {
  return VERTICAL_COLUMNS_SAMPLES[mode].findIndex(([a, b]) => a === pair[0] && b === pair[1]);
}

/** 随机出一道一定发生进位（加）或退位（减）的两位数题。 */
export function randomVerticalPair(
  mode: VerticalColumnsMode,
  rng: () => number = Math.random
): NumberPair {
  if (mode === "add") {
    const at = 1 + Math.floor(rng() * 7);
    const bt = 1 + Math.floor(rng() * (8 - at));
    const ao = 1 + Math.floor(rng() * 9);
    const bo = 10 - ao + Math.floor(rng() * ao);
    return [at * 10 + ao, bt * 10 + bo];
  }

  const at = 2 + Math.floor(rng() * 8);
  const bt = 1 + Math.floor(rng() * (at - 1));
  const ao = Math.floor(rng() * 9);
  const bo = ao + 1 + Math.floor(rng() * (9 - ao));
  return [at * 10 + ao, bt * 10 + bo];
}

export function advanceVerticalStep(step: VerticalStep, column: VerticalColumn): VerticalStep {
  if (column === "ones") return 1;
  return step >= 1 ? 2 : step;
}

export interface VerticalColumnsView {
  readonly mode: VerticalColumnsMode;
  readonly step: VerticalStep;
  readonly a: number;
  readonly b: number;
  readonly result: number;
  readonly at: number;
  readonly ao: number;
  readonly bt: number;
  readonly bo: number;
  readonly rt: number;
  readonly ro: number;
  readonly operand: "＋" | "－";
  readonly mark: "进1" | "退1";
  readonly stageTask: string;
  readonly stageLabel: string;
  readonly statOneLabel: string;
  readonly statOne: string;
  readonly statTwoLabel: string;
  readonly statTwo: string;
  readonly resultStat: string;
  readonly regroupNote: string;
  readonly message: string;
  readonly success: boolean;
}

export function createVerticalColumnsView(
  mode: VerticalColumnsMode,
  pair: NumberPair,
  rawStep: number
): VerticalColumnsView {
  const [a, b] = pair;
  const add = mode === "add";
  const result = add ? a + b : a - b;
  const at = Math.floor(a / 10);
  const ao = a % 10;
  const bt = Math.floor(b / 10);
  const bo = b % 10;
  const rt = Math.floor(result / 10);
  const ro = result % 10;
  const step = Math.max(0, Math.min(2, Math.round(rawStep))) as VerticalStep;

  let regroupNote: string;
  let message: string;
  if (step === 0) {
    regroupNote = "先把个位和个位、十位和十位对齐。";
    message = `${a} 和 ${b} 已按数位对齐，请直接点个位列。`;
  } else if (step === 1 && add) {
    regroupNote = `个位 ${ao}＋${bo}＝${ao + bo}，个位写 ${(ao + bo) % 10}，向十位进 1。`;
    message = "个位满十换成一个十，接着直接点十位列。";
  } else if (step === 1) {
    regroupNote = `个位 ${ao} 不够减 ${bo}，从十位退 1，变成 ${ao + 10}－${bo}＝${ao + 10 - bo}。`;
    message = "退下来的一个十换成 10 个一，接着点十位列。";
  } else if (add) {
    regroupNote = `十位再算 ${at}＋${bt}＋1＝${rt}，得 ${result}。`;
    message = `竖式完成，得数是 ${result}。`;
  } else {
    regroupNote = `十位少了 1，再算 ${at - 1}－${bt}＝${rt}，得 ${result}。`;
    message = `竖式完成，得数是 ${result}。`;
  }

  return {
    mode,
    step,
    a,
    b,
    result,
    at,
    ao,
    bt,
    bo,
    rt,
    ro,
    operand: add ? "＋" : "－",
    mark: add ? "进1" : "退1",
    stageTask: "直接点竖式中的“算个位”，再点“算十位”",
    stageLabel: `${a}${add ? "＋" : "－"}${b}${step === 2 ? `＝${result}` : ""}`,
    statOneLabel: "个位算式",
    statOne: add ? `${ao}＋${bo}` : `${ao}＜${bo}`,
    statTwoLabel: add ? "进位" : "退位",
    statTwo: step >= 1 ? (add ? "进1" : "退1") : "?",
    resultStat: step === 2 ? String(result) : "?",
    regroupNote,
    message,
    success: step === 2
  };
}

export const VERTICAL_COLUMNS_QUIZ: readonly QuizQuestion[] = [
  {
    id: "vertical-1",
    tag: "LEVEL 1 · 进位加法",
    question: "38＋25＝？",
    visual: { kind: "vertical", top: "38", bottom: "25", operator: "＋" },
    answers: ["63"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "8＋5＝13，个位写 3，十位要进 1。",
    explanation: "8＋5＝13，个位写3向十位进1；3＋2＋1＝6。"
  },
  {
    id: "vertical-2",
    tag: "LEVEL 2 · 退位减法",
    question: "52－27＝？",
    visual: { kind: "vertical", top: "52", bottom: "27", operator: "－" },
    answers: ["25"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "从 5 个十里退 1 个十，2 个一就变成 12 个一。",
    explanation: "2不够减7，借一捆变12；12－7＝5，剩下4个十减2个十得2。"
  },
  {
    id: "vertical-3",
    tag: "LEVEL 3 · 连续完成竖式",
    question: "67＋18＝？",
    support: "别忘了把个位进的 1 加到十位。",
    answers: ["85"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "7＋8＝15，十位要算 6＋1＋1。",
    explanation: "7＋8＝15，个位写5进1；6＋1＋1＝8。"
  }
];
