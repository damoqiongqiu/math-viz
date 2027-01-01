// @ts-nocheck
/** 分数、小数、百分数、比与比例、规律探索类综合练习生成器。 */
import type { PracticeQuestion } from "./types.ts";
import type { PracticeRng } from "./rng.ts";
import { choice, fill, fractionText, gcd, lcm, uniqueQuestions } from "./build.ts";
import { fmtDecimal } from "./rng.ts";

type Gen = (rng: PracticeRng, params: any, count: number, level: number) => PracticeQuestion[];
const P = (params: any) => params ?? {};

function reducedPair(rng: PracticeRng, maxDen: number, minDen = 2, allowImproper = false): [number, number] {
  const d = rng.int(minDen, Math.max(minDen, maxDen));
  const n = rng.int(1, allowImproper ? Math.max(d, d + 2) : d - 1);
  const g = gcd(n, d);
  return [n / g, d / g];
}

export const fractions: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "concept";
  const maxDen = p.maxDen ?? 12;
  return uniqueQuestions(rng, count, () => {
    const pickMode = rngMode(mode, rng, level);
    const [n, d] = reducedPair(rng, maxDen);
    if (pickMode === "concept") {
      const kind = rng.int(0, 6);
      if (kind === 0) {
        const den = rng.int(2, Math.max(3, Math.min(maxDen, 10)));
        return fill(`把一个蛋糕平均分成 ${den} 份，其中 1 份是这个蛋糕的（ ）。`, `1/${den}`, `平均分成 ${den} 份，每份就是它的 1/${den}。`, { inputMode: "text", hint: "分母表示平均分成的份数，分子表示取的份数。" });
      }
      if (kind === 1) {
        const num = rng.int(1, d - 1);
        return fill(`把一个圆平均分成 ${d} 份，涂色部分占 ${num} 份。涂色部分是这个圆的（ ）。`, fractionText(num, d), `平均分成 ${d} 份，取 ${num} 份，就是 ${num}/${d}${fractionText(num, d) !== `${num}/${d}` ? `，约分后是 ${fractionText(num, d)}` : ""}。`, { inputMode: "text" });
      }
      if (kind === 2) return fill(`分数 ${n}/${d} 的分子是几？`, String(n), `分数线上面的数是分子，${n}/${d} 的分子是 ${n}。`);
      if (kind === 3) return fill(`分数 ${n}/${d} 的分母是几？`, String(d), `分数线下面的数是分母，${n}/${d} 的分母是 ${d}。`);
      if (kind === 4) return fill(`${n}/${d} 里面有（ ）个 1/${d}。`, String(n), `${n}/${d} 表示有 ${n} 个 1/${d}。`);
      if (kind === 5) {
        const den = rng.int(2, 9);
        const num = rng.int(1, den - 1);
        const opts = [`${num}/${den}`, `${den}/${num}`, `${num}/${den + 1}`];
        return choice(rng, `把一条线段平均分成 ${den} 份，取其中的 ${num} 份，用分数表示是（ ）。`, opts, `${num}/${den}`, `平均分成 ${den} 份作分母，取 ${num} 份作分子，是 ${num}/${den}。`);
      }
      const total = rng.int(2, 9);
      const parts = rng.int(2, 9);
      return fill(`把 ${total} 个苹果平均分给 ${parts} 个小朋友，每人分得这些苹果的（ ）。`, `1/${parts}`, `把 ${total} 个苹果看作单位“1”，平均分成 ${parts} 份，每份是 1/${parts}。`, { inputMode: "text" });
    }
    if (pickMode === "compare") {
      let [a, b] = reducedPair(rng, maxDen);
      let [c, e] = reducedPair(rng, maxDen);
      if (level === 0) {
        const den = rng.int(2, Math.max(3, Math.min(maxDen, 12)));
        b = den;
        e = den;
        a = rng.int(1, den - 1);
        c = rng.int(1, den - 1);
      } else if (level === 1) {
        const base = rng.int(2, 5);
        b = base;
        a = rng.int(1, base - 1);
        e = base * rng.int(2, 3);
        c = rng.int(1, e - 1);
      }
      if (a === c && b === e) return null;
      const left = a * e;
      const right = c * b;
      const op = left > right ? "＞" : left < right ? "＜" : "＝";
      return choice(rng, `比较大小：${a}/${b} ○ ${c}/${e}，○里应填（ ）。`, ["＞", "＜", "＝"], op, `${b === e ? `分母相同，分子大的分数大：${a} 和 ${c} 比较` : "先通分或交叉相乘比较"}，${a}/${b} ${op} ${c}/${e}。`);
    }
    if (pickMode === "equiv") {
      if (rng.chance(0.5)) {
        const k = rng.int(2, 6);
        return fill(`分数的基本性质：${n}/${d} ＝ （ ）/${d * k}`, String(n * k), `分子和分母同时乘 ${k}：${n}×${k}＝${n * k}，${d}×${k}＝${d * k}。`);
      }
      const k = rng.int(2, 6);
      const rawN = n * k;
      const rawD = d * k;
      return fill(`把 ${rawN}/${rawD} 约分成最简分数是（ ）。`, fractionText(n, d), `分子分母同时除以最大公因数 ${k}，得 ${fractionText(n, d)}。`, { inputMode: "text" });
    }
    if (pickMode === "addsub") {
      if (level === 0) {
        const den = rng.int(3, Math.max(4, Math.min(maxDen, 12)));
        const a = rng.int(1, den - 1);
        const b = rng.int(1, den - a);
        const plus = rng.chance(0.6);
        if (!plus) {
          if (a <= b) return null;
          return fill(`算一算：${a}/${den} － ${b}/${den} ＝（ ）`, fractionText(a - b, den), `同分母分数相减，分母不变，分子相减：${a}－${b}＝${a - b}，得 ${fractionText(a - b, den)}。`, { inputMode: "text" });
        }
        return fill(`算一算：${a}/${den} ＋ ${b}/${den} ＝（ ）`, fractionText(a + b, den), `同分母分数相加，分母不变，分子相加：${a}＋${b}＝${a + b}，得 ${fractionText(a + b, den)}。`, { inputMode: "text" });
      }
      if (level === 1) {
        const base = rng.int(2, 5);
        const d1 = base;
        const d2 = base * rng.int(2, 3);
        if (lcm(d1, d2) > 30) return null;
        const n1 = rng.int(1, d1 - 1);
        const n2 = rng.int(1, d2 - 1);
        const plus = rng.chance(0.65);
        if (plus) {
          const num = n1 * (d2 / d1) + n2;
          return fill(`算一算：${n1}/${d1} ＋ ${n2}/${d2} ＝（ ）`, fractionText(num, d2), `通分成分母 ${d2}：${n1}/${d1}＝${n1 * (d2 / d1)}/${d2}，再相加得 ${fractionText(num, d2)}。`, { inputMode: "text" });
        }
        const leftN = n1 * (d2 / d1);
        if (leftN <= n2) return null;
        return fill(`算一算：${n1}/${d1} － ${n2}/${d2} ＝（ ）`, fractionText(leftN - n2, d2), `通分成分母 ${d2}：${n1}/${d1}＝${leftN}/${d2}，${leftN}/${d2}－${n2}/${d2}＝${fractionText(leftN - n2, d2)}。`, { inputMode: "text" });
      }
      const d1 = rng.int(2, 6);
      const d2 = rng.int(2, 6);
      if (d1 === d2) return null;
      const den = lcm(d1, d2);
      if (den > 30) return null;
      const n1 = rng.int(1, d1 - 1);
      const n2 = rng.int(1, d2 - 1);
      const plus = rng.chance(0.5);
      if (plus) {
        const num = n1 * (den / d1) + n2 * (den / d2);
        return fill(`算一算：${n1}/${d1} ＋ ${n2}/${d2} ＝（ ）`, fractionText(num, den), `通分成分母 ${den}，相加得 ${fractionText(num, den)}。`, { inputMode: "text" });
      }
      const a = n1 * (den / d1);
      const b = n2 * (den / d2);
      if (a <= b) {
        const num = b - a;
        return fill(`算一算：${n2}/${d2} － ${n1}/${d1} ＝（ ）`, fractionText(num, den), `通分成分母 ${den}，相减得 ${fractionText(num, den)}。`, { inputMode: "text" });
      }
      return fill(`算一算：${n1}/${d1} － ${n2}/${d2} ＝（ ）`, fractionText(a - b, den), `通分成分母 ${den}，相减得 ${fractionText(a - b, den)}。`, { inputMode: "text" });
    }
    // mul / div
    const wantDiv = pickMode === "div" || pickMode === "muldiv" || p.op === "div";
    const kind = rng.int(0, 2);
    if (kind === 0) {
      const c = rng.int(2, 9);
      if (wantDiv) return fill(`算一算：${n}/${d} ÷ ${c} ＝（ ）`, fractionText(n, d * c), `除以一个整数，等于乘它的倒数：${n}/${d}×1/${c}＝${fractionText(n, d * c)}。`, { inputMode: "text" });
      return fill(`算一算：${n}/${d} × ${c} ＝（ ）`, fractionText(n * c, d), `分数乘整数，分子乘整数，分母不变：${n * c}/${d}，约分得 ${fractionText(n * c, d)}。`, { inputMode: "text" });
    }
    if (kind === 1) {
      const [n2, d2] = reducedPair(rng, Math.min(maxDen, 9));
      if (wantDiv) return fill(`算一算：${n}/${d} ÷ ${n2}/${d2} ＝（ ）`, fractionText(n * d2, d * n2), `除以一个分数，等于乘它的倒数：${n}/${d}×${d2}/${n2}＝${fractionText(n * d2, d * n2)}。`, { inputMode: "text" });
      return fill(`算一算：${n}/${d} × ${n2}/${d2} ＝（ ）`, fractionText(n * n2, d * d2), `分子乘分子，分母乘分母：${n * n2}/${d * d2}，约分得 ${fractionText(n * n2, d * d2)}。`, { inputMode: "text" });
    }
    const c = rng.int(2, 6);
    if (wantDiv && pickMode !== "mul") return fill(`算一算：${c} ÷ ${n}/${d} ＝（ ）`, fractionText(c * d, n), `除以一个分数，等于乘它的倒数：${c}×${d}/${n}＝${fractionText(c * d, n)}。`, { inputMode: "text" });
    return fill(`算一算：${c} × ${n}/${d} ＝（ ）`, fractionText(c * n, d), `整数乘分数，用整数乘分子：${c}×${n}＝${c * n}，得 ${fractionText(c * n, d)}。`, { inputMode: "text" });
  });
};

function rngMode(mode: string, rng: PracticeRng, level: number): string {
  if (mode !== "mixed") return mode;
  const pool = level === 0 ? ["concept", "compare", "addsub"] : level === 1 ? ["compare", "equiv", "addsub", "mul"] : ["addsub", "muldiv", "equiv", "compare"];
  return rng.pick(pool);
}

export const decimals: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "concept";
  const maxPlaces = p.maxPlaces ?? 2;
  return uniqueQuestions(rng, count, () => {
    if (mode === "concept") {
      const kind = rng.int(0, 5);
      if (kind === 0) {
        const n = rng.int(11, 99);
        return fill(`0.${String(n).padStart(2, "0")} 里面有（ ）个 0.01。`, String(n), `两位小数的计数单位是 0.01，0.${String(n).padStart(2, "0")} 里有 ${n} 个 0.01。`);
      }
      if (kind === 1) {
        const n = rng.int(1, 9);
        return fill(`0.${n} 里面有（ ）个 0.1。`, String(n), `一位小数的计数单位是 0.1，0.${n} 里有 ${n} 个 0.1。`);
      }
      if (kind === 2) {
        const a = rng.int(1, 9);
        const b = rng.int(1, 99);
        const n = Number(`${a}.${String(b).padStart(2, "0")}`);
        if (rng.chance(0.5)) {
          const opts = ["个位", "十分位", "百分位"];
          return choice(rng, `${n} 中，数字 ${a} 在（ ）上。`, opts, "个位", `小数点左边第一位是个位，${n} 的个位是 ${a}。`);
        }
        return fill(`由 ${a} 个一和 ${b} 个 0.01 组成的数是（ ）。`, String(n), `${a} 个一是 ${a}，${b} 个 0.01 是 ${b / 100}，合起来是 ${n}。`, { inputMode: "decimal" });
      }
      if (kind === 3) {
        const n = rng.int(1, 9);
        const askFraction = rng.chance(0.5);
        if (askFraction) return fill(`0.${n} 写成分数是 ${n}/10，把这个小数化成分数，分母是（ ）。`, "10", `0.${n} 是十分之${n}，分母是 10。`);
        return fill(`把 ${n}/10 写成小数是（ ）。`, `0.${n}`, `${n}/10 就是十分之${n}，写成小数是 0.${n}。`, { inputMode: "decimal" });
      }
      if (kind === 4) {
        const a = rng.int(1, 9);
        const b = rng.int(1, 9);
        const c = rng.int(1, 9);
        const n = Number(`${a}.${b}${c}`);
        return fill(`${n} 保留一位小数约是（ ）。`, `${a}.${b}`, `看百分位上的 ${c}，${c >= 5 ? "向十分位进 1" : "直接舍去"}，约是 ${a}.${b}。`, { inputMode: "decimal" });
      }
      const a = rng.int(1, 9);
      const b = rng.int(1, 9);
      const c = rng.int(0, 9);
      const left = Number(`${a}.${b}`);
      const right = Number(`${a}.${c}`);
      if (left === right) return null;
      const op = left > right ? "＞" : "＜";
      return choice(rng, `比较大小：${left.toFixed(1)} ○ ${right.toFixed(1)}，○里填（ ）。`, ["＞", "＜", "＝"], op, `整数部分相同，比较十分位：${b} ${op} ${c}。`);
    }
    if (mode === "compare") {
      const places = rng.int(1, maxPlaces);
      const scale = 10 ** places;
      const a = rng.int(1, 9 * scale) / scale;
      const b = rng.int(1, 9 * scale) / scale;
      if (Math.abs(a - b) < 1e-9) return null;
      const op = a > b ? "＞" : "＜";
      return choice(rng, `比较大小：${fmtDecimal(a, places)} ○ ${fmtDecimal(b, places)}，○里应填（ ）。`, ["＞", "＜", "＝"], op, `先看整数部分，再依次比较十分位、百分位，${fmtDecimal(a, places)} ${op} ${fmtDecimal(b, places)}。`);
    }
    if (mode === "addsub") {
      const places = rng.int(1, Math.min(2, maxPlaces));
      const scale = 10 ** places;
      const aInt = rng.int(2, 9 * scale);
      const bInt = rng.int(1, aInt - 1);
      const plus = rng.chance(0.55);
      // 题面固定显示到分位/十分位，避免 2.0 被格式化成 2 后看不出是小数计算
      const leftText = (aInt / scale).toFixed(places);
      const rightText = (bInt / scale).toFixed(places);
      if (!plus) {
        const res = (aInt - bInt) / scale;
        return fill(`算一算：${leftText} － ${rightText} ＝（ ）`, fmtDecimal(res, places), `小数点对齐，相同数位相减，得 ${fmtDecimal(res, places)}。`, { inputMode: "decimal" });
      }
      const res = (aInt + bInt) / scale;
      if (res > 100) return null;
      return fill(`算一算：${leftText} ＋ ${rightText} ＝（ ）`, fmtDecimal(res, places), `小数点对齐，相同数位相加，得 ${fmtDecimal(res, places)}。`, { inputMode: "decimal" });
    }
    // muldiv
    const op = p.op ?? "both";
    const wantMul = op === "mult" ? true : op === "div" ? false : rng.chance(0.5);
    if (wantMul) {
      const style = level === 0 ? 0 : rng.int(0, 2);
      if (style === 0) {
        const places = rng.int(1, Math.min(2, maxPlaces));
        const scale = 10 ** places;
        const aInt = rng.int(scale + 1, 9 * scale);
        const b = rng.int(2, 9);
        const res = (aInt * b) / scale;
        return fill(`算一算：${fmtDecimal(aInt / scale, places)} × ${b} ＝（ ）`, fmtDecimal(res), `先按 ${aInt}×${b} 计算，再点上小数点，得 ${fmtDecimal(res)}。`, { inputMode: "decimal" });
      }
      if (style === 1) {
        const aInt = rng.int(11, 99);
        const bInt = rng.int(11, 99);
        const res = (aInt * bInt) / 100;
        return fill(`算一算：${fmtDecimal(aInt / 10, 1)} × ${fmtDecimal(bInt / 10, 1)} ＝（ ）`, fmtDecimal(res, 2), `先算 ${aInt}×${bInt}＝${aInt * bInt}，两个因数共有两位小数，积是 ${fmtDecimal(res, 2)}。`, { inputMode: "decimal" });
      }
      const aInt = rng.int(11, 99);
      const b = rng.int(2, 9);
      const res = (aInt * b) / 10;
      return fill(`算一算：${fmtDecimal(aInt / 10, 1)} × ${b} ＝（ ）`, fmtDecimal(res), `先算 ${aInt}×${b}＝${aInt * b}，再点上小数点得 ${fmtDecimal(res)}。`, { inputMode: "decimal" });
    }
    const style = op === "divInt" ? 0 : level === 0 ? 0 : rng.int(0, 2);
    if (style === 0) {
      // 小数除以整数：商是一位小数
      const qInt = rng.int(11, 99);
      const d = rng.int(2, 9);
      const dividend = (qInt * d) / 10;
      return fill(`算一算：${fmtDecimal(dividend, 1)} ÷ ${d} ＝（ ）`, fmtDecimal(qInt / 10, 1), `按整数除法计算，商的小数点与被除数的小数点对齐，得 ${fmtDecimal(qInt / 10, 1)}。`, { inputMode: "decimal" });
    }
    if (style === 1) {
      // 小数除以小数：转化为整数
      const dInt = rng.int(2, 9);
      const qInt = rng.int(2, 9);
      const divisor = dInt / 10;
      const quotient = qInt / 1;
      const dividend = dInt * qInt / 10;
      return fill(`算一算：${fmtDecimal(dividend, 1)} ÷ ${fmtDecimal(divisor, 1)} ＝（ ）`, fmtDecimal(quotient), `把除数和被除数同时扩大到原来的 10 倍：${fmtDecimal(dividend, 1)}÷${fmtDecimal(divisor, 1)}＝${fmtDecimal(dividend * 10, 0)}÷${dInt}＝${fmtDecimal(quotient)}。`, { inputMode: "decimal" });
    }
    const dInt = rng.int(12, 45);
    const qInt = rng.int(11, 39);
    const divisor = dInt / 10;
    const dividend = (dInt * qInt) / 100;
    const quotient = qInt / 10;
    return fill(`算一算：${fmtDecimal(dividend, 2)} ÷ ${fmtDecimal(divisor, 1)} ＝（ ）`, fmtDecimal(quotient, 1), `把除数变成整数：被除数和除数同时扩大到原来的 10 倍，得 ${fmtDecimal(dividend * 10, 2)}÷${dInt}＝${fmtDecimal(quotient, 1)}。`, { inputMode: "decimal" });
  });
};

export const percentages: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "mixed";
  const percents = [5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75, 80];
  return uniqueQuestions(rng, count, () => {
    const pickModes = mode === "mixed" ? ["convert", "amount", "discount", "interest", "tax"] : [mode];
    const sub = level === 0 && mode === "mixed" ? "convert" : rng.pick(pickModes);
    if (sub === "convert") {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const pct = rng.pick([5, 12, 25, 40, 75, 80, 120, 6]);
        return fill(`把 ${pct / 100} 化成百分数，百分号前面的数是（ ）。`, String(pct), `${pct / 100}＝${pct}%，百分号前面填 ${pct}。`);
      }
      if (kind === 1) {
        const pct = rng.pick([5, 12, 25, 40, 75, 80, 6]);
        return fill(`把 ${pct}% 化成小数是（ ）。`, fmtDecimal(pct / 100, 2), `${pct}%＝${pct}÷100＝${fmtDecimal(pct / 100, 2)}。`, { inputMode: "decimal" });
      }
      const pct = rng.pick(percents);
      return fill(`一个数是另一个数的 ${pct}%，这个数占另一个数的（ ）（填最简分数）。`, fractionText(pct, 100), `${pct}%＝${pct}/100＝${fractionText(pct, 100)}。`, { inputMode: "text" });
    }
    if (sub === "amount") {
      const pct = rng.pick(percents);
      if (rng.chance(0.5)) {
        const base = rng.int(2, 20) * 10;
        return fill(`${base} 的 ${pct}% 是多少？`, fmtDecimal((base * pct) / 100), `求一个数的百分之几，用乘法：${base}×${pct / 100}＝${fmtDecimal((base * pct) / 100)}。`);
      }
      const part = rng.int(2, 20) * 5;
      const base = (part * 100) / pct;
      if (!Number.isInteger(base)) return null;
      return fill(`一个数的 ${pct}% 是 ${part}，这个数是多少？`, String(base), `已知一个数的百分之几是多少，求这个数用除法：${part}÷${pct / 100}＝${base}。`);
    }
    if (sub === "discount") {
      const price = rng.int(4, 40) * 10;
      const discount = rng.pick([7, 8, 8.5, 9]);
      const actual = (price * discount) / 10;
      if (rng.chance(0.55)) {
        return fill(`一件衣服原价 ${price} 元，商场打 ${discount} 折出售，现价是多少元？`, fmtDecimal(actual), `打 ${discount} 折就是按原价的 ${discount * 10}% 出售：${price}×${discount / 10}＝${fmtDecimal(actual)} 元。`);
      }
      return fill(`一件商品原价 ${price} 元，打 ${discount} 折后比原价便宜多少元？`, fmtDecimal(price - actual), `现价是 ${actual} 元，便宜了 ${price}－${actual}＝${fmtDecimal(price - actual)} 元。`);
    }
    if (sub === "interest") {
      const principal = rng.pick([1000, 2000, 3000, 5000, 8000]);
      const rate = rng.pick([1.75, 2.25, 2.75, 3]);
      const years = rng.pick([2, 3, 5]);
      const interest = (principal * rate * years) / 100;
      return fill(`把 ${principal} 元存入银行，年利率 ${rate}%，存 ${years} 年，到期可得利息多少元？（不计利息税）`, fmtDecimal(interest, 2), `利息＝本金×利率×存期＝${principal}×${rate}%×${years}＝${fmtDecimal(interest, 2)} 元。`);
    }
    const kind = rng.int(0, 1);
    const income = rng.int(4, 30) * 500;
    const rate = rng.pick([3, 5, 10, 20]);
    const tax = (income * rate) / 100;
    if (kind === 0) return fill(`某商店 10 月份的营业额是 ${income} 元，按 ${rate}% 缴纳营业税，应缴税多少元？`, fmtDecimal(tax), `应纳税额＝营业额×税率＝${income}×${rate}%＝${fmtDecimal(tax)} 元。`);
    return fill(`某商店 10 月份按 ${rate}% 缴税 ${fmtDecimal(tax)} 元，这个月的营业额是多少元？`, String(income), `营业额＝应纳税额÷税率＝${fmtDecimal(tax)}÷${rate}%＝${income} 元。`);
  });
};

export const ratioProportion: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "ratio";
  const directScenarios = [
    { scene: "速度一定，路程和时间", answer: "正比例" },
    { scene: "单价一定，总价和数量", answer: "正比例" },
    { scene: "工作效率一定，工作总量和工作时间", answer: "正比例" },
    { scene: "路程一定，速度和时间", answer: "反比例" },
    { scene: "总价一定，单价和数量", answer: "反比例" },
    { scene: "面积一定，长方形的长和宽", answer: "反比例" },
    { scene: "已看的页数一定，未看的页数和总页数", answer: "不成比例" },
    { scene: "小明的身高和体重", answer: "不成比例" },
    { scene: "圆的周长和直径", answer: "正比例" },
    { scene: "三角形面积一定，底和对应的高", answer: "反比例" }
  ];
  return uniqueQuestions(rng, count, () => {
    const sub = mode === "mixed" ? (level === 0 ? "ratio" : rng.pick(["ratio", "proportion", "scale", "directInverse"])) : mode;
    if (sub === "ratio") {
      const g = rng.int(2, 9);
      const a = rng.int(1, 9) * g;
      const b = rng.int(1, 9) * g;
      if (a === b) return null;
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const gg = gcd(a, b);
        return fill(`把 ${a}:${b} 化成最简整数比是（ ）。`, `${a / gg}:${b / gg}`, `比的前项和后项同时除以最大公因数 ${gg}，得 ${a / gg}:${b / gg}。`, { inputMode: "text" });
      }
      if (kind === 1) {
        const gg = gcd(a, b);
        const ra = a / gg;
        const rb = b / gg;
        const k = rng.int(2, 9);
        const total = (ra + rb) * k;
        const sum = ra + rb;
        const larger = Math.max(ra, rb);
        return fill(`把 ${total} 按 ${ra}:${rb} 分成两份，较多的一份是多少？`, String(k * larger), `总份数是 ${sum}，每份是 ${total}÷${sum}＝${k}，较多的一份是 ${k}×${larger}＝${k * larger}。`);
      }
      const ratioValue = a / b;
      if (!Number.isInteger(ratioValue)) return null;
      return fill(`${a}:${b} 的比值是（ ）。`, String(ratioValue), `比值＝前项÷后项＝${a}÷${b}＝${ratioValue}。`);
    }
    if (sub === "proportion") {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const k = rng.int(2, 5);
      if (rng.chance(0.6)) {
        return fill(`解比例：${a}:${b} ＝ ${a * k}:（ ）`, String(b * k), `根据比例的基本性质，内项积等于外项积：${b}×${a * k}＝${a}×括号里的数，${b * k * a}÷${a}＝${b * k}，所以括号里填 ${b * k}。`);
      }
      const c = rng.int(2, 9);
      const d = rng.int(2, 9);
      const isProp = a * d === b * c;
      return choice(rng, `${a}:${b} 和 ${c}:${d} 能不能组成比例？`, ["能", "不能"], isProp ? "能" : "不能", `看外项积和内项积：${a}×${d}＝${a * d}，${b}×${c}＝${b * c}，${isProp ? "相等，能组成比例" : "不相等，不能组成比例"}。`);
    }
    if (sub === "scale") {
      if (rng.chance(0.5)) {
        const scale = rng.pick([100, 1000, 10000]);
        const length = rng.int(2, 9);
        const actual = (length * scale) / 100;
        return fill(`在一幅比例尺是 1:${scale} 的地图上，量得两地之间的距离是 ${length} 厘米，两地实际距离是多少米？`, fmtDecimal(actual), `实际距离＝图上距离×比例尺分母：${length}×${scale}＝${length * scale} 厘米＝${fmtDecimal(actual)} 米。`);
      }
      const w = rng.int(3, 9);
      const h = rng.int(2, w - 1);
      const k = rng.int(2, 4);
      const area = w * h * k * k;
      return fill(`一个长方形长 ${w} 厘米、宽 ${h} 厘米，按 ${k}:1 放大后，放大后的面积是多少平方厘米？`, String(area), `放大后长是 ${w * k} 厘米，宽是 ${h * k} 厘米，面积是 ${w * k}×${h * k}＝${area} 平方厘米（面积扩大到原来的 ${k * k} 倍）。`);
    }
    if (sub === "directInverse") {
      const scenario = rng.pick(directScenarios);
      return choice(rng, `判断下面两种量成什么比例：${scenario.scene}。`, ["正比例", "反比例", "不成比例"], scenario.answer, `看两种量的比值（商）一定还是乘积一定：${scenario.scene} → ${scenario.answer}。`);
    }
    if (sub === "golden") {
      const golds = [
        { q: "黄金比的比值约是（ ）。", opts: ["0.618", "1.618", "3.14"], ans: "0.618", ex: "把一条线段分成两部分，使其中一部分与全长的比等于另一部分与这部分的比，这个比约是 0.618。" },
        { q: "黄金比通常写成 1:（ ）。", opts: ["1.618", "0.618", "2"], ans: "1.618", ex: "黄金比可表示为 1:1.618 或 0.618:1。" },
        { q: "宽与长的比接近 0.618 的长方形叫（ ）。", opts: ["黄金长方形", "正方形", "普通长方形"], ans: "黄金长方形", ex: "宽与长的比约为 0.618 的长方形最匀称，叫黄金长方形。" },
        { q: "人的肚脐到脚底的长度与身高的比接近（ ）。", opts: ["0.618", "0.5", "0.8"], ans: "0.618", ex: "人体很多比例接近黄金比 0.618。" },
        { q: "下面哪一项与黄金比无关？", opts: ["正五角星", "黄金长方形", "圆柱体积"], ans: "圆柱体积", ex: "正五角星和黄金长方形中常见黄金比，圆柱体积与黄金比无关。" },
        { q: "一条线段长 100 厘米，按黄金比取较长一段，约是（ ）厘米。", opts: ["61.8", "38.2", "50"], ans: "61.8", ex: "较长一段约占总长的 0.618：100×0.618＝61.8（厘米）。" }
      ];
      const item = rng.pick(golds);
      return choice(rng, item.q, item.opts, item.ans, item.ex);
    }
    if (sub === "enlarge") {
      const k = rng.int(2, 4);
      const w = rng.int(3, 9);
      const h = rng.int(2, w - 1);
      if (rng.chance(0.5)) {
        return fill(`一个长方形长 ${w} 厘米、宽 ${h} 厘米，按 ${k}:1 放大后，放大后的长是多少厘米？`, String(w * k), `按 ${k}:1 放大，长也扩大到原来的 ${k} 倍：${w}×${k}＝${w * k} 厘米。`);
      }
      return fill(`把一个长 ${w} 厘米、宽 ${h} 厘米的长方形按 ${k}:1 放大，放大后的面积是（ ）平方厘米。`, String(w * h * k * k), `长变为 ${w * k}，宽变为 ${h * k}，面积 ${w * k}×${h * k}＝${w * h * k * k}。`);
    }
    return null;
  });
};

export const patterns: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "number";
  const symbols = ["△", "○", "□", "☆", "◇", "●"];
  return uniqueQuestions(rng, count, () => {
    const sub = mode === "mixed" ? (level === 0 ? "number" : rng.pick(["number", "cycle", "figurate"])) : mode;
    if (sub === "number") {
      const kind = rng.int(0, level === 0 ? 1 : 2);
      if (kind === 0) {
        const start = rng.int(1, 12);
        const step = rng.int(2, 5 + level * 2);
        const seq = [start, start + step, start + 2 * step, start + 3 * step];
        return fill(`找规律填数：${seq.join("，")}，（ ）。`, String(start + 4 * step), `相邻两个数都多 ${step}，所以括号里是 ${seq[3]}＋${step}＝${start + 4 * step}。`);
      }
      if (kind === 1) {
        const start = rng.int(20, 90);
        const step = rng.int(2, 9);
        const seq = [start, start - step, start - 2 * step, start - 3 * step];
        return fill(`找规律填数：${seq.join("，")}，（ ）。`, String(start - 4 * step), `相邻两个数都少 ${step}，括号里是 ${seq[3]}－${step}＝${start - 4 * step}。`);
      }
      const start = rng.int(1, 4);
      const seq = [start, start * 2, start * 4, start * 8];
      return fill(`找规律填数：${seq.join("，")}，（ ）。`, String(start * 16), `后一个数是前一个数的 2 倍，括号里是 ${seq[3]}×2＝${start * 16}。`);
    }
    if (sub === "cycle") {
      const period = rng.int(3, level === 0 ? 4 : 5);
      const cycle = rng.shuffle(symbols).slice(0, period);
      const n = rng.int(10, 40);
      if (rng.chance(0.55)) {
        const target = cycle[(n - 1) % period];
        return choice(rng, `按 “${cycle.join("")}” 的顺序重复排列，第 ${n} 个图形是（ ）。`, cycle, target, `每 ${period} 个图形为一组，${n}÷${period} 余 ${(n - 1) % period}，对应每组的第 ${(n - 1) % period + 1} 个，是 ${target}。`);
      }
      const count0 = Math.floor(n / period) + ((n % period) >= 1 ? 1 : 0);
      return fill(`按 “${cycle.join("")}” 的顺序重复排列，前 ${n} 个图形中，${cycle[0]} 一共有几个？`, String(count0), `每 ${period} 个为一组，${n}÷${period}＝${Math.floor(n / period)}……${n % period}，每组有 1 个 ${cycle[0]}${n % period >= 1 ? "，余下第一个也是它" : ""}，共 ${count0} 个。`);
    }
    if (sub === "figurate") {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const n = rng.int(3, 8);
        const sum = n * n;
        return fill(`算一算：1＋3＋5＋…＋${2 * n - 1} ＝（ ）`, String(sum), `从 1 开始的 ${n} 个连续奇数的和等于 ${n}×${n}＝${sum}。`);
      }
      if (kind === 1) {
        const n = rng.int(4, 9);
        const seq = Array.from({ length: 4 }, (_, i) => (i + 1) ** 2);
        return fill(`用小正方形摆成 1，4，9，16，… 这样的图形，第 ${n} 个图形有多少个小正方形？`, String(n * n), `第 n 个图形的小正方形个数是 n×n，第 ${n} 个是 ${n}×${n}＝${n * n} 个。`);
      }
      const n = rng.int(3, 9);
      const sum = (n * (n + 1)) / 2;
      return fill(`算一算：1＋2＋3＋…＋${n} ＝（ ）`, String(sum), `首尾配对，和是（1＋${n}）×${n}÷2＝${sum}。`);
    }
    if (sub === "binary") {
      const n = rng.int(2, level === 0 ? 15 : 63);
      if (rng.chance(0.5)) {
        return fill(`把十进制数 ${n} 写成二进制数是（ ）。`, n.toString(2), `把 ${n} 依次除以 2 取余数；二进制中从右往左每一位分别表示 1、2、4、8…，${n} 对应 ${n.toString(2)}。`, { inputMode: "text" });
      }
      const bin = rng.int(2, 63).toString(2);
      return fill(`把二进制数 ${bin} 写成十进制数是（ ）。`, String(parseInt(bin, 2)), `从右往左依次乘 1、2、4、8…再相加，${bin} 表示 ${parseInt(bin, 2)}。`);
    }
    if (sub === "lattice") {
      const a = rng.int(1, 6);
      const b = rng.int(2, 8);
      const area = a + b / 2 - 1;
      if (area <= 0) return null;
      return fill(`在钉子板上，一个多边形内部有 ${a} 枚钉子，边上有 ${b} 枚钉子（相邻两枚钉子相距 1 厘米）。这个多边形的面积是多少平方厘米？`, String(area), `多边形面积＝内部钉子数＋边上钉子数÷2－1＝${a}＋${b}÷2－1＝${area}（平方厘米）。`);
    }
    if (sub === "grid") {
      const w = rng.int(2, 6);
      const h = rng.int(2, 5);
      return fill(`一个长方形方格图有 ${w} 行 ${h} 列（每格边长 1 厘米），图中一共有多少个 1 厘米的小方格？`, String(w * h), `行数×列数：${w}×${h}＝${w * h} 个。`);
    }
    return null;
  });
};
