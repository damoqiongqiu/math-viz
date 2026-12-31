/** 综合练习答案判定：纯函数，供 React 组件与 Node 测试共用。 */
import type { PracticeQuestion } from "./types.ts";

export function normalizePracticeText(value: string): string {
  return value
    .trim()
    .replace(/[\uFF10-\uFF19]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[\uFF0F]/g, "/")
    .replace(/[\uFF0E]/g, ".")
    .replace(/[\uFF1A]/g, ":")
    .replace(/[\uFF0B]/g, "+")
    .replace(/[\uFF0D]/g, "-")
    .replace(/[\uFF1C]/g, "<")
    .replace(/[\uFF1E]/g, ">")
    .replace(/[\uFF1D]/g, "=")
    .replace(/\s+/g, "")
    .toLocaleLowerCase("zh-CN");
}

function parseNumber(value: string): number | null {
  if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseFraction(value: string): { numerator: number; denominator: number } | null {
  const match = value.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (match) {
    const numerator = Number(match[1]);
    const denominator = Number(match[2]);
    if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return null;
    return { numerator, denominator };
  }
  const numeric = parseNumber(value);
  if (numeric !== null) return { numerator: numeric, denominator: 1 };
  return null;
}

function equalValue(given: string, expected: string): boolean {
  if (given === expected) return true;
  const givenNumber = parseNumber(given);
  const expectedNumber = parseNumber(expected);
  if (givenNumber !== null && expectedNumber !== null) {
    return Math.abs(givenNumber - expectedNumber) <= 1e-6;
  }
  const a = parseFraction(given);
  const b = parseFraction(expected);
  if (a && b) return Math.abs(a.numerator * b.denominator - b.numerator * a.denominator) < 1e-9;
  return false;
}

export function practiceAnswerMatches(question: PracticeQuestion, raw: string): boolean {
  const given = normalizePracticeText(raw);
  if (!given) return false;
  if (question.kind === "choice") {
    return question.answer !== undefined && given === normalizePracticeText(question.answer);
  }
  const accepted = question.answers ?? [];
  return accepted.some(answer => equalValue(given, normalizePracticeText(answer)));
}
