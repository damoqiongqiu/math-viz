export const MIN_DENOMINATOR = 2;
export const MAX_DENOMINATOR = 10;

export interface FractionValue {
  readonly numerator: number;
  readonly denominator: number;
}

export interface FractionStripSnapshot extends FractionValue {
  readonly selectedCells: ReadonlySet<number>;
  readonly decimal: number;
  readonly reading: string;
  readonly unitFraction: string;
  readonly summary: string;
}

export type FractionQuizQuestion =
  | {
      readonly id: "write-fraction";
      readonly level: string;
      readonly prompt: string;
      readonly helper: string;
      readonly hint: string;
      readonly explanation: string;
      readonly placeholder: string;
      readonly inputMode: "text";
      readonly answers: readonly string[];
    }
  | {
      readonly id: "name-denominator" | "make-whole";
      readonly level: string;
      readonly prompt: string;
      readonly helper: string;
      readonly hint: string;
      readonly explanation: string;
      readonly placeholder: string;
      readonly inputMode: "numeric";
      readonly answers: readonly string[];
    };

export const FRACTION_QUIZ: readonly FractionQuizQuestion[] = [
  {
    id: "write-fraction",
    level: "LEVEL 1 · 看图写分数",
    prompt: "一张纸平均分4份，涂了3份，涂色部分是多少？",
    helper: "可以填写“3/4”。",
    hint: "总份数写在下面，涂色份数写在上面。",
    explanation: "平均分4份取3份，写作3/4，读作四分之三。",
    placeholder: "填写分数",
    inputMode: "text",
    answers: ["3/4", "四分之三"]
  },
  {
    id: "name-denominator",
    level: "LEVEL 2 · 找分母",
    prompt: "分数2/5的分母是多少？",
    helper: "分母写在分数线下面。",
    hint: "看斜线后面的数字。",
    explanation: "2/5的分母是5，表示平均分成5份。",
    placeholder: "填写分母",
    inputMode: "numeric",
    answers: ["5"]
  },
  {
    id: "make-whole",
    level: "LEVEL 3 · 合成一个整体",
    prompt: "几个1/4合起来是1？",
    helper: "把所有平均份重新合起来。",
    hint: "整体被平均分成了4份。",
    explanation: "4个1/4合起来正好是一个整体。",
    placeholder: "填写份数",
    inputMode: "numeric",
    answers: ["4"]
  }
];

export function clampDenominator(value: number): number {
  if (!Number.isFinite(value)) return MIN_DENOMINATOR;
  return Math.min(MAX_DENOMINATOR, Math.max(MIN_DENOMINATOR, Math.trunc(value)));
}

export function contiguousSelection(count: number, denominator: number): Set<number> {
  const safeCount = Math.min(clampDenominator(denominator), Math.max(0, Math.trunc(count)));
  return new Set(Array.from({ length: safeCount }, (_, index) => index));
}

export function toggleFractionCell(
  selected: ReadonlySet<number>,
  cell: number,
  denominator: number
): Set<number> {
  const next = new Set([...selected].filter(index => index >= 0 && index < denominator));
  if (next.has(cell)) next.delete(cell);
  else if (cell >= 0 && cell < denominator) next.add(cell);
  return next;
}

export function createFractionSnapshot(
  selected: ReadonlySet<number>,
  requestedDenominator: number
): FractionStripSnapshot {
  const denominator = clampDenominator(requestedDenominator);
  const validCells = new Set(
    [...selected].filter(index => Number.isInteger(index) && index >= 0 && index < denominator)
  );
  const numerator = validCells.size;
  const decimal = numerator / denominator;

  return {
    numerator,
    denominator,
    selectedCells: validCells,
    decimal,
    reading: `${numerator}/${denominator}`,
    unitFraction: `1/${denominator}`,
    summary:
      numerator === 0
        ? "点击右侧小格，亲手决定取其中几份。"
        : `把整体平均分成${denominator}份，每份是1/${denominator}，取${numerator}份就是${numerator}/${denominator}。`
  };
}

export function answersFractionQuestion(
  question: FractionQuizQuestion,
  rawValue: string
): boolean {
  const normalize = (value: string) =>
    value.trim().replace(/\s+/g, "").replace(/／/g, "/").toLocaleLowerCase("zh-CN");
  const given = normalize(rawValue);
  return question.answers.some(answer => normalize(answer) === given);
}

export function randomFraction(random: () => number = Math.random): FractionValue {
  const denominator = MIN_DENOMINATOR + Math.floor(random() * (MAX_DENOMINATOR - MIN_DENOMINATOR + 1));
  const numerator = 1 + Math.floor(random() * denominator);
  return { numerator, denominator };
}
