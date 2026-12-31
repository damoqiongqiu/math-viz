// @ts-nocheck
/** 生成题目的公共构造器。 */
import type { PracticeQuestion } from "./types.ts";
import type { PracticeRng } from "./rng.ts";

export interface QuestionOptions {
  readonly visual?: string;
  readonly hint?: string;
  readonly inputMode?: "numeric" | "decimal" | "text";
}

export function fill(
  prompt: string,
  answers: string | readonly string[],
  explain: string,
  options: QuestionOptions = {}
): PracticeQuestion {
  const list = (Array.isArray(answers) ? answers : [answers]).map(String).filter(Boolean);
  return {
    kind: "fill",
    prompt,
    answers: list,
    explain,
    inputMode: options.inputMode ?? "numeric",
    ...(options.visual ? { visual: options.visual } : {}),
    ...(options.hint ? { hint: options.hint } : {})
  };
}

export function choice(
  rng: PracticeRng,
  prompt: string,
  options: readonly string[],
  correct: string,
  explain: string,
  extras: QuestionOptions = {}
): PracticeQuestion {
  const unique = Array.from(new Set(options));
  if (!unique.includes(correct)) return fill(prompt, correct, explain, { inputMode: "text", ...extras });
  const shuffled = rng.shuffle(unique);
  return {
    kind: "choice",
    prompt,
    choices: shuffled,
    answer: correct,
    explain,
    ...(extras.visual ? { visual: extras.visual } : {}),
    ...(extras.hint ? { hint: extras.hint } : {})
  };
}

/** 反复调用 factory 生成题目，直到凑够 count 道且题干不重复（同一屏内不重复出题）。 */
export function uniqueQuestions(
  rng: PracticeRng,
  count: number,
  factory: (rng: PracticeRng, attempt: number) => PracticeQuestion | null,
  seedKey = ""
): PracticeQuestion[] {
  const out: PracticeQuestion[] = [];
  const seen = new Set<string>();
  const limit = Math.max(count * 80, 120);
  for (let attempt = 0; attempt < limit && out.length < count; attempt += 1) {
    const question = factory(rng, attempt);
    if (!question) continue;
    const key = `${question.kind}|${question.prompt}|${question.visual ?? ""}|${seedKey}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(question);
  }
  return out;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(Math.round(a * b)) / gcd(a, b);
}

/** 约分并返回最简分数文本；结果为整数时返回整数文本。 */
export function fractionText(numerator: number, denominator: number): string {
  if (denominator === 0) return "0";
  let n = numerator;
  let d = denominator;
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  n /= g;
  d /= g;
  return d === 1 ? String(n) : `${n}/${d}`;
}

export function fractionValueText(numerator: number, denominator: number): string {
  if (denominator === 0) return "";
  const g = gcd(numerator, denominator);
  const n = numerator / g;
  const d = denominator / g;
  if (d === 1) return String(n);
  return `${n}/${d}`;
}

export function pluralOptions(options: readonly string[]): string[] {
  return Array.from(new Set(options));
}

/** 把整数拆成若干份，确保所有分项之和等于 total。 */
export function splitCount(total: number, parts: number): number[] {
  const base = Math.floor(total / parts);
  const rest = total - base * parts;
  return Array.from({ length: parts }, (_, i) => base + (i < rest ? 1 : 0));
}
