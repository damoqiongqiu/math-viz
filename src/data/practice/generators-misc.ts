// @ts-nocheck
/** 因数倍数、负数、奇偶性等专题生成器。 */
import type { PracticeQuestion } from "./types.ts";
import type { PracticeRng } from "./rng.ts";
import { choice, fill, uniqueQuestions } from "./build.ts";

type Gen = (rng: PracticeRng, params: any, count: number, level: number) => PracticeQuestion[];

function divisors(n: number): number[] {
  const out: number[] = [];
  for (let i = 1; i <= n; i += 1) if (n % i === 0) out.push(i);
  return out;
}
function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i += 1) if (n % i === 0) return false;
  return true;
}

export const factorMultiple: Gen = (rng, params, count, level) => {
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 7);
    if (kind === 0) {
      const n = rng.pick([12, 16, 18, 20, 24, 36, 28, 30]);
      const ds = divisors(n);
      return fill(`${n} 一共有多少个因数？`, String(ds.length), `按顺序找 ${n} 的因数：${ds.join("、")}，共 ${ds.length} 个。`);
    }
    if (kind === 1) {
      const n = rng.int(2, 9);
      const k = rng.int(2, 9);
      const target = n * k;
      const opts = [String(target), String(target + n), String(target - n)].filter(x => Number(x) > 0);
      return choice(rng, `下面哪个数是 ${n} 的倍数？`, opts, String(target), `${target}÷${n}＝${k}，没有余数，所以 ${target} 是 ${n} 的倍数。`);
    }
    if (kind === 2) {
      const options = ["2", "3", "5"];
      const rules = [
        { rule: "个位上是 0、2、4、6、8 的数", d: "2" },
        { rule: "各位上数的和是 3 的倍数", d: "3" },
        { rule: "个位上是 0 或 5 的数", d: "5" }
      ];
      const item = rng.pick(rules);
      return choice(rng, `${item.rule}，这个数是（ ）的倍数。`, options, item.d, `根据 ${item.d} 的倍数特征判断。`);
    }
    if (kind === 3) {
      const n = rng.int(2, 50);
      const prime = isPrime(n);
      return choice(rng, `${n} 是（ ）。`, ["质数", "合数", "既不是质数也不是合数"], n === 1 ? "既不是质数也不是合数" : prime ? "质数" : "合数", n === 1 ? "1 既不是质数也不是合数。" : prime ? `${n} 只有 1 和它本身两个因数，是质数。` : `${n} 除了 1 和它本身还有别的因数，是合数。`);
    }
    if (kind === 4) {
      const n = rng.int(10, 60);
      const even = n % 2 === 0;
      return choice(rng, `${n} 是（ ）。`, ["奇数", "偶数"], even ? "偶数" : "奇数", `个位上是 ${n % 10}，${even ? "是偶数" : "是奇数"}。`);
    }
    if (kind === 5) {
      const a = rng.int(2, 12);
      const b = rng.int(2, 12);
      const common = (x: number, y: number) => {
        const ds = divisors(x).filter(d => y % d === 0);
        return ds[ds.length - 1] ?? 1;
      };
      const g = common(a, b);
      return fill(`${a} 和 ${b} 的最大公因数是多少？`, String(g), `${a} 的因数和 ${b} 的因数中，公有的最大因数是 ${g}。`);
    }
    if (kind === 6) {
      const a = rng.int(2, 8);
      const b = rng.int(2, 8);
      const l = (a * b) / ((x => { let p = x; let q = a; while (q) [p, q] = [q, p % q]; return p || 1; })(b));
      return fill(`${a} 和 ${b} 的最小公倍数是多少？`, String(l), `${a} 的倍数和 ${b} 的倍数中，最小的公倍数是 ${l}。`);
    }
    const n = rng.int(2, 9);
    const m = rng.int(2, 9);
    const l = (n * m) / (() => { let p = n; let q = m; while (q) [p, q] = [q, p % q]; return p || 1; })();
    if (rng.chance(0.5)) return fill(`既是 ${n} 的倍数又是 ${m} 的倍数的最小两位数可能是多少？`, String(l), `${n} 和 ${m} 的最小公倍数是 ${l}。`);
    const target = l * rng.int(1, 5);
    return fill(`${n} 和 ${m} 的公倍数中，${target} 是第几个？`, String(target / l), `${n} 和 ${m} 的最小公倍数是 ${l}，${target}÷${l}＝${target / l}。`);
  });
};

export const negativeMath: Gen = (rng, params, count, level) => {
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 6);
    if (kind === 0) {
      const a = rng.int(-15, 15);
      const b = rng.int(-15, 15);
      if (a === b) return null;
      const larger = Math.max(a, b);
      return fill(`在 ${a} 和 ${b} 中，较大的数是（ ）。`, String(larger), `正数大于 0，负数小于 0；两个负数比较，绝对值小的反而大，较大的是 ${larger}。`, { inputMode: "text" });
    }
    if (kind === 1) {
      const t = rng.int(-15, 15);
      if (t === 0) return null;
      return fill(`零下 ${Math.abs(t)}℃ 通常记作（ ）℃（填带符号的数）。`, `-${Math.abs(t)}`, `零下温度用负数表示，零下 ${Math.abs(t)}℃ 记作 -${Math.abs(t)}℃。`, { inputMode: "text" });
    }
    if (kind === 2) {
      const a = rng.int(-10, 10);
      if (a === 0) return null;
      return fill(`如果向东走 ${Math.abs(a)} 米记作 +${Math.abs(a)} 米，那么向西走 ${Math.abs(a)} 米记作（ ）米。`, `-${Math.abs(a)}`, `向东和向西是相反意义的量，向东记为正，向西就记为负。`, { inputMode: "text" });
    }
    if (kind === 3) {
      const a = rng.int(-12, 12);
      if (a === 0) return null;
      return fill(`${a} 的相反数是（ ）。`, String(-a), `只有符号不同的两个数互为相反数，${a} 的相反数是 ${-a}。`, { inputMode: "text" });
    }
    if (kind === 4) {
      const a = rng.int(-20, -1);
      return fill(`|${a}| ＝（ ）。`, String(Math.abs(a)), `负数的绝对值是它的相反数，|${a}|＝${Math.abs(a)}。`, { inputMode: "text" });
    }
    if (kind === 5) {
      const a = rng.int(-20, -1);
      const b = rng.int(1, 20);
      return choice(rng, `比较大小：${a} ○ ${b}，○里应填（ ）。`, ["＞", "＜", "＝"], "＜", `负数小于正数，${a}＜${b}。`);
    }
    const t = rng.int(-10, 10);
    if (t === 0) return null;
    return choice(rng, `温度计上 ${t}℃ 表示（ ）。`, [t > 0 ? `零上 ${t}℃` : `零下 ${Math.abs(t)}℃`, t > 0 ? `零下 ${t}℃` : `零上 ${Math.abs(t)}℃`, "0℃"], t > 0 ? `零上 ${t}℃` : `零下 ${Math.abs(t)}℃`, `正数表示零上温度，负数表示零下温度。`);
  });
};

export const parityMath: Gen = (rng, params, count, level) => {
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 4);
    if (kind === 0) {
      const a = rng.int(1, 50);
      const b = rng.int(1, 50);
      const sum = a + b;
      return choice(rng, `${a}＋${b} 的和是（ ）。`, ["奇数", "偶数"], sum % 2 === 0 ? "偶数" : "奇数", `奇数＋奇数＝偶数，偶数＋偶数＝偶数，奇数＋偶数＝奇数；${a}＋${b}＝${sum}，是${sum % 2 === 0 ? "偶" : "奇"}数。`);
    }
    if (kind === 1) {
      const n = rng.int(2, 8);
      const allOdd = rng.chance(0.5);
      return choice(rng, `${n} 个${allOdd ? "奇数" : "偶数"}相加，和是（ ）。`, ["奇数", "偶数"], allOdd ? (n % 2 === 0 ? "偶数" : "奇数") : "偶数", allOdd ? `奇数个奇数相加得奇数，偶数个奇数相加得偶数；${n} 个奇数相加，${n % 2 === 0 ? "得偶数" : "得奇数"}。` : "无论多少个偶数相加，和都是偶数。");
    }
    if (kind === 2) {
      const n = rng.int(3, 12);
      const sum = (n * (n + 1)) / 2;
      return choice(rng, `1＋2＋3＋…＋${n} 的和是（ ）。`, ["奇数", "偶数"], sum % 2 === 0 ? "偶数" : "奇数", `连续整数求和：${n}×${n + 1}÷2＝${sum}，${sum % 2 === 0 ? "是偶数" : "是奇数"}。`);
    }
    if (kind === 3) {
      const a = rng.int(2, 20);
      const b = rng.int(2, 20);
      const prod = a * b;
      return choice(rng, `${a}×${b} 的积是（ ）。`, ["奇数", "偶数"], prod % 2 === 0 ? "偶数" : "奇数", `${a}×${b}＝${prod}，${prod % 2 === 0 ? "是偶数" : "是奇数"}。`);
    }
    const n = rng.int(1, 6);
    return fill(`1＋3＋5＋…＋${2 * n - 1} 的和是奇数还是偶数？填“奇”或“偶”。`, n % 2 === 0 ? "偶" : "奇", `${n} 个奇数相加，${n % 2 === 0 ? "偶数个奇数相加得偶数" : "奇数个奇数相加得奇数"}。`, { inputMode: "text" });
  });
};
