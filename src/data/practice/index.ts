// @ts-nocheck
/**
 * 单元综合练习引擎：按页面 key 读取配方并确定性地生成 6 屏 × 6 题 = 36 题，带缓存。
 * 屏次结构对齐教材单元练习的「基础 → 变式 → 综合」梯度：基础巩固 3 屏、变式提升 2 屏、综合应用 1 屏，
 * 同一类练习允许连续多屏，保证题量足以覆盖本单元教学目标并形成熟练度。
 */
import type { PracticeQuestion, PracticeScreen, UnitPractice } from "./types.ts";
import { createRng } from "./rng.ts";
import { splitCount } from "./build.ts";
import { GENERATORS } from "./generators.ts";
import { PRACTICE_SPECS } from "./specs.ts";

const SCREEN_PLAN = [
  { level: 0, title: "综合练习 · 基础巩固（一）", intro: "先算一算、填一填，把本单元最基础的方法练熟；每题做完立刻核对。" },
  { level: 0, title: "综合练习 · 基础巩固（二）", intro: "基础题再练一组：看清运算符号和单位，争取一遍做对。" },
  { level: 0, title: "综合练习 · 基础巩固（三）", intro: "继续巩固本单元的核心方法，把口算和基本判断练到熟练。" },
  { level: 1, title: "综合练习 · 变式提升（一）", intro: "换一种问法再练一遍，注意条件和问题之间的关系，做完说说你是怎么想的。" },
  { level: 1, title: "综合练习 · 变式提升（二）", intro: "变式题再来一组，遇到容易混淆的地方先画一画、圈一圈关键词。" },
  { level: 2, title: "综合练习 · 综合应用", intro: "把本单元的知识用到新情境中，认真审题、独立解答，再核对答案。" }
] as const;
const QUESTIONS_PER_SCREEN = 6;
const MAX_PASSES_PER_SCREEN = 40;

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
  for (let screenIndex = 0; screenIndex < SCREEN_PLAN.length; screenIndex += 1) {
    const plan = SCREEN_PLAN[screenIndex]!;
    const counts = splitCount(QUESTIONS_PER_SCREEN, spec.length);
    const collected: PracticeQuestion[] = [];
    for (let pass = 0; pass < MAX_PASSES_PER_SCREEN && collected.length < QUESTIONS_PER_SCREEN; pass += 1) {
      for (let i = 0; i < spec.length && collected.length < QUESTIONS_PER_SCREEN; i += 1) {
        const part = spec[i]!;
        const generator = GENERATORS[part.g];
        if (!generator) throw new Error(`未知的练习生成器：${part.g}（${key}）`);
        const need = counts[i] ?? 0;
        const batch = generator(rng, part.p ?? {}, need, plan.level);
        for (const question of batch) {
          if (collected.length >= QUESTIONS_PER_SCREEN) break;
          if (!question.prompt || !question.explain) continue;
          const k = promptKey(question);
          if (used.has(k)) continue;
          if (collected.some(q => promptKey(q) === k)) continue;
          collected.push(question);
        }
      }
    }
    if (collected.length < QUESTIONS_PER_SCREEN) {
      throw new Error(`综合练习题量不足：${key} 第 ${screenIndex + 1} 屏（${plan.title}）只生成 ${collected.length} 题`);
    }
    for (const question of collected) used.add(promptKey(question));
    screens.push({
      title: plan.title,
      intro: plan.intro,
      questions: collected.slice(0, QUESTIONS_PER_SCREEN)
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
