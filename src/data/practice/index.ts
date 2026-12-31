// @ts-nocheck
/** 单元综合练习引擎：按页面 key 读取配方并确定性地生成 3 屏 × 6 题，带缓存。 */
import type { PracticeQuestion, PracticeScreen, UnitPractice } from "./types.ts";
import { createRng } from "./rng.ts";
import { splitCount } from "./build.ts";
import { GENERATORS } from "./generators.ts";
import { PRACTICE_SPECS } from "./specs.ts";

const SCREEN_TITLES = ["综合练习 · 基础巩固", "综合练习 · 变式提升", "综合练习 · 综合应用"] as const;
const SCREEN_INTROS = [
  "先算一算、填一填，把本单元的基础方法练熟；每题做完立刻核对。",
  "换一种问法再练一遍，注意看清条件和单位，做完说说你是怎么想的。",
  "把本单元的知识用到新情境中，认真审题、独立解答，再核对答案。"
] as const;

const cache = new Map<string, UnitPractice | null>();

function promptKey(question: PracticeQuestion): string {
  return `${question.kind}|${question.prompt}|${question.visual ?? ""}`;
}

function buildPractice(key: string): UnitPractice | null {
  const spec = PRACTICE_SPECS[key];
  if (!spec || spec.length === 0) return null;
  const rng = createRng(`unit-practice:${key}`);
  const used = new Set<string>();
  const screens: PracticeScreen[] = [];
  for (let level = 0; level < 3; level += 1) {
    const counts = splitCount(6, spec.length);
    const collected: PracticeQuestion[] = [];
    for (let pass = 0; pass < 16 && collected.length < 6; pass += 1) {
      for (let i = 0; i < spec.length && collected.length < 6; i += 1) {
        const part = spec[i]!;
        const generator = GENERATORS[part.g];
        if (!generator) throw new Error(`未知的练习生成器：${part.g}（${key}）`);
        const need = counts[i] ?? 0;
        const batch = generator(rng, part.p ?? {}, need, level);
        for (const question of batch) {
          if (collected.length >= 6) break;
          if (!question.prompt || !question.explain) continue;
          const k = promptKey(question);
          if (used.has(k)) continue;
          const duplicateInLevel = collected.some(q => promptKey(q) === k);
          if (duplicateInLevel) continue;
          collected.push(question);
        }
      }
    }
    if (collected.length < 6) {
      throw new Error(`综合练习题量不足：${key} 第 ${level + 1} 屏只生成 ${collected.length} 题`);
    }
    for (const question of collected) used.add(promptKey(question));
    screens.push({
      title: SCREEN_TITLES[level]!,
      intro: SCREEN_INTROS[level]!,
      questions: collected.slice(0, 6)
    });
  }
  return { screens };
}

/** 按页面 key（如 renjiao/carry-add、sujiao/sj-gram-kg）获取综合练习；没有配方的页面返回 null。 */
export function getUnitPractice(key: string): UnitPractice | null {
  if (cache.has(key)) return cache.get(key) ?? null;
  let result: UnitPractice | null = null;
  try {
    result = buildPractice(key);
  } catch (error) {
    // 生成失败不应让课程页崩溃：返回 null 并在控制台留痕，由测试与回归拦截。
    console.error(error);
    result = null;
  }
  cache.set(key, result);
  return result;
}

export function listPracticeKeys(): string[] {
  return Object.keys(PRACTICE_SPECS).sort();
}
