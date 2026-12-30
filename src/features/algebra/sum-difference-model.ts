export type SumDifferenceMode = "big" | "small" | "story";

export interface SumDifferenceInput {
  readonly sum: number;
  readonly difference: number;
}

export interface SumDifferenceSolution extends SumDifferenceInput {
  readonly larger: number;
  readonly smaller: number;
}

export interface BarSegment {
  readonly tone: "base" | "small" | "difference";
  readonly widthPercent: number;
  readonly label: string;
  readonly showLabel: boolean;
}

export interface SumDifferenceView extends SumDifferenceSolution {
  readonly mode: SumDifferenceMode;
  readonly hint: string;
  readonly expression: string;
  readonly targetExpression: string;
  readonly axisMaximum: number;
  readonly axisLabel: string;
  readonly largerSegments: readonly BarSegment[];
  readonly smallerSegments: readonly BarSegment[];
}

export type SumDifferenceQuizQuestion = {
  readonly id: string;
  readonly tag: string;
  readonly title: string;
  readonly prompt: string;
  readonly answer: number;
  readonly tolerance?: number;
  readonly placeholder: string;
  readonly hint: string;
};

export const SUM_DIFFERENCE_QUIZ: readonly SumDifferenceQuizQuestion[] = [
  {
    id: "find-larger",
    tag: "第 1 题 · 求大数",
    title: "大数是多少？",
    prompt: "两个数的和是 20，差是 4。较大的那个数是多少？",
    answer: 12,
    tolerance: 0.01,
    placeholder: "填大数",
    hint: "提示：(和＋差)÷2＝(20＋4)÷2。"
  },
  {
    id: "find-smaller",
    tag: "第 2 题 · 求小数",
    title: "小数是多少？",
    prompt: "哥哥和弟弟共有 50 元，哥哥比弟弟多 14 元。弟弟有多少元？",
    answer: 18,
    tolerance: 0.01,
    placeholder: "填元数",
    hint: "提示：小数＝(和−差)÷2＝(50−14)÷2。"
  },
  {
    id: "transfer-variant",
    tag: "第 3 题 · 和差变式",
    title: "甲班原来多少人？",
    prompt: "甲、乙两班共 120 人。如果从甲班调 3 人到乙班，两班就一样多。甲班原来有多少人？",
    answer: 63,
    tolerance: 0.01,
    placeholder: "填人数",
    hint: "提示：调 3 人后相等，说明原来甲比乙多 3×2＝6 人。甲＝(120＋6)÷2。"
  }
];

export function formatMathNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, "");
}

/**
 * Keeps both results whole by making the difference no larger than the sum and
 * matching its parity. This mirrors the invariant taught in the original lab.
 */
export function normalizeSumDifference(input: SumDifferenceInput): SumDifferenceInput {
  const sum = Math.max(2, Math.min(100, Math.round(input.sum)));
  let difference = Math.max(0, Math.min(sum, Math.round(input.difference)));
  if ((sum - difference) % 2 !== 0) {
    difference = difference > 0 ? difference - 1 : difference + 1;
    if (difference < 0) difference = 0;
    if (difference > sum) difference = sum;
  }
  return { sum, difference };
}

export function solveSumDifference(input: SumDifferenceInput): SumDifferenceSolution {
  const normalized = normalizeSumDifference(input);
  return {
    ...normalized,
    larger: (normalized.sum + normalized.difference) / 2,
    smaller: (normalized.sum - normalized.difference) / 2
  };
}

function segment(
  tone: BarSegment["tone"],
  value: number,
  scaleMaximum: number,
  label: string
): BarSegment {
  const widthPercent = scaleMaximum === 0 ? 0 : (value / scaleMaximum) * 100;
  return { tone, widthPercent, label, showLabel: widthPercent > 7 };
}

export function createSumDifferenceView(
  input: SumDifferenceInput,
  mode: SumDifferenceMode
): SumDifferenceView {
  const solution = solveSumDifference(input);
  const { sum, difference, larger, smaller } = solution;
  // 横轴右端标的是「和」，所以补差或去差前后的完整条形都必须按和缩放。
  // 这样大数占 12/20，小数 8/20 再加补差 4/20，两条正好对齐到 60%。
  const scaleMaximum = sum;

  if (mode === "small") {
    return {
      ...solution,
      mode,
      hint: "去差：把大数去掉差，两条变一样短",
      expression: "(和−差)÷2",
      targetExpression: `(${sum}−${difference})÷2`,
      axisMaximum: scaleMaximum,
      axisLabel: `和 ${sum}`,
      largerSegments: [
        segment("base", smaller, scaleMaximum, `小数 ${formatMathNumber(smaller)}`),
        segment("difference", difference, scaleMaximum, `去差 ${formatMathNumber(difference)}`)
      ],
      smallerSegments: [
        segment("small", smaller, scaleMaximum, `小数 ${formatMathNumber(smaller)}`)
      ]
    };
  }

  if (mode === "story") {
    return {
      ...solution,
      mode,
      hint: "变式：先从题意找出和与差",
      expression: "大数＝(和＋差)÷2",
      targetExpression: `(${sum}＋${difference})÷2`,
      axisMaximum: scaleMaximum,
      axisLabel: `和 ${sum}`,
      largerSegments: [
        segment("base", larger, scaleMaximum, `甲 ${formatMathNumber(larger)}`)
      ],
      smallerSegments: [
        segment("small", smaller, scaleMaximum, `乙 ${formatMathNumber(smaller)}`),
        segment("difference", difference, scaleMaximum, `差 ${formatMathNumber(difference)}`)
      ]
    };
  }

  return {
    ...solution,
    mode,
    hint: "补差：给小数补上差，两条变一样长",
    expression: "(和＋差)÷2",
    targetExpression: `(${sum}＋${difference})÷2`,
    axisMaximum: scaleMaximum,
    axisLabel: `和 ${sum}`,
    largerSegments: [
      segment("base", larger, scaleMaximum, `大数 ${formatMathNumber(larger)}`)
    ],
    smallerSegments: [
      segment("small", smaller, scaleMaximum, `小数 ${formatMathNumber(smaller)}`),
      segment("difference", difference, scaleMaximum, `补差 ${formatMathNumber(difference)}`)
    ]
  };
}

export function answersSumDifferenceQuestion(
  question: SumDifferenceQuizQuestion,
  rawValue: string
): boolean {
  const value = Number.parseFloat(rawValue);
  if (!Number.isFinite(value)) return false;
  return Math.abs(value - question.answer) <= (question.tolerance ?? 0.01);
}

export function randomSumDifference(random: () => number = Math.random): SumDifferenceInput {
  const sum = 6 + 2 * Math.floor(random() * 48);
  const maximumDifference = Math.min(40, sum);
  const difference = 2 * Math.floor(random() * (Math.floor(maximumDifference / 2) + 1));
  return { sum, difference };
}
