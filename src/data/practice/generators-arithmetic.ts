// @ts-nocheck
/** 数与运算类综合练习生成器：计数、数的认识、加减乘除、混合运算、运算定律、数量关系、简易方程。 */
import type { PracticeQuestion } from "./types.ts";
import type { PracticeRng } from "./rng.ts";
import { choice, fill, fractionText, gcd, uniqueQuestions } from "./build.ts";
import { fmt } from "./rng.ts";

type Gen = (rng: PracticeRng, params: any, count: number, level: number) => PracticeQuestion[];
const P = (params: any) => params ?? {};

// ---------------- 数一数 / 比多少 ----------------
export const countCompare: Gen = (rng, params, count, level) => {
  const p = P(params);
  const max = Math.min(100, Math.max(5, p.max ?? 10));
  const symbols = ["●", "▲", "■", "★", "◆"];
  return uniqueQuestions(rng, count, () => {
    const sym = rng.pick(symbols);
    const type = rng.int(0, 4);
    if (type === 0) {
      const n = rng.int(2, Math.min(max, 15 + level * 3));
      return fill("数一数，一共有几个图形？", String(n), `一个一个地点数，共 ${n} 个。`, {
        visual: Array.from({ length: n }, () => sym).join(" ")
      });
    }
    if (type === 1) {
      const a = rng.int(2, Math.max(3, Math.min(max, 12)));
      const b = rng.int(1, a - 1);
      const useSym = rng.chance(0.5);
      const line = (k: number, s: string) => Array.from({ length: k }, () => s).join(" ");
      return fill("第一行比第二行多几个图形？", String(a - b), `第一行有 ${a} 个，第二行有 ${b} 个，${a}－${b}＝${a - b}。`, {
        visual: `${line(a, useSym ? sym : "●")}\n${line(b, useSym ? "○" : "▲")}`
      });
    }
    if (type === 2) {
      const n = rng.int(2, Math.max(3, Math.min(max, 20)));
      const more = rng.chance(0.5);
      return fill(`比 ${n} ${more ? "多" : "少"} 1 的数是几？`, String(more ? n + 1 : n - 1), `${more ? "往后数一个" : "往前数一个"}，${n}${more ? "多" : "少"} 1 是 ${more ? n + 1 : n - 1}。`);
    }
    if (type === 3) {
      const len = rng.int(4, 5);
      const start = rng.int(1, Math.max(2, Math.min(max, 20 - len)));
      const seq = Array.from({ length: len }, (_, i) => start + i);
      const hide = rng.int(1, len - 2);
      const display = seq.map((v, i) => (i === hide ? "（ ）" : String(v))).join("，");
      return fill(`按顺序填数：${display}，横线上应该填几？`, String(seq[hide]), `每次多 1，${seq[hide - 1] ?? ""} 后面是 ${seq[hide]}。`);
    }
    const n = rng.int(3, Math.min(max, 30));
    return fill(`从 1 数到 ${n}，一共数了几个数？`, String(n), `从 1 到 ${n} 正好有 ${n} 个数。`);
  });
};

// ---------------- 数的认识 / 数位 / 大数 ----------------
export const numSense: Gen = (rng, params, count, level) => {
  const p = P(params);
  const max = p.max ?? 100;
  const digits = p.digits ?? (max <= 10 ? 1 : max <= 20 ? 2 : max <= 100 ? 2 : max <= 999 ? 3 : max <= 9999 ? 4 : 5);
  const big = !!p.big;
  const digitNames = ["个位", "十位", "百位", "千位", "万位", "十万位", "百万位", "千万位", "亿位"];
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, big ? 6 : digits <= 1 ? 4 : digits === 2 ? 7 : 6);
    if (big) {
      if (kind === 0) {
        const wan = rng.int(2, 999);
        const rest = rng.int(1, 9999);
        const n = wan * 10000 + rest;
        return fill(`由 ${wan} 个万和 ${rest} 个一组成的数是（ ）。`, String(n), `${wan} 个万是 ${wan * 10000}，再添上 ${rest} 个一，得 ${n}。`);
      }
      if (kind === 1) {
        const n = rng.int(2, 99) * 10000;
        return fill(`把 ${n} 改写成用“万”作单位的数是（ ）万。`, String(n / 10000), `${n} 里面有 ${n / 10000} 个万。`);
      }
      if (kind === 2) {
        const n = rng.int(10000, 9999999);
        const step = n % 100000 >= 50000 ? 100000 : 10000;
        const rounded = Math.round(n / 10000) * 10000;
        const exact = ((n + 5000) / 10000 | 0) * 10000;
        const target = Math.abs((n % 10000) >= 5000 ? Math.ceil(n / 10000) : Math.floor(n / 10000)) * 10000;
        return fill(`把 ${n} 四舍五入到万位约是（ ）。`, String(target), `看千位：${String(n).slice(-4, -3)}，${Number(String(n).slice(-4, -3)) >= 5 ? "向万位进 1" : "直接把万位后面的尾数舍去"}，约是 ${target}。`);
      }
      if (kind === 3) {
        const n = rng.int(100000, 99999999);
        const s = String(n);
        const idx = rng.int(0, s.length - 1);
        const digit = s[s.length - 1 - idx];
        const place = digitNames[idx] ?? "个位";
        const options = rng.shuffle([place, digitNames[(idx + 1) % 5] ?? "十位", digitNames[(idx + 2) % 5] ?? "百位"]).slice(0, 3);
        if (!options.includes(place)) options.push(place);
        return choice(rng, `${n} 中，数字 ${digit} 在（ ）上。`, options, place, `从右往左数，第 ${idx + 1} 位是${place}。`);
      }
      if (kind === 4) {
        const yi = rng.int(1, 99);
        const wan = rng.int(0, 9999);
        const n = yi * 100000000 + wan * 10000;
        return fill(`由 ${yi} 个亿和 ${wan} 个万组成的数是（ ）。`, String(n), `${yi} 个亿是 ${yi * 100000000}，${wan} 个万是 ${wan * 10000}，合起来是 ${n}。`);
      }
      if (kind === 5) {
        const a = rng.int(100000, 99999999);
        const b = rng.int(100000, 99999999);
        const larger = a === b ? a : Math.max(a, b);
        const smaller = Math.min(a, b);
        if (a === b) return fill(`比较大小：${a} ○ ${b}，在○里填什么？`, ["=", "＝"], `${a} 和 ${b} 相同，填“＝”。`, { inputMode: "text" });
        return choice(rng, `在 ${smaller} 和 ${larger} 中，较大的数是（ ）。`, [String(smaller), String(larger)], String(larger), `位数相同，从最高位开始比较，${larger} 较大。`);
      }
      const n = rng.int(100000, 9999999);
      return fill(`与 ${n} 相邻的两个数中，比它大 1 的数是（ ）。`, String(n + 1), `比 ${n} 大 1，就是 ${n}＋1＝${n + 1}。`);
    }
    if (digits === 1) {
      const n = rng.int(0, max);
      if (kind === 0) return fill(`数一数：${"● ".repeat(n).trim()} 一共有几个 ●？`, String(n), `逐个数，共 ${n} 个。`);
      if (kind === 1) {
        const k = rng.int(0, Math.max(0, max - 1));
        return fill(`比 ${k} 多 1 的数是几？`, String(k + 1), `${k} 后面一个数是 ${k + 1}。`);
      }
      if (kind === 2) {
        const k = rng.int(1, max);
        return fill(`和 ${k} 相邻的两个数中，比 ${k} 小 1 的数是几？`, String(k - 1), `${k} 前面一个数是 ${k - 1}。`);
      }
      if (kind === 3) {
        const a = rng.int(2, Math.min(max, 8));
        const b = rng.int(1, a - 1);
        return fill(`${a} 和 ${b} 中，较大的数是几？`, String(a), `${a} 比 ${b} 大，所以较大的是 ${a}。`);
      }
      return fill(`把 ${n} 分成 0 和几？`, String(n), `0 和 ${n} 合起来是 ${n}。`);
    }
    if (digits === 2) {
      const n = rng.int(Math.min(10, max), max);
      if (kind === 0) {
        const tens = Math.floor(n / 10);
        const ones = n % 10;
        return fill(`由 ${tens} 个十和 ${ones} 个一组成的数是（ ）。`, String(n), `${tens} 个十是 ${tens * 10}，${ones} 个一是 ${ones}，合起来是 ${n}。`);
      }
      if (kind === 1) {
        const place = rng.chance(0.5) ? "十位" : "个位";
        const value = place === "十位" ? Math.floor(n / 10) : n % 10;
        return fill(`${n} 的${place}上是几？`, String(value), `${n} 从右往左，个位是 ${n % 10}，十位是 ${Math.floor(n / 10)}。`);
      }
      if (kind === 2) {
        const step = rng.pick([1, 10]);
        const more = rng.chance(0.5);
        const ans = more ? n + step : n - step;
        if (ans < 0 || ans > Math.max(max + step, 110)) return null;
        return fill(`比 ${n} ${more ? "多" : "少"} ${step} 的数是（ ）。`, String(ans), `${more ? "加" : "减"} ${step}：${n}${more ? "＋" : "－"}${step}＝${ans}。`);
      }
      if (kind === 3) {
        const start = rng.int(1, Math.max(1, max - 5));
        const len = 5;
        const seq = Array.from({ length: len }, (_, i) => start + i);
        const hide = rng.int(1, len - 2);
        const display = seq.map((v, i) => (i === hide ? "（ ）" : String(v))).join("，");
        return fill(`按顺序填数：${display}，括号里填几？`, String(seq[hide]), `相邻两个数相差 1，括号里是 ${seq[hide]}。`);
      }
      if (kind === 4) {
        const a = rng.int(10, Math.max(10, max - 2));
        return choice(rng, `比 ${a} 大、比 ${a + 2} 小的整数是（ ）。`, [String(a), String(a + 1), String(a + 2)], String(a + 1), `${a}＜${a + 1}＜${a + 2}。`);
      }
      if (kind === 5) {
        const tens = rng.int(1, Math.max(1, Math.min(9, Math.floor(max / 10))));
        const ones = rng.int(0, 9);
        const n2 = tens * 10 + ones;
        if (n2 > max + 10) return null;
        return fill(`${tens * 10} 和 ${ones} 合起来是多少？`, String(n2), `${tens * 10}＋${ones}＝${n2}。`);
      }
      const more = n + 1 <= max ? n + 1 : n - 1;
      return fill(`${n} 的相邻数中，${more > n ? "大" : "小"} 1 的数是（ ）。`, String(more), `${n} 的相邻数是 ${n - 1} 和 ${n + 1}。`);
    }
    // 三位数 / 四位数
    const lo = digits === 3 ? 100 : 1000;
    const hi = Math.min(max, digits === 3 ? 999 : 9999);
    const n = rng.int(lo, Math.max(lo, hi));
    if (kind === 0) {
      const parts = digits === 3 ? [Math.floor(n / 100), Math.floor((n % 100) / 10), n % 10] : [Math.floor(n / 1000), Math.floor((n % 1000) / 100), Math.floor((n % 100) / 10), n % 10];
      if (digits === 3) return fill(`由 ${parts[0]} 个百、${parts[1]} 个十和 ${parts[2]} 个一组成的数是（ ）。`, String(n), `${parts[0]} 个百是 ${parts[0] * 100}，${parts[1]} 个十是 ${parts[1] * 10}，${parts[2]} 个一是 ${parts[2]}，合起来是 ${n}。`);
      return fill(`由 ${parts[0]} 个千、${parts[1]} 个百、${parts[2]} 个十和 ${parts[3]} 个一组成的数是（ ）。`, String(n), `按数位合起来是 ${n}。`);
    }
    if (kind === 1) {
      const s = String(n);
      const idx = rng.int(0, s.length - 2);
      const digit = s[s.length - 1 - idx];
      const place = digitNames[idx] ?? "个位";
      const opts = [place, digitNames[(idx + 1) % 4] ?? "十位", digitNames[(idx + 2) % 4] ?? "百位"];
      return choice(rng, `${n} 中，数字 ${digit} 在（ ）上。`, opts, place, `从右往左数，第 ${idx + 1} 位是${place}。`);
    }
    if (kind === 2) {
      const arr = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      const used = arr.slice(0, 3);
      const maxNum = Number([...used].sort((a, b) => b - a).join(""));
      const minNum = Number([...used].sort((a, b) => a - b).join(""));
      const askMax = rng.chance(0.5);
      return fill(`用数字 ${used.join("、")} 组成没有重复数字的三位数，${askMax ? "最大" : "最小"}的是（ ）。`, String(askMax ? maxNum : minNum), `从高位到低位把数字按${askMax ? "从大到小" : "从小到大"}排列，得到 ${askMax ? maxNum : minNum}。`);
    }
    if (kind === 3) {
      const step = rng.pick([10, 100]);
      const more = rng.chance(0.5);
      const ans = more ? n + step : n - step;
      if (ans < 0) return null;
      return fill(`比 ${n} ${more ? "多" : "少"} ${step} 的数是（ ）。`, String(ans), `${n}${more ? "＋" : "－"}${step}＝${ans}。`);
    }
    if (kind === 4) {
      const start = rng.int(98, 980);
      const display = `${start}，${start + 1}，（ ），${start + 3}`;
      return fill(`按顺序填数：${display}，括号里填几？`, String(start + 2), `连续数数，${start + 1} 后面是 ${start + 2}。`);
    }
    if (kind === 5) {
      const a = rng.int(lo, hi);
      const b = rng.int(lo, hi);
      const q = rng.int(1, 3);
      const c = Math.min(hi, Math.max(a, b) + q);
      const largest = Math.max(a, b, c);
      return fill(`在 ${a}、${b}、${c} 中，最大的数是（ ）。`, String(largest), `先看百位（或千位），再从高位到低位比较，最大的是 ${largest}。`);
    }
    return fill(`${n} 前面的一个数是（ ）。`, String(n - 1), `${n} 往前数 1 是 ${n - 1}。`, {});
  });
};

// ---------------- 整数加减法 ----------------
export const addSub: Gen = (rng, params, count, level) => {
  const p = P(params);
  const within = p.within ?? 100;
  const opMode = p.op ?? "both";
  const aMin = p.aMin ?? 1;
  const aMax = p.aMax ?? within;
  const bMin = p.bMin ?? 1;
  const bMax = p.bMax ?? within;
  const story = p.story ?? false;
  const steps = p.steps ?? "two";
  const contexts = [
    { name: "苹果", unit: "个", place: "盘子里有", take: "吃了" },
    { name: "铅笔", unit: "支", place: "文具盒里有", take: "用去" },
    { name: "故事书", unit: "本", place: "书架上有", take: "借出" },
    { name: "气球", unit: "个", place: "有", take: "飞走了" },
    { name: "贴纸", unit: "张", place: "有", take: "用去" }
  ];
  function pickPair(wantPlus: boolean): [number, number] | null {
    for (let i = 0; i < 400; i += 1) {
      const a = rng.int(aMin, aMax);
      const b = rng.int(bMin, bMax);
      if (wantPlus) {
        const s = a + b;
        if (s > within) continue;
        if (p.carry && (a % 10) + (b % 10) < 10) continue;
        if (p.noCarry && (a % 10) + (b % 10) >= 10) continue;
        if (p.within10 && s > 10) continue;
        return [a, b];
      }
      if (a < b) continue;
      if (p.borrow && a % 10 >= b % 10) continue;
      if (p.noBorrow && a % 10 < b % 10) continue;
      if (p.minusMinResult != null && a - b < p.minusMinResult) continue;
      return [a, b];
    }
    return null;
  }
  return uniqueQuestions(rng, count, () => {
    let wantPlus: boolean;
    if (opMode === "+") wantPlus = true;
    else if (opMode === "-") wantPlus = false;
    else wantPlus = rng.chance(0.5);
    const pair = pickPair(wantPlus);
    if (!pair) return null;
    const [a, b] = pair;
    const result = wantPlus ? a + b : a - b;
    const sign = wantPlus ? "＋" : "－";
    const styleRoll = rng.next();
    const style = level === 0 ? (styleRoll < 0.8 ? "direct" : "missing") : level === 1 ? (styleRoll < 0.5 ? "direct" : styleRoll < 0.8 ? "missing" : "compare") : story ? (styleRoll < 0.55 ? "story" : styleRoll < 0.8 ? "missing" : "compare") : (styleRoll < 0.4 ? "direct" : styleRoll < 0.7 ? "missing" : styleRoll < 0.88 ? "compare" : "three");
    if (style === "direct") return fill(`算一算：${a} ${sign} ${b} ＝（ ）`, String(result), `${a} ${wantPlus ? "加" : "减"} ${b} 等于 ${result}。`);
    if (style === "missing") {
      if (wantPlus) {
        if (rng.chance(0.5)) return fill(`想一想：（ ）＋ ${b} ＝ ${result}`, String(a), `求另一个加数，用和减去已知加数：${result}－${b}＝${a}。`);
        return fill(`想一想：${a} ＋（ ）＝ ${result}`, String(b), `求另一个加数：${result}－${a}＝${b}。`);
      }
      if (rng.chance(0.5)) return fill(`想一想：${a} －（ ）＝ ${result}`, String(b), `减数＝被减数－差：${a}－${result}＝${b}。`);
      return fill(`想一想：（ ）－ ${b} ＝ ${result}`, String(a), `被减数＝差＋减数：${result}＋${b}＝${a}。`);
    }
    if (style === "compare") {
      const delta = rng.int(-2, 2);
      const c = Math.max(0, result + delta);
      const answer = result > c ? "＞" : result < c ? "＜" : "＝";
      return choice(rng, `在○里填上合适的符号：${a} ${sign} ${b} ○ ${c}`, ["＞", "＜", "＝"], answer, `${a} ${sign} ${b}＝${result}，${result} ${answer} ${c}。`);
    }
    if (style === "three") {
      if (rng.chance(0.5)) {
        const c = rng.int(2, Math.max(2, Math.min(20, within - result)));
        const res2 = result + c;
        if (res2 > within) return null;
        return fill(`算一算：${a} ${sign} ${b} ＋ ${c} ＝（ ）`, String(res2), `先算 ${a} ${sign} ${b}＝${result}，再算 ${result}＋${c}＝${res2}。`);
      }
      if (result > 3) {
        const c = rng.int(1, result - 1);
        return fill(`算一算：${a} ${sign} ${b} － ${c} ＝（ ）`, String(result - c), `先算 ${a} ${sign} ${b}＝${result}，再算 ${result}－${c}＝${result - c}。`);
      }
      return null;
    }
    const item = rng.pick(contexts);
    if (wantPlus) {
      const templates = [
        `小明有 ${a} ${item.unit}${item.name}，妈妈又买来 ${b} ${item.unit}。现在一共有多少${item.unit}${item.name}？`,
        `图书角上午借出 ${a} 本，下午借出 ${b} 本，一共借出多少本？`,
        `树上原来有 ${a} 只小鸟，又飞来 ${b} 只，现在一共有多少只？`
      ];
      return fill(rng.pick(templates), String(result), `求一共多少，用加法：${a}＋${b}＝${result}。`);
    }
    const templates = [
      `${item.place} ${a} ${item.unit}${item.name}，${item.take} ${b} ${item.unit}，还剩多少${item.unit}？`,
      `停车场有 ${a} 辆车，开走了 ${b} 辆，还剩多少辆？`,
      `一根绳子长 ${a} 米，剪去 ${b} 米，还剩多少米？`
    ];
    return fill(rng.pick(templates), String(result), `求还剩多少，用减法：${a}－${b}＝${result}。`);
  });
};

// ---------------- 表内乘法 / 表内除法 / 倍的认识 ----------------
export const multTable: Gen = (rng, params, count, level) => {
  const p = P(params);
  const [lo, hi] = p.tables ?? [2, 9];
  const mode = p.mode ?? "mult";
  const contexts = p.contexts ?? ["每盒装", "每盘放", "每组有"];
  return uniqueQuestions(rng, count, () => {
    const wantPlus = mode === "mult" ? true : mode === "div" ? false : rng.chance(0.5);
    const a = rng.int(lo, hi);
    const bMax = p.bMax ?? (hi <= 6 ? hi : 9);
    const b = bMax >= 2 ? rng.int(2, bMax) : 1;
    if (wantPlus) {
      const product = a * b;
      const style = rng.int(0, level === 0 ? 2 : 4);
      if (style === 0) return fill(`算一算：${a} × ${b} ＝（ ）`, String(product), `${a} 的乘法口诀，${a}×${b}＝${product}。`);
      if (style === 1) return fill(`想一想：${a} ×（ ）＝ ${product}`, String(b), `${a}×${b}＝${product}，所以括号里填 ${b}。`);
      if (style === 2) return fill(`想一想：（ ）× ${b} ＝ ${product}`, String(a), `${a}×${b}＝${product}，括号里填 ${a}。`);
      if (style === 3) {
        const c = product + rng.int(-3, 3);
        if (c < 0) return null;
        const ans = product > c ? "＞" : product < c ? "＜" : "＝";
        return choice(rng, `在○里填符号：${a} × ${b} ○ ${c}`, ["＞", "＜", "＝"], ans, `${a}×${b}＝${product}，${product} ${ans} ${c}。`);
      }
      const verb = rng.pick(contexts);
      return fill(`${verb} ${b} 个，有 ${a} 盒，一共有多少个？`, String(product), `求几个几是多少，用乘法：${a}×${b}＝${product}。`);
    }
    const product = a * b;
    const style = rng.int(0, level === 0 ? 2 : 3);
    if (style === 0) return fill(`算一算：${product} ÷ ${a} ＝（ ）`, String(b), `想乘法口诀：${a}×${b}＝${product}，所以 ${product}÷${a}＝${b}。`);
    if (style === 1) return fill(`想一想：${product} ÷（ ）＝ ${b}`, String(a), `${b}×${a}＝${product}，所以除数是 ${a}。`);
    if (style === 2) return fill(`想一想：（ ）÷ ${a} ＝ ${b}`, String(product), `被除数＝商×除数：${b}×${a}＝${product}。`);
    const total = product;
    const per = a;
    const groups = b;
    return fill(`把 ${total} 个苹果平均分成 ${groups} 份，每份有几个？`, String(per), `平均分用除法：${total}÷${groups}＝${per}。`);
  });
};

export const timesMeaning: Gen = (rng, params, count, level) => {
  const p = P(params);
  const max = p.max ?? 9;
  return uniqueQuestions(rng, count, () => {
    const a = rng.int(1, Math.min(max, 9));
    const b = rng.int(2, Math.min(max, 9));
    const style = rng.int(0, level === 0 ? 2 : 4);
    if (style === 0) return fill(`${a} 的 ${b} 倍是多少？`, String(a * b), `求一个数的几倍，用乘法：${a}×${b}＝${a * b}。`);
    if (style === 1) return fill(`想一想：（ ）的 ${b} 倍是 ${a * b}。`, String(a), `${a * b}÷${b}＝${a}。`);
    if (style === 2) {
      return fill(`${a * b} 是 ${a} 的几倍？`, String(b), `求一个数是另一个数的几倍，用除法：${a * b}÷${a}＝${b}。`);
    }
    if (style === 3) {
      return choice(rng, `${a} 的 ${b} 倍和 ${b} 的 ${a} 倍相比，（ ）。`, ["一样大", `${a} 的 ${b} 倍大`, `${b} 的 ${a} 倍大`], "一样大", `${a}×${b}＝${b}×${a}，结果一样大。`);
    }
    return fill(`小红有 ${a} 朵花，小明的花是小红的 ${b} 倍。小明有多少朵？`, String(a * b), `求一个数的几倍，用乘法：${a}×${b}＝${a * b}。`);
  });
};

// ---------------- 多位数乘除法 ----------------
export const bigMultDiv: Gen = (rng, params, count, level) => {
  const p = P(params);
  const opMode = p.op ?? "both";
  const [aMin, aMax] = p.a ?? [12, 99];
  const [bMin, bMax] = p.b ?? [2, 9];
  const [dMin, dMax] = p.divisor ?? [2, 9];
  const [qMin, qMax] = p.quotient ?? [10, 100];
  const maxDividend = p.maxDividend ?? 9999;
  const remainder = p.remainder ?? false;
  const exactOnly = p.exactOnly ?? !remainder;
  const contexts = ["每个书包", "每箱牛奶", "每本练习本"];
  return uniqueQuestions(rng, count, () => {
    const wantMul = opMode === "mult" ? true : opMode === "div" ? false : rng.chance(0.5);
    if (wantMul) {
      const a = rng.int(aMin, aMax);
      const b = rng.int(bMin, bMax);
      const product = a * b;
      const style = rng.int(0, level === 0 ? 2 : 4);
      if (style === 0) return fill(`算一算：${a} × ${b} ＝（ ）`, String(product), `按照竖式计算，${a}×${b}＝${product}。`);
      if (style === 1) return fill(`想一想：${a} ×（ ）＝ ${product}`, String(b), `${product}÷${a}＝${b}，括号里填 ${b}。`);
      if (style === 2) {
        if (b <= 1) return null;
        return fill(`想一想：（ ）× ${b} ＝ ${product}`, String(a), `${product}÷${b}＝${a}，括号里填 ${a}。`);
      }
      if (style === 3) {
        const c = product + rng.int(-10, 10);
        if (c < 0) return null;
        const ans = product > c ? "＞" : product < c ? "＜" : "＝";
        return choice(rng, `在○里填符号：${a} × ${b} ○ ${c}`, ["＞", "＜", "＝"], ans, `${a}×${b}＝${product}，${product} ${ans} ${c}。`);
      }
      const scenarios = [
        { q: `每个书包 ${a} 元，买 ${b} 个一共要多少元？`, a: `求总价用乘法：${a}×${b}＝${product} 元。` },
        { q: `每箱牛奶有 ${a} 瓶，${b} 箱一共有多少瓶？`, a: `求几个几用乘法：${a}×${b}＝${product} 瓶。` },
        { q: `一本练习本有 ${a} 页，${b} 本一共有多少页？`, a: `求总数用乘法：${a}×${b}＝${product} 页。` }
      ];
      const sc = rng.pick(scenarios);
      return fill(sc.q, String(product), sc.a);
    }
    // 除法
    const d = rng.int(dMin, dMax);
    const q = rng.int(qMin, qMax);
    let r = 0;
    if (remainder && rng.chance(0.6)) r = rng.int(1, d - 1);
    const dividend = d * q + r;
    if (dividend > maxDividend) return null;
    if (exactOnly && r !== 0) return null;
    const style = rng.int(0, level === 0 ? 2 : 4);
    if (r === 0) {
      if (style === 0) return fill(`算一算：${dividend} ÷ ${d} ＝（ ）`, String(q), `${d}×${q}＝${dividend}，所以 ${dividend}÷${d}＝${q}。`);
      if (style === 1) return fill(`想一想：${dividend} ÷（ ）＝ ${q}`, String(d), `除数＝被除数÷商：${dividend}÷${q}＝${d}。`);
      if (style === 2) return fill(`想一想：（ ）÷ ${d} ＝ ${q}`, String(dividend), `被除数＝商×除数：${q}×${d}＝${dividend}。`);
      if (style === 3) {
        return fill(`${dividend} 里面有几个 ${d}？`, String(q), `求包含几个，用除法：${dividend}÷${d}＝${q}。`);
      }
      return fill(`把 ${dividend} 个物品平均分成 ${d} 份，每份有多少个？`, String(q), `平均分用除法：${dividend}÷${d}＝${q}。`);
    }
    if (style <= 1) return fill(`算一算：${dividend} ÷ ${d} 的商是（ ）。`, String(q), `${d}×${q}＝${d * q}，${dividend}－${d * q}＝${r}＜${d}，商是 ${q}。`);
    if (style === 2) return fill(`算一算：${dividend} ÷ ${d} 的余数是（ ）。`, String(r), `${dividend}÷${d}＝${q}……${r}，余数是 ${r}。`);
    if (style === 3) {
      return choice(rng, `${dividend} ÷ ${d} ＝ ${q} ……（ ），余数可能是下面哪一个？`, [String(r), String(d), String(d + r)], String(r), `余数一定要比除数 ${d} 小，${dividend}－${d * q}＝${r}。`);
    }
    return fill(`每 ${d} 个装一盒，${dividend} 个可以装满多少盒？还剩几个？（填盒数）`, String(q), `${dividend}÷${d}＝${q}……${r}，可以装满 ${q} 盒。`);
  });
};

// ---------------- 混合运算 / 四则运算 ----------------
export const mixedOps: Gen = (rng, params, count, level) => {
  const p = P(params);
  const max = p.max ?? 100;
  const factorMax = p.factorMax ?? Math.min(9, Math.max(4, Math.floor(Math.sqrt(max))));
  const contexts = p.contexts ?? ["本", "个", "支", "颗"];
  return uniqueQuestions(rng, count, () => {
    const roll = rng.int(0, 6);
    const a = rng.int(2, Math.min(20, max));
    const b = rng.int(2, factorMax);
    const c = rng.int(2, factorMax);
    if (roll === 0) {
      const res = a + b * c;
      if (res > max + 20) return null;
      return fill(`算一算：${a} ＋ ${b} × ${c} ＝（ ）`, String(res), `先算乘法，再算加法：${b}×${c}＝${b * c}，${a}＋${b * c}＝${res}。`);
    }
    if (roll === 1) {
      const product = b * c;
      const sub = rng.int(1, Math.min(product - 1, 30));
      if (product - sub < 0) return null;
      return fill(`算一算：${b} × ${c} － ${sub} ＝（ ）`, String(product - sub), `先算乘法，再算减法：${b}×${c}＝${product}，${product}－${sub}＝${product - sub}。`);
    }
    if (roll === 2) {
      const k = rng.int(2, factorMax);
      const div = b * k;
      const res = a + k;
      if (res > max + 20) return null;
      return fill(`算一算：${a} ＋ ${div} ÷ ${b} ＝（ ）`, String(res), `先算除法，再算加法：${div}÷${b}＝${k}，${a}＋${k}＝${res}。`);
    }
    if (roll === 3) {
      if (level === 0) return null;
      const res = (a + b) * c;
      return fill(`算一算：（${a} ＋ ${b}）× ${c} ＝（ ）`, String(res), `有括号先算括号里的：${a}＋${b}＝${a + b}，${a + b}×${c}＝${res}。`);
    }
    if (roll === 4) {
      if (level === 0) return null;
      const d = rng.int(1, Math.max(1, a - 1));
      const res = (a - d) * c;
      return fill(`算一算：（${a} － ${d}）× ${c} ＝（ ）`, String(res), `先算括号里的：${a}－${d}＝${a - d}，${a - d}×${c}＝${res}。`);
    }
    if (roll === 5) {
      const d = rng.int(2, factorMax);
      const res = a * b - c * d;
      if (res < 0) return null;
      return fill(`算一算：${a} × ${b} － ${c} × ${d} ＝（ ）`, String(res), `两个乘法可以同时算：${a}×${b}＝${a * b}，${c}×${d}＝${c * d}，${a * b}－${c * d}＝${res}。`);
    }
    if (p.story === false) return null;
    const unit = rng.pick(contexts);
    if (level === 0) {
      const pack = rng.int(2, factorMax);
      const boxes = rng.int(2, factorMax);
      const extra = rng.int(1, 10);
      return fill(`每盒有 ${pack} ${unit}，买了 ${boxes} 盒，又买了 ${extra} ${unit}，一共多少${unit}？`, String(pack * boxes + extra), `先算 ${boxes} 盒有多少：${pack}×${boxes}＝${pack * boxes}，再加 ${extra}：${pack * boxes + extra}。`);
    }
    if (level === 1) {
      const groups = rng.int(2, factorMax);
      const per = rng.int(2, factorMax);
      const take = rng.int(1, Math.min(per - 1, 5));
      const left = groups * (per - take);
      if (left <= 0) return null;
      return fill(`有 ${groups * per} ${unit}，平均分成 ${groups} 组后，每组拿走 ${take} ${unit}，每组还剩多少${unit}？`, String(left), `每组原来有 ${per} ${unit}，拿走 ${take} ${unit}，还剩 ${per - take} ${unit}。`);
    }
    const price = rng.int(2, 9);
    const count1 = rng.int(2, 8);
    const pay = 100;
    const change = pay - price * count1;
    if (change <= 0) return null;
    return fill(`每本练习本 ${price} 元，买 ${count1} 本，付 100 元，应找回多少元？`, String(change), `先算花去多少：${price}×${count1}＝${price * count1} 元，再算找回：100－${price * count1}＝${change} 元。`);
  });
};

// ---------------- 运算定律 / 简便计算 ----------------
export const operationLaws: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "mixed";
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 7);
    if (kind === 0) {
      const a = rng.int(2, 8) * 10 + rng.int(1, 9);
      const b = rng.int(1, 8) * 10 + rng.int(1, 9);
      const ans = a + b;
      return fill(`根据加法交换律填空：${a} ＋ ${b} ＝ ${b} ＋（ ）`, String(a), `交换两个加数的位置，和不变，填 ${a}。`);
    }
    if (kind === 1) {
      const a = rng.int(11, 60);
      const b = rng.int(11, 40);
      if (a === b) return null;
      const res = a + b;
      return fill(`运用加法交换律，算一算：${a} ＋ ${b} ＝（ ）`, String(res), `交换位置再算，结果不变：${a}＋${b}＝${res}。`);
    }
    if (kind === 2) {
      const a = rng.int(2, 9) * 4;
      const c = 100 - a > 10 ? 100 - a : rng.int(5, 20);
      const b = rng.int(11, 90);
      const total = a + b + c;
      return fill(`用简便方法算：${a} ＋ ${b} ＋ ${c} ＝（ ）`, String(total), `先把 ${a} 和 ${c} 相加得 ${a + c}，再加 ${b}，得 ${total}。`);
    }
    if (kind === 3) {
      const a = 25;
      const b = rng.int(3, 19);
      const c = 4;
      const res = a * c * b;
      return fill(`用简便方法算：${a} × ${b} × ${c} ＝（ ）`, String(res), `${a}×${c}＝${a * c}，再乘 ${b}，得 ${res}。`);
    }
    if (kind === 4) {
      const a = 125;
      const b = rng.int(3, 17);
      const c = 8;
      const res = a * c * b;
      return fill(`用简便方法算：${a} × ${b} × ${c} ＝（ ）`, String(res), `${a}×${c}＝${a * c}，再乘 ${b}，得 ${res}。`);
    }
    if (kind === 5) {
      const a = rng.int(11, 99);
      const res = a * 100;
      return fill(`用乘法分配律简算：${a} × 99 ＋ ${a} ＝（ ）`, String(res), `${a}×99＋${a}×1＝${a}×（99＋1）＝${a}×100＝${res}。`);
    }
    if (kind === 6) {
      const a = rng.int(11, 49);
      const b = rng.int(2, 9);
      const c = rng.int(2, 9);
      const res = a * (b + c);
      return fill(`用乘法分配律简算：${a} × ${b} ＋ ${a} × ${c} ＝（ ）`, String(res), `${a}×${b}＋${a}×${c}＝${a}×（${b}＋${c}）＝${a}×${b + c}＝${res}。`);
    }
    const a = rng.int(11, 40);
    const res = a * 101 - a;
    return fill(`用乘法分配律简算：${a} × 101 － ${a} ＝（ ）`, String(res), `${a}×101－${a}×1＝${a}×（101－1）＝${a}×100＝${res}。`);
  });
};

// ---------------- 数量关系 / 应用题 ----------------
export const wordProblems: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "addsub";
  const max = p.max ?? 100;
  const contexts = [
    { name: "故事书", unit: "本", take: "借出" },
    { name: "苹果", unit: "个", take: "吃了" },
    { name: "铅笔", unit: "支", take: "用去" },
    { name: "气球", unit: "个", take: "送给小朋友" },
    { name: "花", unit: "朵", take: "卖出" }
  ];
  const unitOf = (ctx: { name: string; unit: string }) => ctx.unit;
  return uniqueQuestions(rng, count, () => {
    const ctx = rng.pick(contexts);
    if (mode === "addsub") {
      const a = rng.int(3, Math.max(5, Math.floor(max * 0.7)));
      const b = rng.int(2, Math.max(2, Math.min(a, Math.floor(max * 0.3) || 2)));
      if (rng.chance(0.5)) {
        return fill(`图书角有 ${a} ${unitOf(ctx)}${ctx.name}，又买来 ${b} ${unitOf(ctx)}，现在一共有多少${unitOf(ctx)}？`, String(a + b), `求一共有多少，用加法：${a}＋${b}＝${a + b}。`);
      }
      return fill(`小明有 ${a} ${unitOf(ctx)}${ctx.name}，送给小红 ${b} ${unitOf(ctx)}，还剩多少${unitOf(ctx)}？`, String(a - b), `求还剩多少，用减法：${a}－${b}＝${a - b}。`);
    }
    if (mode === "multdiv") {
      const groups = rng.int(2, 9);
      const per = rng.int(2, 9);
      if (rng.chance(0.5)) {
        return fill(`每盒有 ${per} ${unitOf(ctx)}${ctx.name}，${groups} 盒一共多少${unitOf(ctx)}？`, String(groups * per), `求几个几，用乘法：${groups}×${per}＝${groups * per}。`);
      }
      const total = groups * per;
      return fill(`把 ${total} 个${ctx.name}平均分给 ${groups} 个小朋友，每人分到几个？`, String(per), `平均分用除法：${total}÷${groups}＝${per}。`);
    }
    if (mode === "twoStep") {
      const price = rng.int(2, 9);
      const num = rng.int(2, 8);
      const extra = rng.int(1, 20);
      const kind = rng.int(0, 2);
      if (kind === 0) return fill(`每支铅笔 ${price} 元，买 ${num} 支，付出 ${price * num + extra} 元，应找回多少元？`, String(extra), `先算一共多少元：${price}×${num}＝${price * num}，再算找回：${price * num + extra}－${price * num}＝${extra}。`);
      if (kind === 1) {
        if (num * price <= extra) return null;
        return fill(`每盒有 ${num} ${unitOf(ctx)}${ctx.name}，买了 ${price} 盒，${ctx.take} ${extra} ${unitOf(ctx)}，还剩多少${unitOf(ctx)}？`, String(num * price - extra), `先算一共有 ${num}×${price}＝${num * price} ${unitOf(ctx)}，再减去 ${extra}，剩 ${num * price - extra} ${unitOf(ctx)}。`);
      }
      if (price * num >= 50) return null;
      return fill(`一本书 ${price} 元，一套 ${num} 本，买一套付出 50 元，找回多少元？`, String(50 - price * num), `先算一套的价钱：${price}×${num}＝${price * num} 元，找回 50－${price * num}＝${50 - price * num} 元。`);
    }
    if (mode === "piecewise") {
      // 分段计费：基础量以内 a 元/单位，超出部分 b 元/单位
      const base = rng.pick([8, 10, 12]);
      const basePrice = rng.int(2, 4);
      const overPrice = basePrice + rng.int(1, 3);
      const used = base + rng.int(1, 9);
      const total = base * basePrice + (used - base) * overPrice;
      const kinds = [
        { name: "水费", unit: "吨", use: `小明家本月用水 ${used} 吨` },
        { name: "电费", unit: "千瓦时", use: `小明家本月用电 ${used} 千瓦时` },
        { name: "停车费", unit: "小时", use: `爸爸本月停车 ${used} 小时` }
      ];
      const kind = rng.pick(kinds);
      return fill(`某市${kind.name}收费标准：每月不超过 ${base} ${kind.unit}的部分，每${kind.unit} ${basePrice} 元；超过部分每${kind.unit} ${overPrice} 元。${kind.use}，应缴多少元？`, String(total), `前 ${base} ${kind.unit}：${base}×${basePrice}＝${base * basePrice} 元；超出 ${used - base} ${kind.unit}：${used - base}×${overPrice}＝${(used - base) * overPrice} 元；共 ${total} 元。`);
    }
    // 综合两步数量关系
    const kind = rng.int(0, 4);
    if (kind === 0) {
      const k = rng.int(1, 3);
      const outHours = 4 * k;
      return fill(`一辆汽车从甲地到乙地，去时每小时行 60 千米，行了 ${outHours} 小时；返回时每小时行 80 千米。返回需要多少小时？`, String(3 * k), `甲、乙两地相距 60×${outHours}＝${60 * outHours} 千米，返回时间＝路程÷速度＝${60 * outHours}÷80＝${3 * k} 小时。`);
    }
    if (kind === 1) {
      const a = rng.int(3, 9);
      const b = rng.int(2, 6);
      const c = rng.int(2, 9);
      return fill(`一箱苹果有 ${a} 个，买了 ${b} 箱，又买了 ${c} 个散装的，一共多少个？`, String(a * b + c), `先算成箱的：${a}×${b}＝${a * b}，再加散装 ${c} 个，共 ${a * b + c} 个。`);
    }
    if (kind === 2) {
      const total = rng.int(4, 12) * rng.int(2, 5);
      const group = rng.int(2, 5);
      return fill(`有 ${total} ${unitOf(ctx)}${ctx.name}，平均分给 ${group} 个小组，每组分几${unitOf(ctx)}？`, String(total / group), `平均分用除法：${total}÷${group}＝${total / group}。`);
    }
    if (kind === 3) {
      const a = rng.int(10, 30);
      const b = rng.int(2, 9);
      return fill(`果园里有苹果树 ${a} 棵，梨树的棵数是苹果树的 ${b} 倍，两种树一共有多少棵？`, String(a + a * b), `梨树有 ${a}×${b}＝${a * b} 棵，两种共 ${a}＋${a * b}＝${a + a * b} 棵。`);
    }
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    return fill(`一根绳子长 ${a * b} 米，平均剪成 ${b} 段，每段长多少米？`, String(a), `平均分用除法：${a * b}÷${b}＝${a} 米。`);
  });
};

// ---------------- 简易方程 / 用字母表示数 ----------------
export const algebra: Gen = (rng, params, count, level) => {
  const p = P(params);
  const allowSolve = p.solve ?? true;
  const allowLetters = p.letters ?? true;
  const allowEval = p.eval ?? true;
  const letterItems = () => {
    const n = rng.int(2, 9);
    const m = rng.int(2, 9);
    const k = rng.int(2, 9);
    const items = [
      { text: `一本笔记本 x 元，买 ${n} 本一共（ ）元`, opts: [`${n}x`, `x＋${n}`, `x÷${n}`], right: `${n}x` },
      { text: `小明有 x 张卡片，比小红多 ${n} 张，小红有（ ）张`, opts: [`x－${n}`, `x＋${n}`, `${n}x`], right: `x－${n}` },
      { text: `一根彩带长 x 米，用去 ${n} 米，还剩（ ）米`, opts: [`x－${n}`, `x＋${n}`, `${n}x`], right: `x－${n}` },
      { text: `每支笔 a 元，买 ${n} 支一共（ ）元`, opts: [`${n}a`, `a＋${n}`, `a÷${n}`], right: `${n}a` },
      { text: `一个数的 ${n} 倍是 y，这个数是（ ）`, opts: [`y÷${n}`, `${n}y`, `y－${n}`], right: `y÷${n}` },
      { text: `正方形边长是 a 米，周长是（ ）米`, opts: [`4a`, `a²`, `2a`], right: `4a` },
      { text: `长方形长 a 厘米、宽 b 厘米，面积是（ ）平方厘米`, opts: [`ab`, `a＋b`, `2(a＋b)`], right: `ab` },
      { text: `比 x 的 ${m} 倍多 ${k} 的数是（ ）`, opts: [`${m}x＋${k}`, `${m}x－${k}`, `x÷${m}＋${k}`], right: `${m}x＋${k}` }
    ];
    return items;
  };
  return uniqueQuestions(rng, count, () => {
    const canSolve = allowSolve && (!allowLetters || !allowEval || level > 0 || rng.chance(0.35));
    const modeRoll = rng.next();
    if (allowEval && modeRoll < 0.3) {
      const v = rng.int(1, 12);
      const a = rng.int(2, 9);
      const b = rng.int(1, 12);
      const res = a * v + b;
      return fill(`当 x＝${v} 时，${a}x＋${b} 的值是多少？`, String(res), `把 x 换成 ${v}：${a}×${v}＋${b}＝${res}。`);
    }
    if (allowLetters && modeRoll < 0.55) {
      const item = rng.pick(letterItems());
      return choice(rng, item.text, item.opts, item.right, `根据数量关系用字母表示，结果是 ${item.right}。`);
    }
    if (!canSolve) return null;
    const type = rng.int(0, 4);
    const x = rng.int(2, 20);
    if (type === 0) {
      const a = rng.int(2, 20);
      return fill(`解方程：x＋${a}＝${x + a}，x＝（ ）`, String(x), `两边同时减去 ${a}：x＝${x + a}－${a}＝${x}。`);
    }
    if (type === 1) {
      const a = rng.int(2, Math.min(15, x - 1));
      return fill(`解方程：x－${a}＝${x - a}，x＝（ ）`, String(x), `两边同时加上 ${a}：x＝${x - a}＋${a}＝${x}。`);
    }
    if (type === 2) {
      const a = rng.int(2, 9);
      return fill(`解方程：${a}x＝${a * x}，x＝（ ）`, String(x), `两边同时除以 ${a}：x＝${a * x}÷${a}＝${x}。`);
    }
    if (type === 3) {
      const a = rng.int(2, 6);
      return fill(`解方程：x÷${a}＝${x}，x＝（ ）`, String(a * x), `两边同时乘 ${a}：x＝${x}×${a}＝${a * x}。`);
    }
    const a = rng.int(2, 6);
    const b = rng.int(1, 9);
    return fill(`解方程：${a}x＋${b}＝${a * x + b}，x＝（ ）`, String(x), `先两边同时减去 ${b}：${a}x＝${a * x}；再同时除以 ${a}：x＝${x}。`);
  });
};
