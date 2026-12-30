import type { QuizQuestion } from "../../../components/lesson/QuizDeck";

export const MIN_STICKS = 11;
export const MAX_STICKS = 20;
export const DEFAULT_STICKS = 14;
export const STICK_PRESETS = [11, 15, 20] as const;

const CHINESE_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"] as const;

export function clampSticks(value: number): number {
  if (!Number.isFinite(value)) return MIN_STICKS;
  return Math.max(MIN_STICKS, Math.min(MAX_STICKS, Math.round(value)));
}

/** 11～20 的读法：十几 = 十 + 几个一，20 单读“二十”。 */
export function readTeenNumber(value: number): string {
  const total = clampSticks(value);
  if (total === 20) return "二十";
  const ones = total % 10;
  return `十${ones ? CHINESE_DIGITS[ones] : ""}`;
}

export interface LooseSticksView {
  readonly total: number;
  readonly tens: number;
  readonly ones: number;
  readonly bundleText: string;
  readonly looseText: string;
  readonly stageLabel: string;
  readonly message: string;
  readonly canRemoveStick: boolean;
}

export function createLooseSticksView(raw: number): LooseSticksView {
  const total = clampSticks(raw);
  const tens = Math.floor(total / 10);
  const ones = total % 10;
  return {
    total,
    tens,
    ones,
    bundleText: `${tens} 捆`,
    looseText: `${ones} 根`,
    stageLabel: `${total}＝${tens}个十＋${ones}个一`,
    message: `${total} 由 ${tens} 个十和 ${ones} 个一组成，读作${readTeenNumber(total)}。`,
    canRemoveStick: total > MIN_STICKS
  };
}

/** 点“＋”放一根；已经 20 时拆开一捆，回到 19。 */
export function addLooseStick(current: number): number {
  const total = clampSticks(current);
  return total === MAX_STICKS ? MAX_STICKS - 1 : total + 1;
}

export function removeLooseStick(current: number): number {
  const total = clampSticks(current);
  return total > MIN_STICKS ? total - 1 : total;
}

export function stepSticks(current: number, delta: number): number {
  return clampSticks(current + delta);
}

export function randomSticks(rng: () => number = Math.random): number {
  return MIN_STICKS + Math.floor(rng() * (MAX_STICKS - MIN_STICKS + 1));
}

export const LOOSE_STICKS_QUIZ: readonly QuizQuestion[] = [
  {
    id: "sticks-1",
    tag: "LEVEL 1 · 看图分解",
    question: "一捆小棒和 4 根散棒，个位是几？",
    visual: { kind: "sticks", bundles: 1, loose: 4 },
    answers: ["4"],
    placeholder: "填数字",
    inputMode: "numeric",
    hint: "先不数捆里的十根，只数旁边的散棒。",
    explanation: "一捆是 1 个十，旁边还有 4 根，也就是 4 个一。"
  },
  {
    id: "sticks-2",
    tag: "LEVEL 2 · 听组成写数",
    question: "1 个十和 8 个一组成多少？",
    support: "先把“一个十”写在十位，再把“八个一”写在个位。",
    answers: ["18"],
    placeholder: "填这个数",
    inputMode: "numeric",
    hint: "十位写 1，个位写 8。",
    explanation: "1 个十是 10，8 个一是 8，合起来是 18。"
  },
  {
    id: "sticks-3",
    tag: "LEVEL 3 · 认识二十",
    question: "20 里面有几个十？",
    support: "两捆小棒正好是 20，没有零散的小棒。",
    answers: ["2"],
    placeholder: "填几个十",
    inputMode: "numeric",
    hint: "一捆是 10，两捆就是几个十？",
    explanation: "20 是 2 个十，个位没有散棒，所以个位是 0。"
  }
];
