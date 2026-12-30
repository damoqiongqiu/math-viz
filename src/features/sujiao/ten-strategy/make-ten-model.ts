import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export type MakeTenStep = 0 | 1 | 2;
export type MakeTenPhase = "moving" | "madeTen" | "done";

export const MAKE_TEN_A_RANGE = { min: 5, max: 9 } as const;
export const MAKE_TEN_B_RANGE = { min: 2, max: 9 } as const;
export const MAKE_TEN_STEPS: readonly { readonly value: MakeTenStep; readonly label: string }[] = [
  { value: 0, label: "① 原题" },
  { value: 1, label: "② 凑十" },
  { value: 2, label: "③ 得数" }
];

export interface MakeTenPair {
  readonly a: number;
  readonly b: number;
}

export function clampMakeTenA(value: number): number {
  if (!Number.isFinite(value)) return MAKE_TEN_A_RANGE.min;
  return Math.max(MAKE_TEN_A_RANGE.min, Math.min(MAKE_TEN_A_RANGE.max, Math.round(value)));
}

export function clampMakeTenB(value: number): number {
  if (!Number.isFinite(value)) return MAKE_TEN_B_RANGE.min;
  return Math.max(MAKE_TEN_B_RANGE.min, Math.min(MAKE_TEN_B_RANGE.max, Math.round(value)));
}

/** 只保留需要进位的题：a＋b≥11，且 b 不超过 9。 */
export function normalizeMakeTen(rawA: number, rawB: number): MakeTenPair {
  const a = clampMakeTenA(rawA);
  let b = clampMakeTenB(rawB);
  if (a + b <= 10) b = Math.min(MAKE_TEN_B_RANGE.max, 11 - a);
  return { a, b };
}

/** 用大数 a 凑十还差几个。 */
export function makeTenNeed(a: number): number {
  return 10 - clampMakeTenA(a);
}

export function randomMakeTenPair(rng: () => number = Math.random): MakeTenPair {
  return {
    a: MAKE_TEN_A_RANGE.min + Math.floor(rng() * (MAKE_TEN_A_RANGE.max - MAKE_TEN_A_RANGE.min + 1)),
    b: MAKE_TEN_B_RANGE.min + Math.floor(rng() * (MAKE_TEN_B_RANGE.max - MAKE_TEN_B_RANGE.min + 1))
  };
}

export interface MakeTenView {
  readonly a: number;
  readonly b: number;
  readonly need: number;
  readonly remain: number;
  readonly result: number;
  readonly moved: number;
  readonly step: MakeTenStep;
  readonly phase: MakeTenPhase;
  readonly stageTask: string;
  readonly stageLabel: string;
  readonly equationText: string;
  readonly message: string;
  readonly needStat: number;
  readonly remainStat: number;
  readonly resultStat: string | number;
}

export function createMakeTenView(
  rawA: number,
  rawB: number,
  rawStep: number,
  rawMoved: number
): MakeTenView {
  const { a, b } = normalizeMakeTen(rawA, rawB);
  const step = Math.max(0, Math.min(2, Math.round(rawStep))) as MakeTenStep;
  const need = 10 - a;
  const remain = b - need;
  const result = a + b;
  const moved = Math.max(0, Math.min(need, Math.round(rawMoved)));

  let phase: MakeTenPhase;
  let stageLabel: string;
  let equationText: string;
  let message: string;
  if (moved < need) {
    phase = "moving";
    stageLabel = `已移动 ${moved} / ${need}`;
    equationText = `${a} 还差 ${need - moved} 个圆片到 10。`;
    message = `继续从右框点 ${need - moved} 枚橙色圆片移过去。`;
  } else if (step === 1) {
    phase = "madeTen";
    stageLabel = `${a}＋${need}＝10`;
    equationText = `把 ${b} 分成 ${need} 和 ${remain}，先凑成 10。`;
    message = `左框已经凑满 10，右框还剩 ${remain}。`;
  } else {
    phase = "done";
    stageLabel = `10＋${remain}＝${result}`;
    equationText = `${a}＋${b}＝10＋${remain}＝${result}`;
    message = `亲手凑出一个完整的十，再加 ${remain}，得到 ${result}。`;
  }

  return {
    a,
    b,
    need,
    remain,
    result,
    moved,
    step,
    phase,
    stageTask: "直接点右框橙色圆片，把它移进左框",
    stageLabel,
    equationText,
    message,
    needStat: need - moved,
    remainStat: b - moved,
    resultStat: step === 2 && moved === need ? result : "?"
  };
}

/** 直接点右框橙色圆片：移到左框；刚好凑满十时自动进入“得数”步。 */
export function moveMakeTenBead(
  view: MakeTenView
): { readonly moved: number; readonly step: MakeTenStep } {
  if (view.moved >= view.need) return { moved: view.moved, step: view.step };
  const moved = view.moved + 1;
  return { moved, step: moved === view.need ? 2 : 0 };
}

export function returnMakeTenBead(view: MakeTenView): { readonly moved: number; readonly step: MakeTenStep } {
  return { moved: Math.max(0, view.moved - 1), step: 0 };
}

export const MAKE_TEN_QUIZ: readonly QuizQuestion[] = [
  {
    id: "make-ten-1",
    tag: "LEVEL 1 · 差1到十",
    question: "9＋4＝？",
    visual: { kind: "strategy", blue: 9 },
    support: "把 4 分成 1 和 3。",
    answers: ["13"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "9＋1＝10，还剩 3。",
    explanation: "9 还差 1，从 4 分出 1，10＋3＝13。"
  },
  {
    id: "make-ten-2",
    tag: "LEVEL 2 · 差2到十",
    question: "8＋7＝？",
    support: "把 7 分成 2 和 5，再让 8 凑成 10。",
    answers: ["15"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "8 还差 2，7－2＝5。",
    explanation: "8 还差 2，从 7 分出 2，10＋5＝15。"
  },
  {
    id: "make-ten-3",
    tag: "LEVEL 3 · 差4到十",
    question: "6＋8＝？",
    support: "大数不一定写在前面，但仍然可以先让 6 凑成 10。",
    answers: ["14"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "6 还差 4，8 可以分成 4 和 4。",
    explanation: "6 还差 4，从 8 分出 4，10＋4＝14。"
  }
];
