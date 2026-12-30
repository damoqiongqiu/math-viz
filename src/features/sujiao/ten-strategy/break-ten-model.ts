import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export type BreakTenStep = 0 | 1 | 2;
export type BreakTenPhase = "taking" | "tenDone" | "done";

export const BREAK_TEN_A_RANGE = { min: 11, max: 18 } as const;
export const BREAK_TEN_B_RANGE = { min: 2, max: 9 } as const;
export const BREAK_TEN_STEPS: readonly { readonly value: BreakTenStep; readonly label: string }[] = [
  { value: 0, label: "① 拆成10和几" },
  { value: 1, label: "② 十先减" },
  { value: 2, label: "③ 合起来" }
];

export interface BreakTenPair {
  readonly a: number;
  readonly b: number;
  readonly ones: number;
}

export function clampBreakA(value: number): number {
  if (!Number.isFinite(value)) return BREAK_TEN_A_RANGE.min;
  return Math.max(BREAK_TEN_A_RANGE.min, Math.min(BREAK_TEN_A_RANGE.max, Math.round(value)));
}

export function clampBreakB(value: number): number {
  if (!Number.isFinite(value)) return BREAK_TEN_B_RANGE.min;
  return Math.max(BREAK_TEN_B_RANGE.min, Math.min(BREAK_TEN_B_RANGE.max, Math.round(value)));
}

/** 只保留需要退位的题：减数要比个位大，且不超过 9。 */
export function normalizeBreakTen(rawA: number, rawB: number): BreakTenPair {
  const a = clampBreakA(rawA);
  const ones = a - 10;
  const b = Math.max(ones + 1, Math.min(BREAK_TEN_B_RANGE.max, clampBreakB(rawB)));
  return { a, b, ones };
}

export function randomBreakTenPair(rng: () => number = Math.random): { readonly a: number; readonly b: number } {
  return {
    a: BREAK_TEN_A_RANGE.min + Math.floor(rng() * (BREAK_TEN_A_RANGE.max - BREAK_TEN_A_RANGE.min + 1)),
    b: BREAK_TEN_B_RANGE.min + Math.floor(rng() * (BREAK_TEN_B_RANGE.max - BREAK_TEN_B_RANGE.min + 1))
  };
}

export interface BreakTenView {
  readonly a: number;
  readonly b: number;
  readonly ones: number;
  readonly removed: number;
  readonly step: BreakTenStep;
  readonly phase: BreakTenPhase;
  readonly tenRemain: number;
  readonly result: number;
  readonly stageTask: string;
  readonly stageLabel: string;
  readonly equationText: string;
  readonly message: string;
  readonly takeStat: string;
  readonly tenRemainStat: number;
  readonly resultStat: string | number;
}

export function createBreakTenView(
  rawA: number,
  rawB: number,
  rawStep: number,
  rawRemoved: number
): BreakTenView {
  const { a, b, ones } = normalizeBreakTen(rawA, rawB);
  const step = Math.max(0, Math.min(2, Math.round(rawStep))) as BreakTenStep;
  const removed = Math.max(0, Math.min(b, Math.round(rawRemoved)));
  const tenRemain = 10 - removed;
  const result = a - b;

  let phase: BreakTenPhase;
  let stageLabel: string;
  let equationText: string;
  let message: string;
  if (removed < b) {
    phase = "taking";
    stageLabel = `还要拿走 ${b - removed}`;
    equationText = `已经从 10 里拿走 ${removed}，还要拿走 ${b - removed}。`;
    message = `直接点左框蓝色圆片，完成 10－${b}。`;
  } else if (step === 1) {
    phase = "tenDone";
    stageLabel = `10－${b}＝${tenRemain}`;
    equationText = `从完整的 10 里拿走 ${b}，还剩 ${tenRemain}。`;
    message = `已经亲手算出 10－${b}＝${tenRemain}。`;
  } else {
    phase = "done";
    stageLabel = `${tenRemain}＋${ones}＝${result}`;
    equationText = `${a}－${b}＝10－${b}＋${ones}＝${result}`;
    message = `十里剩 ${tenRemain}，再加原来的 ${ones}，得到 ${result}。`;
  }

  return {
    a,
    b,
    ones,
    removed,
    step,
    phase,
    tenRemain,
    result,
    stageTask: "直接点左框圆片，逐个拿走；点灰圆片可放回",
    stageLabel,
    equationText,
    message,
    takeStat: `${removed} / ${b}`,
    tenRemainStat: tenRemain,
    resultStat: step === 2 && removed === b ? result : "?"
  };
}

export function takeBreakTenBead(
  view: BreakTenView
): { readonly removed: number; readonly step: BreakTenStep } {
  if (view.removed >= view.b) return { removed: view.removed, step: view.step };
  const removed = view.removed + 1;
  return { removed, step: removed === view.b ? 2 : 0 };
}

export function restoreBreakTenBead(
  view: BreakTenView
): { readonly removed: number; readonly step: BreakTenStep } {
  return { removed: Math.max(0, view.removed - 1), step: 0 };
}

export const BREAK_TEN_QUIZ: readonly QuizQuestion[] = [
  {
    id: "break-ten-1",
    tag: "LEVEL 1 · 个位是3",
    question: "13－8＝？",
    support: "13 拆成 10 和 3。",
    answers: ["5"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "先算 10－8，再加 3。",
    explanation: "10－8＝2，2＋3＝5。"
  },
  {
    id: "break-ten-2",
    tag: "LEVEL 2 · 个位是5",
    question: "15－7＝？",
    support: "15 拆成 10 和 5。",
    answers: ["8"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "10－7＝3，再算 3＋5。",
    explanation: "10－7＝3，3＋5＝8。"
  },
  {
    id: "break-ten-3",
    tag: "LEVEL 3 · 减去9",
    question: "12－9＝？",
    support: "个位只有 2，不够减 9，要用完整的十。",
    answers: ["3"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "10－9＝1，别忘了加回原来的 2。",
    explanation: "10－9＝1，1＋2＝3。"
  }
];
