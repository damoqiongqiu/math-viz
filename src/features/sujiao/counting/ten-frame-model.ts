import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export const MIN_TEN = 6;
export const MAX_TEN = 10;
export const DEFAULT_TEN = 8;
export const TEN_PRESETS = [6, 7, 8, 9, 10] as const;

export function clampTenNumber(value: number): number {
  if (!Number.isFinite(value)) return MIN_TEN;
  return Math.max(MIN_TEN, Math.min(MAX_TEN, Math.round(value)));
}

/**
 * 直接点十格阵：
 * - 点空格：一路填到这一格（index + 1）；
 * - 点最后一个有颜色的格：拿走它（n − 1，最少保留 6）；
 * - 点更靠前的格：保留到这一格，但仍不少于 6。
 */
export function nextTenFrameCount(current: number, cellIndex: number): number {
  const total = clampTenNumber(current);
  const index = Math.max(0, Math.min(MAX_TEN - 1, Math.round(cellIndex)));
  if (index >= total) return clampTenNumber(index + 1);
  const next = index === total - 1 ? total - 1 : index + 1;
  return Math.max(MIN_TEN, next);
}

export function randomTenNumber(rng: () => number = Math.random): number {
  return MIN_TEN + Math.floor(rng() * (MAX_TEN - MIN_TEN + 1));
}

export interface TenFrameView {
  readonly total: number;
  readonly extra: number;
  readonly missing: number;
  readonly stageLabel: string;
  readonly message: string;
}

export function createTenFrameView(raw: number): TenFrameView {
  const total = clampTenNumber(raw);
  const extra = total - 5;
  const missing = MAX_TEN - total;
  return {
    total,
    extra,
    missing,
    stageLabel: `${total}＝5＋${extra}`,
    message: `直接点格子摆数量：${total} 可以分成 5 和 ${extra}，还差 ${missing} 就是 10。`
  };
}

export const TEN_FRAME_QUIZ: readonly QuizQuestion[] = [
  {
    id: "ten-1",
    tag: "LEVEL 1 · 看成5和几",
    question: "8 可以分成 5 和几？",
    visual: { kind: "ten", blue: 5, extra: 3, empty: 2 },
    answers: ["3"],
    placeholder: "填数字",
    inputMode: "numeric",
    hint: "第一排已经是 5，只数第二排有颜色的格。",
    explanation: "8 是第一排 5 个，再加第二排 3 个。"
  },
  {
    id: "ten-2",
    tag: "LEVEL 2 · 10以内加法",
    question: "6＋3 等于几？",
    support: "在 6 个圆点后面，再填入 3 个圆点。",
    answers: ["9"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "从 6 接着数三下：7、8、9。",
    explanation: "6 个和 3 个合起来是 9 个。"
  },
  {
    id: "ten-3",
    tag: "LEVEL 3 · 10以内减法",
    question: "10－4 等于几？",
    support: "十格全部填满，再拿走 4 个。",
    answers: ["6"],
    placeholder: "填得数",
    inputMode: "numeric",
    hint: "想一想：4 和几合起来正好是 10？",
    explanation: "10 格拿走 4 格，剩下 6 格。"
  }
];
