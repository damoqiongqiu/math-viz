// @ts-nocheck
/**
 * 期中 / 期末在线试卷：严格按人教版 / 苏教版 1–6 年级上下册（24 册）的教材目录范围出题，
 * 每册生成期中（前 midUnits 个单元）与期末（全册）各 1 套，共 48 套；
 * 试卷结构对齐近两年（2024—2025 / 2025—2026 学年）各地小学期中期末试卷：
 * 一、填空题 8×2；二、判断题 5×2；三、选择题 6×2；四、计算题 6×4；五、操作与探究 2×4；六、解决问题 5×6，满分 100 分。
 */
import type { PracticeQuestion } from "./types.ts";
import type { PracticeRng } from "./rng.ts";
import { createRng, fmtDecimal } from "./rng.ts";
import { GENERATORS } from "./generators.ts";
import { PRACTICE_SPECS } from "./specs.ts";
import { countUnitExamPapersByEdition, EXAM_ID_PATTERN, EXAM_VOLUMES, listExamVolumesByEdition, UNIT_TEST_EDITIONS } from "./exam-scopes.ts";
import { getRegionalPaper, regionalAreaLabel } from "./regional-papers.ts";
import type { RegionalPaper } from "./regional-papers.ts";
import type { ExamEdition, ExamVolume } from "./exam-scopes.ts";

export type ExamTerm = "mid" | "final" | "unit";

function volumePhase(term: ExamTerm): "mid" | "final" {
  return term === "mid" ? "mid" : "final";
}

export interface ExamQuestion extends PracticeQuestion {
  readonly id: string;
  readonly number: number;
  readonly points: number;
}

export interface ExamSection {
  readonly id: string;
  readonly title: string;
  readonly instruction: string;
  readonly pointsPerQuestion: number;
  readonly questions: readonly ExamQuestion[];
}

export interface ExamPaper {
  readonly id: string;
  readonly edition: ExamEdition;
  readonly editionLabel: string;
  readonly grade: string;
  readonly volume: string;
  readonly book: string;
  readonly term: ExamTerm;
  readonly termLabel: string;
  /** 单元测试卷的教材单元序号（从 1 开始）与单元名；期中/期末卷为 undefined。 */
  readonly unitIndex?: number;
  readonly unitName?: string;
  readonly title: string;
  readonly subtitle: string;
  readonly yearLabel: string;
  readonly duration: number;
  readonly totalPoints: number;
  readonly scopeUnits: readonly string[];
  readonly scopeSummary: string;
  readonly sections: readonly ExamSection[];
  /** 地区真题库仿真卷保留的原卷出处信息（普通日期/单元卷无此字段）。 */
  readonly origin?: {
    readonly title: string;
    readonly source: string;
    readonly sourcePath?: string;
    readonly region: string;
    readonly year: string;
  };
}

interface Candidate {
  readonly q: PracticeQuestion;
  readonly gen: string;
  readonly key: string;
  readonly level: number;
}

interface ExamVariant {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly yearLabel: string;
  readonly year: string;
  readonly termLabel: string;
  readonly origin: NonNullable<ExamPaper["origin"]>;
}

interface ExamSpec {
  readonly edition: ExamEdition;
  readonly term: ExamTerm;
  readonly v: ExamVolume;
  readonly unitIndex?: number;
  readonly variant?: ExamVariant;
}

const GRADE_NUMBER: Record<string, number> = { 一年级: 1, 二年级: 2, 三年级: 3, 四年级: 4, 五年级: 5, 六年级: 6 };
const VOLUME_KEY: Record<string, string> = { 上册: "shang", 下册: "xia" };
const TERM_LABEL: Record<"mid" | "final", string> = { mid: "期中检测卷", final: "期末检测卷" };
const YEAR_LABEL = "2025—2026 学年";

const CALC_GENS = new Set([
  "addSub", "multTable", "bigMultDiv", "mixedOps", "operationLaws", "algebra", "fractions",
  "decimals", "percentages", "negativeMath", "parityMath", "factorMultiple"
]);
const OP_GENS = new Set([
  "areaPerimeter", "angles", "shapes", "triangleQuad", "circleMath", "solidMath", "positionMath",
  "motionMath", "observeMath", "unitConvert", "timeDate", "moneyMath", "dataInterpret", "patterns", "probabilityMath"
]);
const APP_GENS = new Set([
  "wordProblems", "chickenRabbit", "plantTree", "optimize", "phoneCall", "setVenn", "combinations",
  "reasoning", "pigeonhole", "algebra", "percentages", "ratioProportion", "areaPerimeter", "unitConvert",
  "timeDate", "moneyMath", "dataInterpret"
]);

function promptKey(q: PracticeQuestion): string {
  return `${q.prompt}|${q.visual ?? ""}`;
}

function templateSignature(gen: string, q: PracticeQuestion): string {
  return `${gen}|${q.prompt.replace(/\d+(?:\.\d+)?/g, "#").replace(/\s+/g, "")}`;
}

function cleanQuestion(q: PracticeQuestion): boolean {
  const text = [q.prompt, q.visual ?? "", ...(q.choices ?? []), ...(q.answers ?? []), q.answer ?? "", q.explain].join(" ");
  if (!q.prompt?.trim() || !q.explain?.trim()) return false;
  if (/undefined|NaN|\[object|"略"/.test(text)) return false;
  if (q.kind === "choice") {
    return Array.isArray(q.choices) && q.choices.length >= 2 && !!q.answer && q.choices.includes(q.answer);
  }
  return Array.isArray(q.answers) && q.answers.length > 0 && q.answers.every(a => String(a).trim().length > 0);
}

function isPureCalc(q: PracticeQuestion, gen: string): boolean {
  if (q.kind !== "fill") return false;
  const prompt = q.prompt.replace(/\s+/g, "");
  if (/^(算一算|想一想|解方程|直接写得数)/.test(prompt)) return true;
  if (!CALC_GENS.has(gen)) return false;
  if (/等于多少|得多少|化简|化成|约分|比值|最大公因数|最小公倍数|和是|积是/.test(prompt)) return true;
  if (/[0-9]/.test(prompt) && /[＋+－\-×÷\/]/.test(prompt) && !/多少元|多少米|多少厘米|多少千克|多少克|多少人|多少本|每|一共|还剩|买|租|栽|存|税|折/.test(prompt)) return true;
  if (/^\|?[-−]?\d+\|?[＝=]/.test(prompt)) return true;
  return false;
}

function isOperation(q: PracticeQuestion, gen: string): boolean {
  if (!OP_GENS.has(gen)) return false;
  if (q.kind === "fill" && q.prompt.length > 46 && /多少/.test(q.prompt)) return false;
  return true;
}

function isApplication(q: PracticeQuestion, gen: string): boolean {
  const prompt = q.prompt.replace(/\s+/g, "");
  if (/^(算一算|想一想|比较大小|在○里填|在括号里填上合适|找规律填数|按顺序填数|数一数|解方程|判断|按.+的顺序重复排列)/.test(prompt)) return false;
  if (isPureCalc(q, gen)) return false;
  if (q.visual && /●|▲|■|★/.test(q.visual)) return false;
  const appWords = /(多少(?:元|角|分|米|厘米|分米|毫米|千米|千克|克|吨|人|个|本|支|朵|页|天|小时|分钟|秒|升|平方米|公顷|平方厘米|袋|件|组|块|只|辆|棵)|还剩|一共|每个|每盒|每箱|每本|每支|每千克|每米|买|卖|借|存|租|栽|鸡|兔|小组|班级|同学|图书角|原价|现价|打折|利率|税率|平均|分给|长方形|正方形|三角形|平行四边形|梯形|圆柱|圆锥|比例尺|放大|缩小|行驶|速度|路程|小明|小红|小华|小刚|爸爸|妈妈|学校|果园|菜地|花坛)/;
  if (gen === "wordProblems") return true;
  if (APP_GENS.has(gen) && appWords.test(prompt)) return true;
  if (["addSub", "multTable", "bigMultDiv", "mixedOps", "decimals", "fractions"].includes(gen) && prompt.length >= 14 && appWords.test(prompt)) return true;
  return false;
}

function answerNumber(value: string): number | null {
  const s = value.trim();
  if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)) {
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function parseFraction(value: string): [number, number] | null {
  const m = value.trim().match(/^(-?\d+)\/(\d+)$/);
  if (!m) return null;
  const n = Number(m[1]);
  const d = Number(m[2]);
  if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
  return [n, d];
}

function formatLike(value: number, original: string): string {
  if (original.includes(".")) {
    const places = Math.min(3, original.split(".")[1].length);
    return fmtDecimal(value, places);
  }
  return String(Math.round(value));
}

/** 由填空题改造为选择题：数值/分数/比答案自动配 3 个干扰项。 */
function toChoice(q: PracticeQuestion, rng: PracticeRng): PracticeQuestion | null {
  if (q.kind !== "fill" || !q.answers?.length) return null;
  const answer = q.answers[0];
  const distractors: string[] = [];
  const num = answerNumber(answer);
  if (num !== null) {
    if (Number.isInteger(num)) {
      const raw = [num + 1, num - 1, num + 2, num - 2, num + 10, num - 10, num * 2, Math.round(num / 2)];
      for (const v of raw) if (v !== num && (num < 0 || v >= 0)) distractors.push(String(v));
    } else {
      const places = Math.min(3, answer.split(".")[1]?.length ?? 1);
      const step = 1 / 10 ** Math.min(2, places);
      for (const v of [num + step, num - step, num + step * 5, num * 10, num / 10]) {
        if (Math.abs(v - num) > 1e-9) distractors.push(fmtDecimal(v, places));
      }
    }
  }
  const frac = parseFraction(answer);
  if (frac) {
    const [n, d] = frac;
    for (const cand of [`${d}/${n}`, `${n + 1}/${d}`, `${n}/${d + 1}`, `${Math.max(1, n - 1)}/${d}`, `${n}/${Math.max(1, d - 1)}`]) {
      if (cand !== answer && !cand.includes("/0") && cand !== `${n}/${d}`) distractors.push(cand);
    }
  }
  if (/^\d+:\d+$/.test(answer)) {
    const [a, b] = answer.split(":").map(Number);
    for (const cand of [`${b}:${a}`, `${a + 1}:${b}`, `${a}:${b + 1}`, `${a * 2}:${b}`]) if (cand !== answer) distractors.push(cand);
  }
  const unique = Array.from(new Set(distractors.filter(d => d !== answer && d !== "")));
  if (unique.length < 3) return null;
  const options = rng.shuffle(unique).slice(0, 3);
  const choices = rng.shuffle([answer, ...options]);
  return { ...q, kind: "choice", choices, answer, answers: undefined };
}

/** 由填空题改造为判断题：随机保留正确说法或改成错误说法。 */
function toJudge(q: PracticeQuestion, rng: PracticeRng, wantTrue: boolean): PracticeQuestion | null {
  if (q.kind !== "fill" || !q.answers?.length) return null;
  if ((q.prompt.match(/（\s*）/g) ?? []).length !== 1) return null;
  if (/先填|填“|填最简|填写|填数字|填空|找规律|简便|简算|根据|分配律|交换律|结合律|按顺序|解比例/.test(q.prompt)) return null;
  if (/几？|是多少？|多少[?？]/.test(q.prompt.replace(/（\s*）/g, ""))) return null;
  const answer = q.answers[0];
  const num = answerNumber(answer);
  const frac = parseFraction(answer);
  if (num === null && !frac) return null;
  let shown = answer;
  if (!wantTrue) {
    if (num !== null) {
      const candidates = Number.isInteger(num) ? [num + 1, num - 1, num + 2, num - 2, num + 10] : [num + 1, num - 1, num + 0.1, num - 0.1];
      const wrong = candidates.filter(v => Math.abs(v - num) > 1e-9 && (num < 0 || v >= 0));
      if (!wrong.length) return null;
      shown = formatLike(rng.pick(wrong), answer);
    } else if (frac) {
      const [n, d] = frac;
      shown = rng.pick([`${n + 1}/${d}`, `${n}/${d + 1}`, `${d}/${n}`]);
      if (shown === answer) return null;
    }
  }
  const statement = q.prompt
    .replace(/（\s*）/g, shown)
    .replace(/^(算一算|想一想|解方程)[:：]?\s*/, "")
    .replace(/，?括号里填几？?/g, "")
    .replace(/，?横线上应该填几？?/g, "")
    .replace(/，?请填.*$/, "")
    .replace(/[。；;]\s*$/, "")
    .trim();
  if (!statement || statement.length > 72 || statement.includes("（")) return null;
  const prompt = `判断对错：${statement}。（对的选“对”，错的选“错”）`;
  const judgeAnswer = wantTrue ? "对" : "错";
  const baseExplain = q.explain.replace(/，?括号里填\s*[^，。；;]+/g, "").replace(/^\s*[，。；;]/, "").trim();
  const explain = wantTrue
    ? `${baseExplain} 所以题中说法正确。`
    : `${baseExplain} 正确答案是 ${answer}，题中说法错误。`;
  return {
    kind: "choice",
    prompt,
    choices: ["对", "错"],
    answer: judgeAnswer,
    explain,
    ...(q.hint ? { hint: q.hint } : {})
  };
}

/** 选择题改造成判断题（题型单一的单元如「认识图形（二）」没有填空题源时用；陈述为正确结论或替换为错误选项）。 */
function choiceToJudge(q: PracticeQuestion, rng: PracticeRng, wantTrue: boolean): PracticeQuestion | null {
  if (q.kind !== "choice" || !q.answer || !q.choices?.length) return null;
  if ((q.prompt.match(/（\s*）/g) ?? []).length !== 1) return null;
  const answer = q.answer;
  let shown = answer;
  if (!wantTrue) {
    const wrong = q.choices.filter(item => item !== answer);
    if (!wrong.length) return null;
    shown = rng.pick(wrong);
    if (shown === answer) return null;
  }
  const statement = q.prompt
    .replace(/（\s*）/g, shown)
    .replace(/[。；;]\s*$/, "")
    .trim();
  if (!statement || statement.length > 72) return null;
  const baseExplain = q.explain.replace(/[。；;]\s*$/, "").trim();
  const explain = wantTrue ? `${baseExplain}。所以题中说法正确。` : `${baseExplain}。正确答案是 ${answer}，题中说法错误。`;
  return {
    kind: "choice",
    prompt: `判断对错：${statement}。（对的选“对”，错的选“错”）`,
    choices: ["对", "错"],
    answer: wantTrue ? "对" : "错",
    explain,
    ...(q.hint ? { hint: q.hint } : {})
  };
}

function supplementParams(gradeNum: number, volume: string, term: ExamTerm): Array<{ g: string; p: Record<string, any> }> {
  const isUpper = volume === "上册";
  if (gradeNum === 1) {
    const max = isUpper ? (term === "mid" ? 10 : 20) : 100;
    return [{ g: "wordProblems", p: { mode: "addsub", max } }];
  }
  if (gradeNum === 2) {
    if (isUpper) {
      return [
        { g: "wordProblems", p: { mode: "addsub", max: 100 } },
        { g: "multTable", p: { tables: [2, 9], mode: "mult", bMax: 9 } }
      ];
    }
    return [
      { g: "wordProblems", p: { mode: "multdiv", max: 100 } },
      { g: "wordProblems", p: { mode: "twoStep" } }
    ];
  }
  return [{ g: "wordProblems", p: { mode: "twoStep" } }];
}

function buildCandidatePool(spec: ExamSpec, rng: PracticeRng): { candidates: Candidate[]; scopeKeys: string[]; scopeUnits: string[] } {
  const { v, term } = spec;
  const units = term === "unit"
    ? [v.units[(spec.unitIndex ?? 1) - 1]].filter(Boolean) as ExamVolume["units"][number][]
    : term === "mid"
      ? v.units.slice(0, v.midUnits)
      : v.units.slice();
  const scopeUnits = units.map(u => u.name);
  const scopeKeys = units.flatMap(u => u.keys);
  const seen = new Set<string>();
  const candidates: Candidate[] = [];
  const push = (q: PracticeQuestion, gen: string, key: string, level: number) => {
    if (!cleanQuestion(q)) return;
    const k = promptKey(q);
    if (seen.has(k)) return;
    seen.add(k);
    candidates.push({ q, gen, key, level });
  };
  for (const key of scopeKeys) {
    const parts = PRACTICE_SPECS[key] ?? [];
    for (const level of [0, 1, 2]) {
      for (const part of parts) {
        const generator = GENERATORS[part.g];
        if (!generator) continue;
        const batch = generator(rng, part.p ?? {}, 5, level);
        for (const q of batch) push(q, part.g, key, level);
      }
    }
  }
  for (const extra of supplementParams(GRADE_NUMBER[v.grade] ?? 3, v.volume, volumePhase(term))) {
    const generator = GENERATORS[extra.g];
    if (!generator) continue;
    for (const level of [0, 1, 2]) {
      const batch = generator(rng, extra.p, 8, level);
      for (const q of batch) push(q, extra.g, "__supp__", level);
    }
  }
  return { candidates, scopeKeys, scopeUnits };
}

function pickDiverse(
  candidates: Candidate[],
  count: number,
  used: Set<string>,
  predicate: (c: Candidate) => boolean,
  unitOrder: string[],
  rng: PracticeRng,
  maxPerGroup = Number.POSITIVE_INFINITY
): Candidate[] {
  const groups = new Map<string, Candidate[]>();
  for (const c of candidates) {
    if (used.has(promptKey(c.q))) continue;
    if (!predicate(c)) continue;
    const g = templateSignature(c.gen, c.q);
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g)!.push(c);
  }
  const orderedGroups = rng.shuffle(
    Array.from(groups.entries()).map(([key, arr]) => ({ key, arr: rng.shuffle(arr), picked: 0 }))
  );
  const out: Candidate[] = [];
  let guard = 0;
  while (out.length < count && guard < count * 20) {
    guard += 1;
    let progressed = false;
    for (const group of orderedGroups) {
      if (out.length >= count) break;
      if (group.picked >= maxPerGroup) continue;
      while (group.arr.length) {
        const c = group.arr.shift()!;
        if (used.has(promptKey(c.q))) continue;
        out.push(c);
        group.picked += 1;
        progressed = true;
        break;
      }
    }
    if (!progressed) break;
  }
  return out;
}

function sectionMeta(sectionId: string, questions: PracticeQuestion[], points: number, startNumber: number): ExamSection {
  const META: Record<string, { title: string; instruction: string }> = {
    fill: { title: "一、填空题", instruction: "认真读题，把答案填在括号里（每题 2 分，共 16 分）。" },
    judge: { title: "二、判断题", instruction: "判断下面说法是否正确，对的选“对”，错的选“错”（每题 2 分，共 10 分）。" },
    choice: { title: "三、选择题", instruction: "反复比较，选出最合适的答案（每题 2 分，共 12 分）。" },
    calc: { title: "四、计算题", instruction: "看清运算符号，认真计算，直接填写得数（每题 4 分，共 24 分）。" },
    operation: { title: "五、操作与探究", instruction: "想一想、填一填，运用本册学过的图形与计量知识解决问题（每题 4 分，共 8 分）。" },
    application: { title: "六、解决问题", instruction: "认真审题，理清数量关系后再解答（每题 6 分，共 30 分）。" }
  };
  const meta = META[sectionId]!;
  return {
    id: sectionId,
    title: meta.title,
    instruction: meta.instruction,
    pointsPerQuestion: points,
    questions: questions.map((q, i) => ({ ...q, id: `${sectionId}-${startNumber + i}`, number: startNumber + i, points }))
  };
}

function buildCalcSupplement(gradeNum: number, volume: string, term: ExamTerm): Candidate[] {
  const rng = createRng(`exam-calc-supp:${gradeNum}:${volume}:${term}`);
  const items: Array<{ g: string; p: Record<string, any> }> = [];
  if (gradeNum === 1) {
    const within = volume === "上册" ? (term === "mid" ? 10 : 20) : 100;
    items.push({ g: "addSub", p: { within, aMax: Math.min(90, within - 1), bMax: Math.min(30, within - 1), op: "both", story: false } });
  } else if (gradeNum === 2) {
    items.push({ g: "addSub", p: { within: 100, aMax: 90, bMax: 90, op: "both", story: false } });
    items.push({ g: "multTable", p: { tables: [2, 9], mode: "mult", bMax: 9 } });
    if (volume === "下册") items.push({ g: "bigMultDiv", p: { op: "mult", a: [11, 99], b: [2, 9] } });
  } else if (gradeNum === 3) {
    items.push({ g: "bigMultDiv", p: { op: "mult", a: [12, 399], b: [2, 9] } });
    items.push({ g: "bigMultDiv", p: { op: "div", divisor: [2, 9], quotient: [10, 150], maxDividend: 999, exactOnly: true } });
    items.push({ g: "mixedOps", p: { max: 200, factorMax: 9, story: false } });
  } else if (gradeNum === 4) {
    items.push({ g: "bigMultDiv", p: { op: "mult", a: [11, 39], b: [11, 29] } });
    items.push({ g: "bigMultDiv", p: { op: "div", divisor: [11, 99], quotient: [8, 60], maxDividend: 9999, exactOnly: true } });
    items.push({ g: "operationLaws" });
    items.push({ g: "mixedOps", p: { max: 500, factorMax: 12, story: false } });
  } else if (gradeNum === 5) {
    items.push({ g: "decimals", p: { mode: "addsub", maxPlaces: 2 } });
    items.push({ g: "bigMultDiv", p: { op: "mult", a: [11, 99], b: [11, 39] } });
    items.push({ g: "operationLaws" });
    items.push({ g: "mixedOps", p: { max: 500, factorMax: 12, story: false } });
  } else {
    items.push({ g: "fractions", p: { mode: "addsub", maxDen: 12 } });
    items.push({ g: "fractions", p: { mode: "mul", maxDen: 9 } });
    items.push({ g: "fractions", p: { mode: "div", maxDen: 9 } });
    items.push({ g: "decimals", p: { mode: "muldiv", maxPlaces: 2 } });
    items.push({ g: "mixedOps", p: { max: 500, factorMax: 12, story: false } });
  }
  const out: Candidate[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const generator = GENERATORS[item.g];
    if (!generator) continue;
    for (const level of [0, 1, 2]) {
      const batch = generator(rng, item.p, 6, level);
      for (const q of batch) {
        if (!cleanQuestion(q) || q.kind !== "fill") continue;
        const k = promptKey(q);
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ q, gen: item.g, key: "__calc__", level });
      }
    }
  }
  return out;
}

function buildApplicationSupplement(gradeNum: number, volume: string, term: ExamTerm, seedRng: PracticeRng): Candidate[] {
  const rng = createRng(`exam-app-supp:${gradeNum}:${volume}:${term}:${seedRng.int(1, 9999)}`);
  const modes: Array<{ g: string; p: Record<string, any> }> = [];
  if (gradeNum <= 1) modes.push({ g: "wordProblems", p: { mode: "addsub", max: volume === "上册" && term === "mid" ? 10 : volume === "上册" ? 20 : 100 } });
  else if (gradeNum === 2) modes.push({ g: "wordProblems", p: { mode: volume === "上册" ? "addsub" : "multdiv", max: 100 } });
  else modes.push({ g: "wordProblems", p: { mode: "twoStep" } });
  const out: Candidate[] = [];
  const seen = new Set<string>();
  for (const item of modes) {
    const generator = GENERATORS[item.g];
    if (!generator) continue;
    for (const level of [0, 1, 2]) {
      for (const q of generator(rng, item.p, 10, level)) {
        if (!cleanQuestion(q) || q.kind !== "fill") continue;
        const k = promptKey(q);
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ q, gen: item.g, key: "__app__", level });
      }
    }
  }
  return out;
}

function buildExam(spec: ExamSpec): ExamPaper {
  const { v, term } = spec;
  const gradeNum = GRADE_NUMBER[v.grade] ?? 3;
  const bookKey = VOLUME_KEY[v.volume] ?? "shang";
  const unitIndex = term === "unit" ? spec.unitIndex ?? 1 : undefined;
  const unit = unitIndex ? v.units[unitIndex - 1] : undefined;
  if (term === "unit" && !unit) throw new Error(`缺少单元范围：${v.edition} ${v.book} 第 ${unitIndex} 单元`);
  const baseId = term === "unit" ? `${v.edition}-g${gradeNum}-${bookKey}-u${unitIndex}` : `${v.edition}-g${gradeNum}-${bookKey}-${term}`;
  const id = spec.variant?.id ?? baseId;
  const rng = createRng(`exam:${id}:${spec.variant ? spec.variant.year : "2025-2026"}`);
  const { candidates, scopeKeys, scopeUnits } = buildCandidatePool(spec, rng);
  const phase = volumePhase(term);
  const calcSupp = buildCalcSupplement(gradeNum, v.volume, phase);
  const used = new Set<string>();
  const order = [...scopeKeys, "__supp__"];
  const take = (list: Candidate[]) => { for (const c of list) used.add(promptKey(c.q)); };

  const fillCands: Candidate[] = [];
  const addFill = (extra: Candidate[]) => { fillCands.push(...extra); take(extra); };
  addFill(pickDiverse(candidates, 8 - fillCands.length, used, c => c.q.kind === "fill" && !isPureCalc(c.q, c.gen) && !isApplication(c.q, c.gen), order, rng, 2));
  if (fillCands.length < 8) addFill(pickDiverse(candidates, 8 - fillCands.length, used, c => c.q.kind === "fill" && (isPureCalc(c.q, c.gen) || !isApplication(c.q, c.gen)), order, rng, 2));
  if (fillCands.length < 8) addFill(pickDiverse(candidates, 8 - fillCands.length, used, c => c.q.kind === "fill", order, rng, 2));

  const judgeOut: PracticeQuestion[] = [];
  const judgePattern = [true, false, true, false, false];
  const judgeSeen = new Set<string>();
  const judgeGroups = new Map<string, Candidate[]>();
  for (const c of candidates) {
    if (c.q.kind !== "fill" || used.has(promptKey(c.q))) continue;
    const sig = templateSignature(c.gen, c.q);
    if (!judgeGroups.has(sig)) judgeGroups.set(sig, []);
    judgeGroups.get(sig)!.push(c);
  }
  const jg = rng.shuffle(Array.from(judgeGroups.values()));
  for (const arr of jg) {
    const shuffled = rng.shuffle(arr);
    arr.length = 0;
    arr.push(...shuffled);
  }
  const judgeBase: Candidate[] = [];
  for (let round = 0; judgeBase.length < 80; round += 1) {
    let any = false;
    for (const arr of jg) {
      if (arr[round]) { judgeBase.push(arr[round]!); any = true; }
    }
    if (!any) break;
  }
  const tryJudgeFrom = (list: Candidate[]) => {
    for (const base of list) {
      if (judgeOut.length >= 5) break;
      if (used.has(promptKey(base.q))) continue;
      const wantTrue = judgePattern[judgeOut.length]!;
      const j = toJudge(base.q, rng, wantTrue);
      if (!j || judgeSeen.has(j.prompt)) continue;
      judgeSeen.add(j.prompt);
      judgeOut.push(j);
      used.add(promptKey(base.q));
    }
  };
  tryJudgeFrom(judgeBase);
  if (judgeOut.length < 5) tryJudgeFrom(rng.shuffle(calcSupp.filter(c => !used.has(promptKey(c.q)))));

  let choiceCands = pickDiverse(candidates, 6, used, c => c.q.kind === "choice", order, rng, 2);
  take(choiceCands);
  if (choiceCands.length < 6) {
    const baseForChoice = rng.shuffle(candidates.filter(c => c.q.kind === "fill" && !used.has(promptKey(c.q))));
    for (const c of baseForChoice) {
      if (choiceCands.length >= 6) break;
      const q = toChoice(c.q, rng);
      if (!q) continue;
      choiceCands.push({ ...c, q });
      used.add(promptKey(c.q));
    }
  }
  const choiceOut = choiceCands.map(c => c.q);

  let calcCands = pickDiverse(candidates, 6, used, c => isPureCalc(c.q, c.gen), order, rng);
  take(calcCands);
  if (calcCands.length < 6) {
    const extra = pickDiverse(candidates, 6 - calcCands.length, used, c => c.q.kind === "fill" && CALC_GENS.has(c.gen), order, rng);
    calcCands = calcCands.concat(extra);
    take(extra);
  }
  if (calcCands.length < 6) {
    const supp = calcSupp.filter(c => !used.has(promptKey(c.q)) && isPureCalc(c.q, c.gen));
    const picked = pickDiverse(supp, 6 - calcCands.length, used, () => true, ["__calc__"], rng);
    calcCands = calcCands.concat(picked);
    take(picked);
  }
  const calcOut = calcCands.map(c => c.q);

  let opCands = pickDiverse(candidates, 2, used, c => isOperation(c.q, c.gen) && !isPureCalc(c.q, c.gen), order, rng);
  take(opCands);
  if (opCands.length < 2) {
    const extra = pickDiverse(candidates, 2 - opCands.length, used, c => c.q.kind === "fill" || c.q.kind === "choice", order, rng);
    opCands = opCands.concat(extra);
    take(extra);
  }
  const opOut = opCands.map(c => c.q);

  let appCands = pickDiverse(candidates, 5, used, c => isApplication(c.q, c.gen) && c.q.kind === "fill", order, rng);
  take(appCands);
  if (appCands.length < 5) {
    const supp = buildApplicationSupplement(gradeNum, v.volume, phase, rng).filter(c => !used.has(promptKey(c.q)) && c.q.kind === "fill" && isApplication(c.q, c.gen));
    const picked = pickDiverse(supp, 5 - appCands.length, used, () => true, ["__app__"], rng);
    appCands = appCands.concat(picked);
    take(picked);
  }
  const appOut = appCands.map(c => c.q);

  const counts = [fillCands.length, judgeOut.length, choiceOut.length, calcOut.length, opOut.length, appOut.length];
  const expected = [8, 5, 6, 6, 2, 5];
  if (counts.some((n, i) => n !== expected[i])) {
    throw new Error(`试卷题量不足：${id} ${counts.join("/")}`);
  }
  const sections: ExamSection[] = [
    sectionMeta("fill", fillCands.map(c => c.q), 2, 1),
    sectionMeta("judge", judgeOut, 2, 9),
    sectionMeta("choice", choiceOut, 2, 14),
    sectionMeta("calc", calcOut, 4, 20),
    sectionMeta("operation", opOut, 4, 26),
    sectionMeta("application", appOut, 6, 28)
  ];
  const variant = spec.variant;
  const duration = variant?.duration ?? (gradeNum <= 2 ? 60 : gradeNum <= 4 ? 80 : 90);
  const termLabel = variant?.termLabel ?? (term === "unit" ? `第${unitIndex}单元测试卷` : TERM_LABEL[term]);
  const title = variant?.title ?? `${v.editionLabel} ${v.grade}${v.volume} 数学${termLabel}`;
  const scopeCount = term === "mid" ? v.midUnits : v.units.length;
  const scopeSummary = term === "unit" ? `第 ${unitIndex} 单元：${scopeUnits.join("、")}` : `第 1–${scopeCount} 单元：${scopeUnits.join("、")}`;
  return {
    id,
    edition: v.edition,
    editionLabel: v.editionLabel,
    grade: v.grade,
    volume: v.volume,
    book: v.book,
    term,
    termLabel,
    ...(term === "unit" ? { unitIndex, unitName: unit!.name } : {}),
    title,
    subtitle: variant?.subtitle ?? (term === "unit"
      ? `${YEAR_LABEL} · 依据现行${v.editionLabel}教材与近两年单元检测卷题型编写`
      : `${YEAR_LABEL} · 依据现行${v.editionLabel}教材与近两年期中期末试卷题型编写`),
    yearLabel: variant?.yearLabel ?? YEAR_LABEL,
    duration,
    totalPoints: 100,
    scopeUnits,
    scopeSummary,
    sections,
    ...(variant ? { origin: variant.origin } : {})
  };
}

const regionalCache = new Map<string, ExamPaper | null>();

/** 由地区真题元数据生成同教材范围的仿真训练卷（独立随机种子，题目与原卷同范围但不复制原卷文字）。 */
export function getRegionalExamPaper(id: string): ExamPaper | null {
  if (regionalCache.has(id)) return regionalCache.get(id) ?? null;
  const entry: RegionalPaper | undefined = getRegionalPaper(id);
  if (!entry) {
    regionalCache.set(id, null);
    return null;
  }
  const v = EXAM_VOLUMES.find(item => item.edition === entry.edition && item.grade === entry.grade && item.volume === entry.volume);
  if (!v) {
    regionalCache.set(id, null);
    return null;
  }
  const area = regionalAreaLabel(entry);
  const termCn = entry.term === "mid" ? "期中" : "期末";
  let paper: ExamPaper | null = null;
  try {
    paper = buildExam({
      edition: entry.edition,
      term: entry.term,
      v,
      variant: {
        id: entry.id,
        title: `${area} ${entry.year}学年 ${entry.grade}${entry.volume} 数学${termCn}仿真训练卷`,
        subtitle: `${entry.year}学年 · 按${v.editionLabel}2024新教材同册同范围生成（仿真训练，非原卷文字）`,
        yearLabel: `${entry.year}学年`,
        year: entry.year,
        termLabel: `${termCn}仿真训练卷`,
        origin: {
          title: entry.title,
          source: entry.source,
          ...(entry.sourcePath ? { sourcePath: entry.sourcePath } : {}),
          region: area,
          year: entry.year
        }
      }
    });
  } catch (error) {
    console.error(error);
    paper = null;
  }
  regionalCache.set(id, paper);
  return paper;
}

const UNIT_DURATION_BY_GRADE: Record<string, number> = { 一年级: 40, 二年级: 40, 三年级: 45, 四年级: 45, 五年级: 50, 六年级: 50 };

/** 试卷建议时长（分钟）：期中/期末按年级 60/80/90；单元测试卷 40/45/50。 */
export function examDuration(term: ExamTerm, grade: string): number {
  const gradeNum = GRADE_NUMBER[grade] ?? 3;
  if (term === "unit") return UNIT_DURATION_BY_GRADE[grade] ?? 45;
  return gradeNum <= 2 ? 60 : gradeNum <= 4 ? 80 : 90;
}

const UNIT_SECTION_CN = ["一", "二", "三", "四", "五", "六"] as const;

/**
 * 单元测试卷：九版教材全部提供，按教材单元 1 套，每套 4 大题 20 小题、每题 5 分、满分 100 分。
 * 题目优先取自本单元所含知识点的练习配方；不足时从本册前面已学单元（unit 1..k）补充，不出超纲内容。
 */
function buildUnitExam(spec: ExamSpec): ExamPaper {
  const { v } = spec;
  const unitIndex = spec.unitIndex ?? 1;
  const unit = v.units[unitIndex - 1];
  if (!unit || !UNIT_TEST_EDITIONS.includes(v.edition)) throw new Error(`缺少单元范围：${v.edition} ${v.book} 第 ${unitIndex} 单元`);
  const gradeNum = GRADE_NUMBER[v.grade] ?? 3;
  const bookKey = VOLUME_KEY[v.volume] ?? "shang";
  const id = `${v.edition}-g${gradeNum}-${bookKey}-u${unitIndex}`;
  const rng = createRng(`unit-exam:${id}:2025-2026`);
  const unitKeys = new Set(unit.keys);
  const seen = new Set<string>();
  const candidates: Candidate[] = [];
  for (const u of v.units.slice(0, unitIndex)) {
    for (const key of u.keys) {
      const parts = PRACTICE_SPECS[key] ?? [];
      for (const level of [0, 1, 2]) {
        for (const part of parts) {
          const generator = GENERATORS[part.g];
          if (!generator) continue;
          const batch = generator(rng, part.p ?? {}, 12, level);
          for (const q of batch) {
            if (!cleanQuestion(q)) continue;
            const k = promptKey(q);
            if (seen.has(k)) continue;
            seen.add(k);
            candidates.push({ q, gen: part.g, key, level });
          }
        }
      }
    }
  }
  const unitCands = candidates.filter(c => unitKeys.has(c.key));
  const used = new Set<string>();
  const take = (list: Candidate[]) => { for (const c of list) used.add(promptKey(c.q)); };
  const pickFrom = (count: number, predicate: (c: Candidate) => boolean, maxPerGroup = 3): Candidate[] => {
    if (count <= 0) return [];
    const picked = pickDiverse(unitCands, count, used, predicate, [], rng, maxPerGroup);
    take(picked);
    if (picked.length < count) {
      const more = pickDiverse(candidates, count - picked.length, used, predicate, [], rng, maxPerGroup);
      picked.push(...more);
      take(more);
    }
    return picked;
  };

  // 一、填空题 8 题
  let fillCands = pickFrom(8, c => c.q.kind === "fill" && !isPureCalc(c.q, c.gen) && !isApplication(c.q, c.gen), 2);
  if (fillCands.length < 8) fillCands = fillCands.concat(pickFrom(8 - fillCands.length, c => c.q.kind === "fill", 2));

  // 二、判断题：由剩余填空题改造（对/错交替）
  const judgeOut: PracticeQuestion[] = [];
  const judgePattern = [true, false, true, false];
  const judgeSeen = new Set<string>();
  const tryJudgeFrom = (list: Candidate[]) => {
    for (const base of list) {
      if (judgeOut.length >= 4) break;
      if (used.has(promptKey(base.q))) continue;
      const j = toJudge(base.q, rng, judgePattern[judgeOut.length]!);
      if (!j || judgeSeen.has(j.prompt)) continue;
      judgeSeen.add(j.prompt);
      judgeOut.push(j);
      used.add(promptKey(base.q));
    }
  };
  const unitJudgeBase = unitCands.filter(c => c.q.kind === "fill" && !used.has(promptKey(c.q)));
  const priorJudgeBase = candidates.filter(c => c.q.kind === "fill" && !used.has(promptKey(c.q)));
  tryJudgeFrom(rng.shuffle(unitJudgeBase));
  if (judgeOut.length < 4) tryJudgeFrom(rng.shuffle(priorJudgeBase));
  // 题型单一的单元（如只有图形辨认选择题的「认识图形（二）」）没有填空源：用选择题改造成判断题补足。
  if (judgeOut.length < 4) {
    const choiceJudge = (list: Candidate[]) => {
      for (const base of list) {
        if (judgeOut.length >= 4) break;
        if (used.has(promptKey(base.q))) continue;
        const j = choiceToJudge(base.q, rng, judgePattern[judgeOut.length]!);
        if (!j || judgeSeen.has(j.prompt)) continue;
        judgeSeen.add(j.prompt);
        judgeOut.push(j);
        used.add(promptKey(base.q));
      }
    };
    choiceJudge(rng.shuffle(unitCands.filter(c => c.q.kind === "choice" && !used.has(promptKey(c.q)))));
    if (judgeOut.length < 4) choiceJudge(rng.shuffle(candidates.filter(c => c.q.kind === "choice" && !used.has(promptKey(c.q)))));
  }

  // 三、选择题 6 题：优先选择题，不足时把剩余填空题改造成选择题
  let choiceCands = pickFrom(6, c => c.q.kind === "choice", 2);
  if (choiceCands.length < 6) {
    const seenChoice = new Set(choiceCands.map(c => promptKey(c.q)));
    const convertChoice = (baseList: Candidate[]) => {
      for (const c of baseList) {
        if (choiceCands.length >= 6) break;
        if (c.q.kind !== "fill" || used.has(promptKey(c.q))) continue;
        const q = toChoice(c.q, rng);
        if (!q) continue;
        const k = promptKey(q);
        if (seenChoice.has(k)) continue;
        seenChoice.add(k);
        used.add(promptKey(c.q));
        choiceCands.push({ ...c, q });
      }
    };
    convertChoice(rng.shuffle(unitCands.filter(c => c.q.kind === "fill" && !used.has(promptKey(c.q)))));
    if (choiceCands.length < 6) convertChoice(rng.shuffle(candidates.filter(c => c.q.kind === "fill" && !used.has(promptKey(c.q)))));
  }

  // 四、解答与探究：剩余名额从本单元（不足时本册前面单元）补足
  const solveCount = 20 - fillCands.length - judgeOut.length - choiceCands.length;
  const solveCands = pickFrom(solveCount, () => true, 3);
  const total = fillCands.length + judgeOut.length + choiceCands.length + solveCands.length;
  if (total !== 20) throw new Error(`单元测试卷题量不足：${id} ${fillCands.length}/${judgeOut.length}/${choiceCands.length}/${solveCands.length}`);

  const defs = [
    { id: "fill", title: "填空题", instruction: (n: number) => `认真读题，把答案填在括号里（每题 5 分，共 ${n * 5} 分）。`, questions: fillCands.map(c => c.q) },
    { id: "judge", title: "判断题", instruction: (n: number) => `判断下面说法是否正确，对的选“对”，错的选“错”（每题 5 分，共 ${n * 5} 分）。`, questions: judgeOut },
    { id: "choice", title: "选择题", instruction: (n: number) => `反复比较，选出最合适的答案（每题 5 分，共 ${n * 5} 分）。`, questions: choiceCands.map(c => c.q) },
    { id: "solve", title: "解答与探究", instruction: (n: number) => `认真审题，想一想、算一算，把答案写下来（每题 5 分，共 ${n * 5} 分）。`, questions: solveCands.map(c => c.q) }
  ].filter(d => d.questions.length > 0);
  let number = 1;
  const sections: ExamSection[] = defs.map((d, index) => {
    const start = number;
    const questions = d.questions.map((q, i) => ({ ...q, id: `${d.id}-${start + i}`, number: start + i, points: 5 }));
    number += questions.length;
    return {
      id: d.id,
      title: `${UNIT_SECTION_CN[index] ?? String(index + 1)}、${d.title}`,
      instruction: d.instruction(questions.length),
      pointsPerQuestion: 5,
      questions
    };
  });
  if (number - 1 !== 20) throw new Error(`单元测试卷题号异常：${id} ${number - 1}`);
  const scopeUnits = [unit.name];
  const termLabel = `第${unitIndex}单元测试卷`;
  return {
    id,
    edition: v.edition,
    editionLabel: v.editionLabel,
    grade: v.grade,
    volume: v.volume,
    book: v.book,
    term: "unit",
    termLabel,
    unitIndex,
    unitName: unit.name,
    title: `${v.editionLabel} ${v.grade}${v.volume} 数学${termLabel}`,
    subtitle: `${YEAR_LABEL} · 依据现行${v.editionLabel}教材本单元知识点编写`,
    yearLabel: YEAR_LABEL,
    duration: examDuration("unit", v.grade),
    totalPoints: 100,
    scopeUnits,
    scopeSummary: `第 ${unitIndex} 单元：${unit.name}`,
    sections
  };
}

const cache = new Map<string, ExamPaper | null>();

export function getExamPaperById(id: string): ExamPaper | null {
  if (cache.has(id)) return cache.get(id) ?? null;
  const parts = id.match(EXAM_ID_PATTERN);
  if (!parts) return null;
  const edition = parts[1] as ExamEdition;
  const gradeNum = Number(parts[2]);
  const volume = parts[3] === "shang" ? "上册" : "下册";
  const unitIndex = parts[5] ? Number(parts[5]) : undefined;
  const term: ExamTerm = unitIndex ? "unit" : (parts[4] as ExamTerm);
  const v = EXAM_VOLUMES.find(item => item.edition === edition && GRADE_NUMBER[item.grade] === gradeNum && item.volume === volume);
  if (!v) return null;
  if (term === "unit") {
    if (!UNIT_TEST_EDITIONS.includes(edition)) return null;
    if (!unitIndex || unitIndex < 1 || unitIndex > v.units.length) return null;
  }
  let paper: ExamPaper | null = null;
  try {
    paper = term === "unit" ? buildUnitExam({ edition, term, v, unitIndex }) : buildExam({ edition, term, v });
  } catch (error) {
    console.error(error);
    paper = null;
  }
  cache.set(id, paper);
  return paper;
}

export function getExamPaperId(edition: ExamEdition, book: string, term: ExamTerm): string | null {
  if (term === "unit") return null;
  const v = EXAM_VOLUMES.find(item => item.edition === edition && item.book === book);
  if (!v) return null;
  return `${edition}-g${GRADE_NUMBER[v.grade] ?? 3}-${VOLUME_KEY[v.volume] ?? "shang"}-${term}`;
}

/** 单元测试卷 id：九版教材按教材单元提供（1 起始）。 */
export function getUnitExamPaperId(edition: ExamEdition, book: string, unitIndex: number): string | null {
  if (!UNIT_TEST_EDITIONS.includes(edition)) return null;
  const v = EXAM_VOLUMES.find(item => item.edition === edition && item.book === book);
  if (!v) return null;
  if (!Number.isInteger(unitIndex) || unitIndex < 1 || unitIndex > v.units.length) return null;
  return `${edition}-g${GRADE_NUMBER[v.grade] ?? 3}-${VOLUME_KEY[v.volume] ?? "shang"}-u${unitIndex}`;
}

export function getUnitExamPaper(edition: ExamEdition, book: string, unitIndex: number): ExamPaper | null {
  const id = getUnitExamPaperId(edition, book, unitIndex);
  return id ? getExamPaperById(id) : null;
}

/** 该版本单元测试卷总数（每册每单元 1 套）。 */
export function countUnitExamPapers(edition: ExamEdition): number {
  return countUnitExamPapersByEdition(edition);
}

export function getExamPaper(edition: ExamEdition, book: string, term: ExamTerm): ExamPaper | null {
  const id = getExamPaperId(edition, book, term);
  return id ? getExamPaperById(id) : null;
}

export function listExamVolumes(edition: ExamEdition): readonly ExamVolume[] {
  return listExamVolumesByEdition(edition);
}

export function listExamPapers(edition: ExamEdition): ExamPaper[] {
  const out: ExamPaper[] = [];
  for (const v of listExamVolumes(edition)) {
    for (const term of ["mid", "final"] as const) {
      const paper = getExamPaper(edition, v.book, term);
      if (paper) out.push(paper);
    }
    if (UNIT_TEST_EDITIONS.includes(edition)) {
      for (let i = 1; i <= v.units.length; i += 1) {
        const paper = getUnitExamPaper(edition, v.book, i);
        if (paper) out.push(paper);
      }
    }
  }
  return out;
}

export function listExamIds(): string[] {
  const ids: string[] = [];
  for (const v of EXAM_VOLUMES) {
    const gradeNum = GRADE_NUMBER[v.grade] ?? 3;
    const volKey = VOLUME_KEY[v.volume] ?? "shang";
    ids.push(`${v.edition}-g${gradeNum}-${volKey}-mid`, `${v.edition}-g${gradeNum}-${volKey}-final`);
    if (UNIT_TEST_EDITIONS.includes(v.edition)) {
      for (let i = 1; i <= v.units.length; i += 1) {
        ids.push(`${v.edition}-g${gradeNum}-${volKey}-u${i}`);
      }
    }
  }
  return ids;
}
