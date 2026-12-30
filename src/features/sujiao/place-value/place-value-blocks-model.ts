import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export type PlaceValueBlocksMode = "add" | "sub";
export type PlaceValuePlace = "tens" | "ones";
export type NumberPair = readonly [number, number];

export const PLACE_VALUE_BLOCKS_MODES: readonly {
  readonly value: PlaceValueBlocksMode;
  readonly label: string;
}[] = [
  { value: "add", label: "不进位加法" },
  { value: "sub", label: "不退位减法" }
];

/** 每组例题都保证不进位、不退位。 */
export const PLACE_VALUE_BLOCKS_SAMPLES: Readonly<
  Record<PlaceValueBlocksMode, readonly NumberPair[]>
> = {
  add: [
    [35, 20],
    [23, 46],
    [42, 7]
  ],
  sub: [
    [68, 24],
    [57, 30],
    [49, 6]
  ]
};

export function splitPlace(value: number): { readonly tens: number; readonly ones: number } {
  return { tens: Math.floor(value / 10), ones: value % 10 };
}

export function defaultPair(mode: PlaceValueBlocksMode): NumberPair {
  return PLACE_VALUE_BLOCKS_SAMPLES[mode][0] ?? [0, 0];
}

export function samplePair(mode: PlaceValueBlocksMode, index: number): NumberPair {
  return PLACE_VALUE_BLOCKS_SAMPLES[mode][index] ?? defaultPair(mode);
}

export function findSampleIndex(mode: PlaceValueBlocksMode, pair: NumberPair): number {
  return PLACE_VALUE_BLOCKS_SAMPLES[mode].findIndex(
    ([a, b]) => a === pair[0] && b === pair[1]
  );
}

/** 随机出一组不进位加法或不退位减法的数对。 */
export function randomPlaceValuePair(
  mode: PlaceValueBlocksMode,
  rng: () => number = Math.random
): NumberPair {
  if (mode === "add") {
    const at = Math.floor(rng() * 9);
    const bt = Math.floor(rng() * (10 - at));
    const ao = Math.floor(rng() * 10);
    const bo = Math.floor(rng() * (10 - ao));
    return [at * 10 + ao, bt * 10 + bo || (ao < 9 ? 1 : 10)];
  }

  const at = 1 + Math.floor(rng() * 9);
  const bt = Math.floor(rng() * (at + 1));
  const ao = Math.floor(rng() * 10);
  const bo = Math.floor(rng() * (ao + 1));
  return [at * 10 + ao, bt * 10 + bo || (ao ? 1 : 10)];
}

export interface PlaceValueBlocksView {
  readonly mode: PlaceValueBlocksMode;
  readonly a: number;
  readonly b: number;
  readonly result: number;
  readonly at: number;
  readonly ao: number;
  readonly bt: number;
  readonly bo: number;
  readonly rt: number;
  readonly ro: number;
  readonly sign: "＋" | "－";
  readonly workedTens: number;
  readonly workedOnes: number;
  readonly remainingTens: number;
  readonly remainingOnes: number;
  readonly done: boolean;
  readonly opLabel: string;
  readonly stageTask: string;
  readonly stageLabel: string;
  readonly tensEquation: string;
  readonly onesEquation: string;
  readonly message: string;
}

export function createPlaceValueBlocksView(
  mode: PlaceValueBlocksMode,
  pair: NumberPair,
  rawWorkedTens = 0,
  rawWorkedOnes = 0
): PlaceValueBlocksView {
  const [a, b] = pair;
  const result = mode === "add" ? a + b : a - b;
  const at = Math.floor(a / 10);
  const ao = a % 10;
  const bt = Math.floor(b / 10);
  const bo = b % 10;
  const rt = Math.floor(result / 10);
  const ro = result % 10;
  const sign = mode === "add" ? "＋" : "－";
  const workedTens = Math.max(0, Math.min(bt, rawWorkedTens));
  const workedOnes = Math.max(0, Math.min(bo, rawWorkedOnes));
  const remainingTens = bt - workedTens;
  const remainingOnes = bo - workedOnes;
  const done = remainingTens === 0 && remainingOnes === 0;

  return {
    mode,
    a,
    b,
    result,
    at,
    ao,
    bt,
    bo,
    rt,
    ro,
    sign,
    workedTens,
    workedOnes,
    remainingTens,
    remainingOnes,
    done,
    opLabel: mode === "add" ? "点着合入" : "照着拿走",
    stageTask:
      mode === "add"
        ? "点第二行积木，把它们逐个合到结果行"
        : "点结果行积木，按第二行数量逐个拿走",
    stageLabel: done ? `${a}${sign}${b}＝${result}` : `${a}${sign}${b} · 操作中`,
    tensEquation: done
      ? `${at}个十${sign}${bt}个十＝${rt}个十`
      : `十位已处理 ${workedTens} / ${bt}`,
    onesEquation: done
      ? `${ao}个一${sign}${bo}个一＝${ro}个一`
      : `个位已处理 ${workedOnes} / ${bo}`,
    message: done
      ? `十位算 ${at}${sign}${bt}，个位算 ${ao}${sign}${bo}，得到 ${result}。`
      : `十位还要操作 ${remainingTens} 块，个位还要操作 ${remainingOnes} 个。`
  };
}

/** 在结果行逐个合入（加）或拿走（减）一个十位 / 个位积木。 */
export function advancePlaceValueWork(
  view: PlaceValueBlocksView,
  place: PlaceValuePlace
): { readonly workedTens: number; readonly workedOnes: number } {
  if (place === "tens" && view.workedTens < view.bt) {
    return { workedTens: view.workedTens + 1, workedOnes: view.workedOnes };
  }
  if (place === "ones" && view.workedOnes < view.bo) {
    return { workedTens: view.workedTens, workedOnes: view.workedOnes + 1 };
  }
  return { workedTens: view.workedTens, workedOnes: view.workedOnes };
}

export const PLACE_VALUE_BLOCKS_QUIZ: readonly QuizQuestion[] = [
  {
    id: "blocks-1",
    tag: "LEVEL 1 · 两位数加两位数",
    question: "32＋25＝？",
    support: "个位和不满 10。",
    answers: ["57"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "先算 2＋5，再算 3＋2。",
    explanation: "十位3＋2＝5，个位2＋5＝7，得到57。"
  },
  {
    id: "blocks-2",
    tag: "LEVEL 2 · 两位数减两位数",
    question: "68－24＝？",
    support: "个位够减，不需要拆十。",
    answers: ["44"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "个位 8－4，十位 6－2。",
    explanation: "个位8－4＝4，十位6－2＝4，得到44。"
  },
  {
    id: "blocks-3",
    tag: "LEVEL 3 · 两位数加一位数",
    question: "46＋3＝？",
    support: "3 要放在个位下面，不能放到十位。",
    answers: ["49"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "十位不变，只算个位 6＋3。",
    explanation: "3是个位数，要和46的个位6相加，6＋3＝9。"
  }
];
