// @ts-nocheck
/** 量与计量、图形与几何、位置运动、统计概率、综合实践类生成器。 */
import type { PracticeQuestion } from "./types.ts";
import type { PracticeRng } from "./rng.ts";
import { choice, fill, gcd, uniqueQuestions } from "./build.ts";
import { fmtDecimal } from "./rng.ts";

type Gen = (rng: PracticeRng, params: any, count: number, level: number) => PracticeQuestion[];
const P = (params: any) => params ?? {};

// ---------------- 长度 / 质量 / 面积单位换算 ----------------
export const unitConvert: Gen = (rng, params, count, level) => {
  const p = P(params);
  const family = p.family ?? "length";
  const estimate = p.estimate ?? true;
  const compound = p.compound ?? true;
  if (family === "mass") {
    const scenarios = [
      ["一个鸡蛋约重 50（ ）", "克", ["克", "千克", "吨"]],
      ["一袋大米约重 25（ ）", "千克", ["克", "千克", "吨"]],
      ["一枚硬币约重 6（ ）", "克", ["克", "千克", "吨"]],
      ["一个苹果约重 200（ ）", "克", ["克", "千克", "吨"]],
      ["小明的体重约是 30（ ）", "千克", ["克", "千克", "吨"]],
      ["一头大象约重 4（ ）", "吨", ["克", "千克", "吨"]],
      ["一袋盐约重 500（ ）", "克", ["克", "千克", "吨"]],
      ["一个西瓜约重 4（ ）", "千克", ["克", "千克", "吨"]],
      ["一辆卡车载重约 5（ ）", "吨", ["克", "千克", "吨"]]
    ];
    return uniqueQuestions(rng, count, () => {
      const kind = rng.int(0, level === 0 ? 3 : 5);
      if (kind === 0) {
        const n = rng.int(2, 9);
        return fill(`${n} 千克 ＝（ ）克`, String(n * 1000), `1 千克＝1000 克，${n} 千克就是 ${n * 1000} 克。`);
      }
      if (kind === 1) {
        const n = rng.int(2, 9);
        return fill(`${n * 1000} 克 ＝（ ）千克`, String(n), `1000 克＝1 千克，${n * 1000} 克里面有 ${n} 个 1000 克，是 ${n} 千克。`);
      }
      if (kind === 2) {
        const a = rng.int(1, 5);
        const b = rng.int(1, 9) * 100;
        return fill(`${a} 千克 ${b} 克 ＝（ ）克`, String(a * 1000 + b), `${a} 千克＝${a * 1000} 克，再加 ${b} 克，共 ${a * 1000 + b} 克。`);
      }
      if (kind === 3) {
        const a = rng.int(2, 6);
        const q = rng.int(100, 900);
        const b = rng.int(1, 9) * 100;
        return fill(`${a * 1000 + b} 克 ＝（ ）千克（ ）克，先填千克数。`, String(a), `${a * 1000 + b} 克里面有 ${a} 个 1000 克，所以是 ${a} 千克 ${b} 克。`);
      }
      if (kind === 4) {
        const a = rng.int(2, 6);
        const b = rng.int(1, 8);
        const left = a * 1000;
        const right = b * 1000 - rng.int(1, 5) * 100;
        return choice(rng, `比较大小：${a} 千克 ○ ${right} 克，○里应填（ ）。`, ["＞", "＜", "＝"], left > right ? "＞" : left < right ? "＜" : "＝", `都化成克再比较：${a} 千克＝${left} 克，${left} ${left > right ? "＞" : left < right ? "＜" : "＝"} ${right} 克。`);
      }
      const s = rng.pick(scenarios);
      return choice(rng, `在括号里填上合适的质量单位：${s[0]}`, s[2] as string[], s[1] as string, `根据生活经验判断，应填“${s[1]}”。`);
    });
  }
  if (family === "area") {
    return uniqueQuestions(rng, count, () => {
      const kind = rng.int(0, level === 0 ? 2 : 4);
      if (kind === 0) {
        const n = rng.int(2, 9);
        return fill(`${n} 公顷 ＝（ ）平方米`, String(n * 10000), `1 公顷＝10000 平方米，${n} 公顷是 ${n * 10000} 平方米。`);
      }
      if (kind === 1) {
        const n = rng.int(2, 9);
        return fill(`${n} 平方千米 ＝（ ）公顷`, String(n * 100), `1 平方千米＝100 公顷，${n} 平方千米是 ${n * 100} 公顷。`);
      }
      if (kind === 2) {
        const n = rng.int(2, 9) * 10000;
        return fill(`${n} 平方米 ＝（ ）公顷`, String(n / 10000), `10000 平方米＝1 公顷，${n} 平方米是 ${n / 10000} 公顷。`);
      }
      if (kind === 3) {
        const a = rng.int(2, 9);
        const b = rng.int(2, 9);
        const opts = ["平方厘米", "平方米", "公顷", "平方千米"];
        const item = rng.pick([
          ["一间教室的面积约是 60（ ）", "平方米"],
          ["天安门广场的面积约是 44（ ）", "公顷"],
          ["我国的陆地面积约是 960 万（ ）", "平方千米"],
          ["一张邮票的面积约是 6（ ）", "平方厘米"]
        ]);
        return choice(rng, `在括号里填上合适的面积单位：${item[0]}`, opts, item[1] as string, `结合生活经验，应填“${item[1]}”。`);
      }
      const n = rng.int(2, 8);
      return fill(`一块长方形果园长 ${n * 200} 米、宽 50 米，面积是多少公顷？`, String((n * 200 * 50) / 10000), `面积＝${n * 200}×50＝${n * 200 * 50} 平方米＝${(n * 200 * 50) / 10000} 公顷。`);
    });
  }
  // 长度单位
  const lengthScenarios: [string, string, string[]][] = [
    ["一张课桌高约 7（ ）", "分米", ["毫米", "厘米", "分米", "米"]],
    ["铅笔长 18（ ）", "厘米", ["毫米", "厘米", "分米", "米"]],
    ["教室长 9（ ）", "米", ["厘米", "分米", "米", "千米"]],
    ["一张银行卡厚约 1（ ）", "毫米", ["毫米", "厘米", "分米", "米"]],
    ["一枚硬币厚约 2（ ）", "毫米", ["毫米", "厘米", "分米", "千米"]],
    ["从家到学校约 2（ ）", "千米", ["米", "千米", "厘米", "分米"]],
    ["爸爸的身高约 175（ ）", "厘米", ["毫米", "厘米", "分米", "米"]],
    ["数学书厚约 8（ ）", "毫米", ["毫米", "厘米", "分米", "米"]],
    ["一根跳绳长约 2（ ）", "米", ["厘米", "分米", "米", "千米"]],
    ["两个城市相距约 120（ ）", "千米", ["米", "千米", "厘米", "分米"]]
  ];
  const bodyItems: [string, string, string[]][] = [
    ["小学生一拃长约 15（ ）", "厘米", ["厘米", "米"]],
    ["小学生一步长约 50（ ）", "厘米", ["厘米", "米"]],
    ["小明身高约 130（ ）", "厘米", ["厘米", "米"]],
    ["一庹（两臂平伸）长约 1（ ）", "米", ["厘米", "米"]],
    ["教室门高约 2（ ）", "米", ["厘米", "米"]],
    ["一支新铅笔长约 18（ ）", "厘米", ["厘米", "米"]]
  ];
  const simpleScenarios: [string, string, string[]][] = [
    ["铅笔长 18（ ）", "厘米", ["厘米", "米"]],
    ["教室长 9（ ）", "米", ["厘米", "米"]],
    ["爸爸的身高约 175（ ）", "厘米", ["厘米", "米"]],
    ["一根跳绳长约 2（ ）", "米", ["厘米", "米"]],
    ["数学书长约 26（ ）", "厘米", ["厘米", "米"]],
    ["黑板长约 4（ ）", "米", ["厘米", "米"]]
  ];
  const simple = p.simple ?? false;
  return uniqueQuestions(rng, count, () => {
    const kind = simple ? rng.pick([0, 1, 5, 6, 8]) : rng.int(0, level === 0 ? 4 : 7);
    if (kind === 0) {
      const n = rng.int(2, 9);
      return fill(`${n} 米 ＝（ ）厘米`, String(n * 100), `1 米＝100 厘米，${n} 米＝${n * 100} 厘米。`);
    }
    if (kind === 1) {
      const n = rng.int(2, 9);
      return fill(`${n * 100} 厘米 ＝（ ）米`, String(n), `100 厘米＝1 米，${n * 100} 厘米＝${n} 米。`);
    }
    if (kind === 8) {
      const pool = simple ? simpleScenarios : lengthScenarios;
      const item = rng.pick(p.body ? bodyItems : pool);
      return choice(rng, `在括号里填上合适的长度单位：${item[0]}`, item[2], item[1], `根据物体实际长度，应填“${item[1]}”。`);
    }
    if (kind === 2) {
      const n = rng.int(2, 9);
      return fill(`${n} 分米 ＝（ ）厘米`, String(n * 10), `1 分米＝10 厘米，${n} 分米＝${n * 10} 厘米。`);
    }
    if (kind === 3) {
      const n = rng.int(2, 9);
      return fill(`${n} 厘米 ＝（ ）毫米`, String(n * 10), `1 厘米＝10 毫米，${n} 厘米＝${n * 10} 毫米。`);
    }
    if (kind === 4) {
      const n = rng.int(2, 9);
      return fill(`${n} 千米 ＝（ ）米`, String(n * 1000), `1 千米＝1000 米，${n} 千米＝${n * 1000} 米。`);
    }
    if (kind === 5) {
      const a = rng.int(1, 3);
      const b = rng.int(1, 9) * 10;
      return fill(`${a} 米 ${b} 厘米 ＝（ ）厘米`, String(a * 100 + b), `${a} 米＝${a * 100} 厘米，再加 ${b} 厘米，共 ${a * 100 + b} 厘米。`);
    }
    if (kind === 6) {
      const m = rng.int(2, 5);
      const cm = rng.int(1, 9) * 10;
      const left = m * 100;
      const right = m * 100 - cm;
      return choice(rng, `比较大小：${m} 米 ○ ${right} 厘米，○里应填（ ）。`, ["＞", "＜", "＝"], left > right ? "＞" : left < right ? "＜" : "＝", `统一成厘米：${m} 米＝${left} 厘米，${left} ${left > right ? "＞" : left < right ? "＜" : "＝"} ${right} 厘米。`);
    }
    const pool = simple ? simpleScenarios : lengthScenarios;
    if (!estimate) return null;
    const item = rng.pick(p.body ? bodyItems : pool);
    return choice(rng, `在括号里填上合适的长度单位：${item[0]}`, item[2], item[1], `根据物体实际长度，应填“${item[1]}”。`);
  });
};

// ---------------- 时间 / 钟表 / 年月日 ----------------
export const timeDate: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "hm";
  return uniqueQuestions(rng, count, () => {
    if (mode === "clock") {
      const kind = rng.int(0, 3);
      if (kind === 0) {
        const h = rng.int(1, 12);
        return fill(`钟面上分针指向 12，时针指向 ${h}，是（ ）时。`, String(h), `分针指向 12 表示整时，时针指向 ${h} 就是 ${h} 时。`);
      }
      if (kind === 1) {
        const h = rng.int(1, 11);
        return fill(`钟面上分针指向 6，时针在 ${h} 和 ${h + 1} 之间，是（ ）时半。填“几时半”中的“几”。`, String(h), `分针指向 6 表示半时，时针刚过 ${h}，是 ${h} 时半。`);
      }
      if (kind === 2) {
        const h = rng.int(1, 10);
        const add = rng.int(1, 3);
        const res = h + add > 12 ? h + add - 12 : h + add;
        return fill(`${h} 时再过 ${add} 小时，是（ ）时。`, String(res), `从 ${h} 时往后数 ${add} 小时，是 ${res} 时。`);
      }
      const h1 = rng.int(1, 8);
      const h2 = h1 + rng.int(1, 4);
      return fill(`从 ${h1} 时到 ${h2} 时，经过了（ ）小时。`, String(h2 - h1), `经过的时间＝结束时刻－开始时刻：${h2}－${h1}＝${h2 - h1} 小时。`);
    }
    if (mode === "hm") {
      const kind = rng.int(0, 5);
      if (kind === 0) {
        const n = rng.int(2, 5);
        return fill(`${n} 时 ＝（ ）分`, String(n * 60), `1 时＝60 分，${n} 时＝${n * 60} 分。`);
      }
      if (kind === 1) {
        const h = rng.int(1, 3);
        const m = rng.pick([10, 15, 20, 30, 45, 50]);
        return fill(`${h} 时 ${m} 分 ＝（ ）分`, String(h * 60 + m), `${h} 时＝${h * 60} 分，再加 ${m} 分，共 ${h * 60 + m} 分。`);
      }
      if (kind === 2) {
        const h = rng.int(2, 4);
        const m = rng.int(1, 5) * 10;
        const total = h * 60 + m;
        return fill(`${total} 分 ＝ ${h} 时（ ）分`, String(m), `${h} 时＝${h * 60} 分，${total}－${h * 60}＝${m} 分。`);
      }
      if (kind === 3) {
        const h = rng.int(1, 6);
        const m1 = rng.int(1, 4) * 10;
        const dur = rng.pick([10, 15, 20, 25, 30]);
        if (m1 + dur > 55) return null;
        const m2 = m1 + dur;
        return fill(`从 ${h}:${String(m1).padStart(2, "0")} 到 ${h}:${String(m2).padStart(2, "0")}，经过了（ ）分钟。`, String(dur), `同一小时内，结束分钟数减开始分钟数：${m2}－${m1}＝${dur} 分。`);
      }
      if (kind === 4) {
        const h = rng.int(1, 8);
        const m = rng.pick([5, 15, 25, 35, 45]);
        return fill(`时针在 ${h} 和 ${h + 1} 之间，分针指向数字 ${m / 5 + 1}（每大格 5 分钟），是 ${h} 时（ ）分。`, String(m), `分针走 1 大格是 5 分钟，指向数字 ${m / 5 + 1} 表示走了 ${(m / 5) * 5} 分钟。`);
      }
      const m = rng.int(2, 8) * 5;
      return fill(`一节课 ${m} 分钟，课间休息 10 分钟，一节课加课间一共（ ）分钟。`, String(m + 10), `${m}＋10＝${m + 10} 分钟。`);
    }
    if (mode === "hms") {
      const kind = rng.int(0, 5);
      if (kind === 0) {
        const m = rng.int(2, 9);
        return fill(`${m} 分 ＝（ ）秒`, String(m * 60), `1 分＝60 秒，${m} 分＝${m * 60} 秒。`);
      }
      if (kind === 1) {
        const m = rng.int(1, 9);
        const s = rng.int(1, 9) * 5;
        return fill(`${m} 分 ${s} 秒 ＝（ ）秒`, String(m * 60 + s), `${m} 分＝${m * 60} 秒，再加 ${s} 秒，共 ${m * 60 + s} 秒。`);
      }
      if (kind === 2) {
        const m = rng.int(2, 5);
        return fill(`${m * 60} 秒 ＝（ ）分`, String(m), `60 秒＝1 分，${m * 60} 秒是 ${m} 分。`);
      }
      if (kind === 3) {
        const n = rng.int(2, 4);
        return fill(`${n} 时 ＝（ ）分`, String(n * 60), `1 时＝60 分，${n} 时＝${n * 60} 分。`);
      }
      if (kind === 4) {
        const a = rng.int(1, 3);
        const b = rng.int(2, 5) * 10;
        return fill(`${a} 时 ${b} 分 ＝（ ）分`, String(a * 60 + b), `${a} 时＝${a * 60} 分，再加 ${b} 分，共 ${a * 60 + b} 分。`);
      }
      const base = rng.int(12, 18);
      const diff = rng.int(2, 6);
      return fill(`小明跑 50 米用了 ${base} 秒，小红比他多用 ${diff} 秒，小红用了（ ）秒。`, String(base + diff), `小红用的时间＝小明用的时间＋多用时间：${base}＋${diff}＝${base + diff} 秒。`);
    }
    if (mode === "24h") {
      const kind = rng.int(0, 5);
      if (kind === 0) {
        const h = rng.int(1, 11);
        return fill(`下午 ${h} 时用 24 时计时法表示是（ ）时。`, String(h + 12), `下午时刻加 12：${h}＋12＝${h + 12} 时。`);
      }
      if (kind === 1) {
        const h = rng.int(13, 23);
        return fill(`${h} 时是下午（ ）时。`, String(h - 12), `24 时计时法中超过 12 的时刻减去 12：${h}－12＝${h - 12} 时。`);
      }
      if (kind === 2) {
        const start = rng.int(7, 10);
        const b = rng.int(1, 11);
        const end = 12 + b;
        if (end <= start) return null;
        const hours = end - start;
        return fill(`上午 ${start} 时到下午 ${b} 时，经过了（ ）小时。`, String(hours), `下午 ${b} 时＝${end} 时，${end}－${start}＝${hours} 小时。`);
      }
      if (kind === 3) {
        const startH = rng.int(1, 8) + 8;
        const startM = rng.pick([0, 10, 20, 30]);
        const dur = rng.pick([30, 40, 45, 50, 60, 90]);
        const total = startH * 60 + startM + dur;
        const endH = Math.floor(total / 60);
        const endM = total % 60;
        return fill(`一场电影从 ${startH}:${String(startM).padStart(2, "0")} 开始，播放 ${dur} 分钟，结束时是（ ）时（ ）分，请填“时”。`, String(endH), `${startH}:${String(startM).padStart(2, "0")} 经过 ${dur} 分钟后是 ${endH}:${String(endM).padStart(2, "0")}，所以是 ${endH} 时。`);
      }
      if (kind === 4) {
        const h1 = rng.int(8, 11);
        const m1 = rng.pick([0, 10, 20, 30]);
        const dur = rng.pick([30, 40, 45, 50, 70, 90]);
        const startTotal = h1 * 60 + m1;
        const endTotal = startTotal + dur;
        const h2 = Math.floor(endTotal / 60);
        const m2 = endTotal % 60;
        return fill(`从 ${h1}:${String(m1).padStart(2, "0")} 到 ${h2}:${String(m2).padStart(2, "0")}，经过了（ ）分钟。`, String(dur), `先化成分钟：${h2}×60＋${m2}＝${endTotal}，${h1}×60＋${m1}＝${startTotal}，相减得 ${dur} 分钟。`);
      }
      const h = rng.int(1, 11);
      return choice(rng, `下面哪个时刻表示晚上 ${h} 时？`, [`${12 + h}:00`, `${h}:00`, `${24 - h}:00`], `${12 + h}:00`, `晚上 ${h} 时用 24 时计时法是 ${12 + h}:00。`);
    }
    // calendar
    const kind = rng.int(0, 6);
    if (kind === 0) return fill("大月一个月有（ ）天。", "31", "一年中有 7 个大月，大月每月有 31 天。");
    if (kind === 1) {
      const year = rng.pick([2020, 2024, 2028, 2032, 2021, 2023, 2026]);
      const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
      return fill(`${year} 年 2 月有（ ）天。`, leap ? "29" : "28", `${year} ${leap ? "是" : "不是"}闰年，2 月有 ${leap ? "29" : "28"} 天。`);
    }
    if (kind === 2) {
      const leap = rng.chance(0.5);
      return fill(`${leap ? "闰年" : "平年"}全年有（ ）天。`, leap ? "366" : "365", leap ? "闰年全年 366 天。" : "平年全年 365 天。");
    }
    if (kind === 3) return fill("一年有（ ）个小月，小月每月有 30 天。填小月的个数。", "4", "小月有 4 月、6 月、9 月、11 月，共 4 个。");
    if (kind === 4) {
      const quarter = rng.int(1, 4);
      const days = quarter === 1 ? 90 : quarter === 2 ? 91 : quarter === 3 ? 92 : 92;
      return fill(`平年第 ${quarter} 季度有（ ）天。`, String(days), `第 ${quarter} 季度包括：${quarter === 1 ? "1、2、3 月：31＋28＋31＝90 天" : quarter === 2 ? "4、5、6 月：30＋31＋30＝91 天" : quarter === 3 ? "7、8、9 月：31＋31＋30＝92 天" : "10、11、12 月：31＋30＋31＝92 天"}。`);
    }
    if (kind === 5) {
      const day = rng.int(2, 10);
      const span = rng.int(2, 8);
      return fill(`从 ${day} 日到 ${day + span} 日，经过了（ ）天。`, String(span), `${day + span}－${day}＝${span} 天。`);
    }
    const wd = ["一", "二", "三", "四", "五", "六", "日"];
    const start = rng.int(0, 6);
    const plus = rng.int(3, 15);
    const end = (start + plus) % 7;
    return choice(rng, `今天是星期${wd[start]}，再过 ${plus} 天是星期（ ）。`, wd.map(w => `星期${w}`), `星期${wd[end]}`, `${plus}÷7 余 ${plus % 7}，从星期${wd[start]}往后数 ${plus % 7} 天是星期${wd[end]}。`);
  });
};

// ---------------- 人民币 / 购物 ----------------
export const moneyMath: Gen = (rng, params, count, level) => {
  const p = P(params);
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, level === 0 ? 4 : 6);
    if (kind === 0) {
      const n = rng.int(2, 9);
      return fill(`${n} 元 ＝（ ）角`, String(n * 10), `1 元＝10 角，${n} 元＝${n * 10} 角。`);
    }
    if (kind === 1) {
      const n = rng.int(2, 9);
      return fill(`${n} 角 ＝（ ）分`, String(n * 10), `1 角＝10 分，${n} 角＝${n * 10} 分。`);
    }
    if (kind === 2) {
      const n = rng.int(2, 9);
      return fill(`${n} 元 ＝（ ）分`, String(n * 100), `1 元＝100 分，${n} 元＝${n * 100} 分。`);
    }
    if (kind === 3) {
      const a = rng.int(1, 5);
      const b = rng.int(1, 9);
      return fill(`${a} 元 ${b} 角 ＝（ ）角`, String(a * 10 + b), `${a} 元＝${a * 10} 角，再加 ${b} 角，共 ${a * 10 + b} 角。`);
    }
    if (kind === 4) {
      const n = rng.int(2, 9);
      return fill(`${n * 10} 角 ＝（ ）元`, String(n), `10 角＝1 元，${n * 10} 角＝${n} 元。`);
    }
    if (kind === 5) {
      const price = rng.int(2, 12);
      const qty = rng.int(2, 5);
      return fill(`一块橡皮 ${price} 角，买 ${qty} 块一共要多少角？`, String(price * qty), `${price}×${qty}＝${price * qty} 角。`);
    }
    const items = [
      { name: "笔记本", price: rng.int(3, 8), pay: 10 },
      { name: "水彩笔", price: rng.int(6, 12), pay: 20 },
      { name: "书包", price: rng.int(25, 48), pay: 50 }
    ];
    const item = rng.pick(items);
    return fill(`买一个${item.name}要 ${item.price} 元，付了 ${item.pay} 元，应找回多少元？`, String(Math.max(0, item.pay - item.price)), `找回的钱＝付出的钱－商品价钱：${item.pay}－${item.price}＝${Math.max(0, item.pay - item.price)} 元。`);
  });
};

// ---------------- 周长 / 面积 / 多边形面积 ----------------
export const areaPerimeter: Gen = (rng, params, count, level) => {
  const p = P(params);
  const shapes: string[] = p.shapes ?? ["rect", "square", "triangle", "parallelogram", "trapezoid"];
  const asks: string[] = p.ask ?? ["area", "perimeter", "side"];
  return uniqueQuestions(rng, count, () => {
    const shape = rng.pick(shapes);
    const allowedAsks = asks.filter(a => {
      if (a === "area") return true;
      if (a === "perimeter") return shape === "rect" || shape === "square";
      if (a === "side") return shape === "rect" || shape === "square";
      return false;
    });
    if (!allowedAsks.length) return null;
    let ask = rng.pick(allowedAsks);
    if (shape === "triangle" || shape === "parallelogram" || shape === "trapezoid") ask = "area";
    if (p.change) {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const a = rng.int(4, 12);
        const b = rng.int(2, 8);
        const add = rng.int(1, 5);
        return fill(`一个长方形长 ${a} 厘米、宽 ${b} 厘米。如果长增加 ${add} 厘米，宽不变，面积增加多少平方厘米？`, String(add * b), `增加的部分是一个长 ${add} 厘米、宽 ${b} 厘米的长方形：${add}×${b}＝${add * b} 平方厘米。`);
      }
      if (kind === 1) {
        const a = rng.int(3, 9);
        const b = rng.int(2, 7);
        return fill(`一个长方形长 ${a} 厘米、宽 ${b} 厘米。如果把长扩大到原来的 2 倍，宽不变，面积扩大到原来的几倍？`, "2", `宽不变，长扩大到原来的 2 倍，面积也扩大到原来的 2 倍。`);
      }
      const side = rng.int(3, 9);
      const add = rng.int(1, 4);
      return fill(`一个正方形边长 ${side} 厘米。如果把每条边都增加 ${add} 厘米，面积增加多少平方厘米？`, String((side + add) ** 2 - side ** 2), `原面积 ${side}×${side}＝${side * side}，新面积 ${side + add}×${side + add}＝${(side + add) ** 2}，增加 ${(side + add) ** 2 - side ** 2} 平方厘米。`);
    }
    if (shape === "rect") {
      const a = rng.int(3, 15);
      const b = rng.int(2, a - 1);
      if (ask === "area") return fill(`一个长方形长 ${a} 厘米、宽 ${b} 厘米，面积是多少平方厘米？`, String(a * b), `长方形面积＝长×宽：${a}×${b}＝${a * b} 平方厘米。`);
      if (ask === "perimeter") return fill(`一个长方形长 ${a} 厘米、宽 ${b} 厘米，周长是多少厘米？`, String(2 * (a + b)), `长方形周长＝（长＋宽）×2＝（${a}＋${b}）×2＝${2 * (a + b)} 厘米。`);
      const perimeter = 2 * (a + b);
      return fill(`一个长方形周长是 ${perimeter} 厘米，长是 ${a} 厘米，宽是多少厘米？`, String(b), `长＋宽＝${perimeter}÷2＝${perimeter / 2} 厘米，宽＝${perimeter / 2}－${a}＝${b} 厘米。`);
    }
    if (shape === "square") {
      const a = rng.int(2, 12);
      if (ask === "area") return fill(`一个正方形边长 ${a} 分米，面积是多少平方分米？`, String(a * a), `正方形面积＝边长×边长：${a}×${a}＝${a * a} 平方分米。`);
      if (ask === "perimeter") return fill(`一个正方形边长 ${a} 分米，周长是多少分米？`, String(4 * a), `正方形周长＝边长×4＝${a}×4＝${4 * a} 分米。`);
      return fill(`一个正方形周长是 ${4 * a} 厘米，边长是多少厘米？`, String(a), `正方形边长＝周长÷4＝${4 * a}÷4＝${a} 厘米。`);
    }
    if (shape === "triangle") {
      const base = rng.int(2, 20);
      let height = rng.int(2, 15);
      if ((base * height) % 2 !== 0) height += 1;
      return fill(`一个三角形的底是 ${base} 厘米，对应的高是 ${height} 厘米，面积是多少平方厘米？`, String((base * height) / 2), `三角形面积＝底×高÷2＝${base}×${height}÷2＝${(base * height) / 2} 平方厘米。`);
    }
    if (shape === "parallelogram") {
      const base = rng.int(3, 16);
      const height = rng.int(2, 12);
      return fill(`一个平行四边形的底是 ${base} 厘米，对应的高是 ${height} 厘米，面积是多少平方厘米？`, String(base * height), `平行四边形面积＝底×高＝${base}×${height}＝${base * height} 平方厘米。`);
    }
    let a = rng.int(2, 10);
    let b = rng.int(3, 14);
    if (a > b) [a, b] = [b, a];
    let h = rng.int(2, 10);
    if (((a + b) * h) % 2 !== 0) h += 1;
    return fill(`一个梯形的上底是 ${a} 厘米，下底是 ${b} 厘米，高是 ${h} 厘米，面积是多少平方厘米？`, String(((a + b) * h) / 2), `梯形面积＝（上底＋下底）×高÷2＝（${a}＋${b}）×${h}÷2＝${((a + b) * h) / 2} 平方厘米。`);
  });
};

// ---------------- 角 ----------------
export const angles: Gen = (rng, params, count, level) => {
  const p = P(params);
  const modes: string[] = p.modes ?? ["classify", "calc", "clock"];
  return uniqueQuestions(rng, count, () => {
    const mode = rng.pick(modes);
    if (mode === "classify") {
      const kinds = [
        { name: "锐角", range: [10, 89] as [number, number] },
        { name: "直角", fixed: 90 },
        { name: "钝角", range: [91, 179] as [number, number] },
        { name: "平角", fixed: 180 },
        { name: "周角", fixed: 360 }
      ];
      const kind = rng.pick(kinds);
      const deg = kind.fixed ?? rng.int(kind.range![0], kind.range![1]);
      const opts = ["锐角", "直角", "钝角", "平角", "周角"];
      return choice(rng, `一个角是 ${deg}°，它是（ ）。`, opts, kind.name, `${deg}° ${kind.name === "锐角" ? "小于 90°" : kind.name === "直角" ? "等于 90°" : kind.name === "钝角" ? "大于 90° 且小于 180°" : kind.name === "平角" ? "等于 180°" : "等于 360°"}，是${kind.name}。`);
    }
    if (mode === "calc") {
      const kind = rng.int(0, 2);
      if (kind === 0) {
        const a = rng.int(10, 80);
        return fill(`一个角是 ${a}°，它和另一个角正好拼成一个直角，另一个角是多少度？`, String(90 - a), `直角是 90°，另一个角是 90°－${a}°＝${90 - a}°。`);
      }
      if (kind === 1) {
        const a = rng.int(20, 160);
        return fill(`两个角拼成一个平角，其中一个角是 ${a}°，另一个角是多少度？`, String(180 - a), `平角是 180°，另一个角是 180°－${a}°＝${180 - a}°。`);
      }
      const h = rng.int(1, 5);
      const angle = h * 30;
      return fill(`钟面上 ${h} 时整，时针和分针所成的角是多少度？`, String(angle), `钟面一圈 360°，有 12 个大格，每格 30°；${h} 时整相差 ${Math.min(h, 12 - h)} 格，夹角是 ${angle}°。`);
    }
    if (mode === "clock") {
      const k = rng.int(1, 11);
      if (rng.chance(0.5)) return fill(`分针从数字 12 走到数字 ${k}，转过了多少度？`, String(k * 30), `钟面每大格是 30°，走了 ${k} 大格，转过 ${k * 30}°。`);
      const min = rng.int(1, 12) * 5;
      return fill(`分针走了 ${min} 分钟，转过了多少度？`, String(min * 6), `分针每分钟转过 6°，${min} 分钟转过 ${min * 6}°。`);
    }
    const pool = [
      ["用放大镜看一个 35° 的角，看到的角是（ ）°。", "35", "角的大小与边的长短无关，放大镜不会改变角的大小。"],
      ["角的大小与两边张开的大小有关，两边张得越大，角就越（ ）。", "大", "两边张开得越大，角就越大。", "text"],
      ["一个角有（ ）个顶点。", "1", "角由一个顶点和两条边组成。"],
      ["一个角有（ ）条边。", "2", "角由一个顶点和两条边组成。"],
      ["三角尺上最大的角是（ ）角。", "直", "一副三角尺中最大的角是直角。", "text"],
      ["比直角小的角叫（ ）角。", "锐", "小于直角的角是锐角。", "text"],
      ["比直角大、比平角小的角叫（ ）角。", "钝", "大于 90° 且小于 180° 的角是钝角。", "text"],
      ["平角等于（ ）度。", "180", "平角的两边在同一条直线上，等于 180°。"],
      ["1 周角 ＝（ ）平角。", "2", "周角 360°，平角 180°，1 周角＝2 平角。"],
      ["1 平角 ＝（ ）直角。", "2", "平角 180°，直角 90°，1 平角＝2 直角。"]
    ];
    const item = rng.pick(pool);
    const single = item[1] as string;
    const accepted = ["直", "锐", "钝"].includes(single) ? [single, `${single}角`] : single;
    return fill(item[0] as string, accepted, item[2] as string, { inputMode: (item[3] as any) ?? "numeric" });
  });
};

// ---------------- 平面 / 立体图形认识、七巧板、密铺 ----------------
export const shapes: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "2d";
  const pools: Record<string, [string, string, string[]?, string[]?][]> = {
    "3d": [
      ["长方体有（ ）个面。", "6", undefined, ["6", "8", "12"]],
      ["长方体有（ ）条棱。", "12", undefined, ["6", "8", "12"]],
      ["长方体有（ ）个顶点。", "8", undefined, ["4", "8", "12"]],
      ["正方体有（ ）个面，每个面都是完全相同的正方形。", "6", undefined, ["4", "6", "8"]],
      ["正方体有（ ）条棱，长度都相等。", "12", undefined, ["6", "8", "12"]],
      ["圆柱的上下两个面都是（ ）。", "圆", undefined, ["圆", "长方形", "三角形"]],
      ["像魔方这样的物体，它的形状是（ ）。", "正方体", undefined, ["长方体", "正方体", "圆柱"]],
      ["像易拉罐这样的物体，它的形状是（ ）。", "圆柱", undefined, ["圆锥", "圆柱", "球"]],
      ["下面哪种物体最容易向各个方向滚动？（ ）", "球", undefined, ["长方体", "正方体", "球"]],
      ["长方体相对的两个面（ ）。", "完全相同", undefined, ["完全相同", "完全不同", "面积不相等"]],
      ["用 8 个同样的小正方体可以拼成一个大正方体，它的棱长是原来小正方体棱长的（ ）倍。", "2", undefined, ["2", "4", "8"]],
      ["一个正方体的棱长是 2 厘米，它的所有棱长之和是（ ）厘米。", "24", undefined, ["8", "12", "24"]],
      ["长方体最多有（ ）个面是完全相同的长方形。", "4", undefined, ["2", "4", "6"]],
      ["正方体是特殊的长方体，它的 6 个面都（ ）。", "完全相同", undefined, ["完全相同", "完全不同", "有两个相同"]],
      ["圆柱有（ ）个底面，都是圆。", "2", undefined, ["1", "2", "3"]],
      ["下面哪种物体不能滚动？（ ）", "长方体", undefined, ["球", "圆柱", "长方体"]],
      ["一个正方体从上面看到的形状是（ ）。", "正方形", undefined, ["正方形", "长方形", "三角形"]],
      ["长方体有（ ）组相对的面。", "3", undefined, ["2", "3", "4"]],
      ["用 4 个同样的小正方体可以拼成一个（ ）。", "长方体", undefined, ["长方体", "正方体", "圆柱"]],
      ["一个正方体纸盒有（ ）个面，做这样的纸盒至少需要 6 张正方形纸。", "6", undefined, ["4", "6", "8"]]
    ],
    "2d": [
      ["长方形有（ ）条边。", "4", undefined, ["3", "4", "6"]],
      ["长方形有（ ）个角，都是直角。", "4", undefined, ["2", "4", "6"]],
      ["正方形有（ ）条边，4 条边都相等。", "4", undefined, ["2", "3", "4"]],
      ["三角形有（ ）条边。", "3", undefined, ["2", "3", "4"]],
      ["下面图形中没有角的是（ ）。", "圆", undefined, ["长方形", "三角形", "圆"]],
      ["用 4 根同样长的小棒可以围成（ ）。", "正方形", undefined, ["长方形", "正方形", "三角形"]],
      ["国旗的面通常是（ ）。", "长方形", undefined, ["长方形", "正方形", "圆"]],
      ["红领巾的面是（ ）。", "三角形", undefined, ["长方形", "三角形", "圆"]],
      ["把一张正方形纸对折一次，可能得到两个（ ）。", "三角形", undefined, ["三角形", "圆", "五边形"]],
      ["平行四边形有（ ）组对边分别平行。", "2", undefined, ["1", "2", "3"]],
      ["用两个完全一样的正方形可以拼成一个（ ）。", "长方形", undefined, ["三角形", "长方形", "圆"]],
      ["下面图形中，对称轴最多的是（ ）。", "圆", undefined, ["长方形", "正方形", "圆"]],
      ["正方形有（ ）个直角。", "4", undefined, ["2", "4", "0"]],
      ["三角形按角分，可以分为锐角三角形、直角三角形和（ ）三角形。", "钝角", undefined, ["钝角", "等腰", "等边"]],
      ["用 3 根同样长的小棒可以围成一个（ ）。", "等边三角形", undefined, ["直角三角形", "等边三角形", "正方形"]],
      ["长方形对边（ ）。", "相等", undefined, ["相等", "不相等", "互相垂直"]],
      ["正方形的四条边都（ ）。", "相等", undefined, ["相等", "不相等", "无法确定"]],
      ["用两个完全一样的三角形可以拼成一个（ ）。", "平行四边形", undefined, ["平行四边形", "圆", "五边形"]],
      ["下面图形中，有 4 个直角的是（ ）。", "正方形", undefined, ["三角形", "正方形", "圆"]]
    ],
    tangram: [
      ["一副七巧板一共有（ ）块图形。", "7", undefined, ["5", "6", "7"]],
      ["七巧板中有（ ）个三角形。", "5", undefined, ["3", "4", "5"]],
      ["七巧板中有（ ）个正方形。", "1", undefined, ["1", "2", "3"]],
      ["七巧板中有（ ）个平行四边形。", "1", undefined, ["1", "2", "3"]],
      ["七巧板中两个完全一样的大三角形可以拼成一个（ ）。", "正方形", undefined, ["正方形", "圆", "梯形"]],
      ["七巧板中两块小三角形可以拼成一个（ ）。", "正方形", undefined, ["正方形", "圆", "五边形"]],
      ["七巧板的 7 块图形可以拼成一个大（ ）。", "正方形", undefined, ["正方形", "圆", "五边形"]],
      ["七巧板中面积最大的是两块（ ）。", "大三角形", undefined, ["大三角形", "小三角形", "正方形"]]
    ],
    compose: [
      ["两个完全一样的三角形可以拼成一个（ ）。", "平行四边形", undefined, ["平行四边形", "圆", "三角形"]],
      ["两个完全一样的正方形可以拼成一个（ ）。", "长方形", undefined, ["正方形", "长方形", "圆"]],
      ["把一张长方形纸沿对角线剪开，可以得到两个（ ）。", "三角形", undefined, ["三角形", "正方形", "圆"]],
      ["用 4 个同样的小正方形可以拼成一个大（ ）。", "正方形", undefined, ["正方形", "圆", "三角形"]],
      ["用两个完全一样的长方形可以拼成一个（ ）。", "正方形", undefined, ["正方形", "圆", "五边形"]],
      ["用 3 个同样的小正方形只能拼成一个（ ）。", "长方形", undefined, ["长方形", "正方形", "圆"]],
      ["用两个完全一样的等腰直角三角形可以拼成一个（ ）。", "正方形", undefined, ["正方形", "圆", "梯形"]],
      ["用两个完全一样的平行四边形可以拼成一个（ ）。", "平行四边形", undefined, ["平行四边形", "圆", "三角形"]],
      ["把两个完全一样的梯形可以拼成一个（ ）。", "平行四边形", undefined, ["平行四边形", "圆", "三角形"]]
    ],
    tessellate: [
      ["下面图形中，不能单独密铺的是（ ）。", "圆", undefined, ["正方形", "三角形", "圆"]],
      ["用同一种正多边形密铺，可以密铺的是（ ）。", "正六边形", undefined, ["正五边形", "正六边形", "正八边形"]],
      ["用完全相同的长方形铺地面，可以做到（ ）。", "密铺", undefined, ["密铺", "不能密铺", "只能铺一行"]],
      ["一个顶点周围用正方形密铺，需要（ ）个正方形。", "4", undefined, ["3", "4", "6"]],
      ["一个顶点周围用正三角形密铺，需要（ ）个正三角形。", "6", undefined, ["4", "6", "8"]],
      ["一个顶点周围用正六边形密铺，需要（ ）个正六边形。", "3", undefined, ["2", "3", "4"]],
      ["下面图形中，既能密铺又由曲线围成的是（ ）。", "没有", undefined, ["圆", "椭圆", "没有"]]
    ]
  };
  const pool = pools[mode] ?? pools["2d"];
  // 图形认识类题目：在静态概念题之外，随机从生活实物中辨认图形，补足多屏练习所需的题量并增强迁移。
  const objects3d: [string, string][] = [
    ["魔方", "正方体"], ["骰子", "正方体"], ["方糖", "正方体"],
    ["牙膏盒", "长方体"], ["药盒", "长方体"], ["文具盒", "长方体"], ["冰箱", "长方体"], ["字典", "长方体"],
    ["易拉罐", "圆柱"], ["茶叶罐", "圆柱"], ["圆柱形水杯", "圆柱"], ["笔筒", "圆柱"],
    ["足球", "球"], ["篮球", "球"], ["乒乓球", "球"], ["玻璃弹珠", "球"],
    ["圆锥形帐篷", "圆锥"], ["冰淇淋蛋筒", "圆锥"], ["漏斗", "圆锥"]
  ];
  const objects2d: [string, string][] = [
    ["国旗的面", "长方形"], ["数学书的封面", "长方形"], ["黑板的面", "长方形"], ["门的面", "长方形"], ["信封", "长方形"],
    ["地砖的面", "正方形"], ["方桌的桌面", "正方形"], ["手帕", "正方形"], ["魔方的一个面", "正方形"],
    ["红领巾", "三角形"], ["三角尺", "三角形"], ["衣架", "三角形"], ["三角形交通标志牌的面", "三角形"],
    ["一元硬币的正面", "圆"], ["钟面", "圆"], ["井盖", "圆"], ["车轮", "圆"], ["光盘", "圆"],
    ["伸缩衣帽架的侧面", "平行四边形"], ["水渠的横截面", "梯形"]
  ];
  const objectPool = mode === "3d" ? objects3d : mode === "2d" ? objects2d : [];
  const objectOptions = mode === "3d" ? ["长方体", "正方体", "圆柱", "球", "圆锥"] : ["长方形", "正方形", "三角形", "圆", "平行四边形", "梯形"];
  return uniqueQuestions(rng, count, () => {
    if (objectPool.length > 0 && rng.chance(0.55)) {
      const [object, shape] = rng.pick(objectPool);
      return choice(rng, `${object}的形状是（ ）。`, objectOptions, shape, `${object}的形状是${shape}。`);
    }
    const item = rng.pick(pool);
    if (item[3]) {
      return choice(rng, item[0], item[3], item[1], item[2] ?? `正确答案是 ${item[1]}。`);
    }
    return fill(item[0], item[1], item[2] ?? `正确答案是 ${item[1]}。`);
  });
};

// ---------------- 三角形 / 四边形 ----------------
export const triangleQuad: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "triangle";
  if (mode === "quad") {
    const pool: [string, string, string[]?][] = [
      ["两组对边分别平行的四边形叫（ ）。", "平行四边形", ["梯形", "平行四边形", "正方形"]],
      ["只有一组对边平行的四边形叫（ ）。", "梯形", ["平行四边形", "梯形", "长方形"]],
      ["长方形和正方形都是特殊的（ ）。", "平行四边形", ["梯形", "平行四边形", "三角形"]],
      ["平行四边形的对边（ ）。", "相等", ["相等", "不相等", "无法确定"]],
      ["梯形有（ ）条边，有（ ）个角。先填边数。", "4", ["3", "4", "5"]],
      ["平行四边形有（ ）组对边分别平行。", "2", ["1", "2", "4"]],
      ["一个等腰梯形的两条腰（ ）。", "相等", ["相等", "不相等", "互相垂直"]],
      ["两组对边分别平行且四个角都是直角的四边形是（ ）。", "长方形", ["长方形", "梯形", "平行四边形"]],
      ["正方形是特殊的长方形，它的四条边都（ ）。", "相等", ["相等", "不相等", "互相平行"]],
      ["四边形的内角和是（ ）度。", "360", undefined],
      ["平行四边形容易变形，具有（ ）。", "不稳定性", ["稳定性", "不稳定性", "对称性"]],
      ["下面图形中，不是四边形的是（ ）。", "三角形", ["长方形", "梯形", "三角形"]]
    ];
    return uniqueQuestions(rng, count, () => {
      const item = rng.pick(pool);
      if (item[2]) return choice(rng, item[0], item[2], item[1], `正确答案是 ${item[1]}。`);
      return fill(item[0], item[1], `正确答案是 ${item[1]}。`);
    });
  }
  // triangle
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 5);
    if (kind === 0) {
      const a = rng.int(20, 80);
      const b = rng.int(20, 80);
      const c = 180 - a - b;
      if (c <= 0) return null;
      return fill(`一个三角形中，两个角分别是 ${a}° 和 ${b}°，第三个角是多少度？`, String(c), `三角形内角和是 180°：180°－${a}°－${b}°＝${c}°。`);
    }
    if (kind === 1) {
      const a = rng.int(30, 100);
      const c = 180 - 2 * a;
      if (c <= 0) return null;
      return fill(`一个等腰三角形的顶角是 ${c}°，它的一个底角是多少度？`, String(a), `两个底角相等：（180°－${c}°）÷2＝${a}°。`);
    }
    if (kind === 2) {
      const types = [
        { q: "三个角都是锐角的三角形是（ ）。", ans: "锐角三角形", opts: ["锐角三角形", "直角三角形", "钝角三角形"] },
        { q: "有一个角是直角的三角形是（ ）。", ans: "直角三角形", opts: ["锐角三角形", "直角三角形", "钝角三角形"] },
        { q: "有一个角是钝角的三角形是（ ）。", ans: "钝角三角形", opts: ["锐角三角形", "直角三角形", "钝角三角形"] },
        { q: "两条边相等的三角形叫（ ）。", ans: "等腰三角形", opts: ["等边三角形", "等腰三角形", "直角三角形"] },
        { q: "三条边都相等的三角形叫（ ）。", ans: "等边三角形", opts: ["等腰三角形", "等边三角形", "直角三角形"] }
      ];
      const t = rng.pick(types);
      return choice(rng, `判断：${t.q}`, t.opts, t.ans, `根据三角形边的特征或角的特征，选“${t.ans}”。`);
    }
    if (kind === 3) {
      const sets = [
        ["三根小棒长 2、3、4 厘米", true],
        ["三根小棒长 1、2、3 厘米", false],
        ["三根小棒长 3、4、5 厘米", true],
        ["三根小棒长 2、2、5 厘米", false],
        ["三根小棒长 5、5、5 厘米", true],
        ["三根小棒长 1、1、3 厘米", false]
      ];
      const pickOne = rng.chance(0.5) ? rng.pick(sets.filter(s => s[1])) : rng.pick(sets.filter(s => !s[1]));
      const prompt = `下面三根小棒能不能围成一个三角形？${pickOne[0]}。`;
      return choice(rng, prompt, ["能", "不能"], pickOne[1] ? "能" : "不能", `三角形任意两边之和大于第三边。${pickOne[0]}：${pickOne[1] ? "较短两边之和大于第三边，能" : "较短两边之和不大于第三边，不能"}围成三角形。`);
    }
    if (kind === 4) {
      const angle = rng.int(10, 170);
      const name = angle < 90 ? "锐角三角形" : angle === 90 ? "直角三角形" : "钝角三角形";
      return choice(rng, `一个三角形中最大的角是 ${angle}°，这个三角形是（ ）。`, ["锐角三角形", "直角三角形", "钝角三角形"], name, `按最大的角判断：${angle}° 是${angle < 90 ? "锐角" : angle === 90 ? "直角" : "钝角"}，所以是${name}。`);
    }
    return fill(`一个等边三角形的每个内角是多少度？`, "60", `等边三角形三个内角相等：180°÷3＝60°。`);
  });
};

// ---------------- 圆 / 圆柱 / 圆锥 / 长方体 ----------------
export const circleMath: Gen = (rng, params, count, level) => {
  const p = P(params);
  const modes: string[] = p.modes ?? ["radius", "circumference", "area"];
  const PI = 3.14;
  return uniqueQuestions(rng, count, () => {
    const mode = rng.pick(modes);
    if (mode === "radius") {
      const r = rng.int(2, 12);
      if (rng.chance(0.5)) return fill(`一个圆的半径是 ${r} 厘米，直径是多少厘米？`, String(2 * r), `直径是半径的 2 倍：${r}×2＝${2 * r} 厘米。`);
      return fill(`一个圆的直径是 ${2 * r} 厘米，半径是多少厘米？`, String(r), `半径是直径的一半：${2 * r}÷2＝${r} 厘米。`);
    }
    if (mode === "circumference") {
      const r = rng.int(1, 10);
      if (rng.chance(0.5)) {
        const ans = 2 * PI * r;
        return fill(`一个圆的半径是 ${r} 厘米，它的周长是多少厘米？（π 取 3.14）`, fmtDecimal(ans, 2), `C＝2πr＝2×3.14×${r}＝${fmtDecimal(ans, 2)} 厘米。`, { inputMode: "decimal" });
      }
      const d = rng.int(2, 16);
      const ans = PI * d;
      return fill(`一个圆的直径是 ${d} 厘米，它的周长是多少厘米？（π 取 3.14）`, fmtDecimal(ans, 2), `C＝πd＝3.14×${d}＝${fmtDecimal(ans, 2)} 厘米。`, { inputMode: "decimal" });
    }
    const r = rng.int(1, 10);
    const ans = PI * r * r;
    return fill(`一个圆的半径是 ${r} 厘米，它的面积是多少平方厘米？（π 取 3.14）`, fmtDecimal(ans, 2), `S＝πr²＝3.14×${r}×${r}＝${fmtDecimal(ans, 2)} 平方厘米。`, { inputMode: "decimal" });
  });
};

export const solidMath: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "cuboid";
  const PI = 3.14;
  return uniqueQuestions(rng, count, () => {
    if (mode === "cuboid") {
      const a = rng.int(2, 12);
      const b = rng.int(2, 9);
      const c = rng.int(2, 8);
      const kind = rng.int(0, 4);
      if (kind === 0) return fill(`一个长方体长 ${a} 厘米、宽 ${b} 厘米、高 ${c} 厘米，棱长总和是多少厘米？`, String(4 * (a + b + c)), `长方体棱长总和＝（长＋宽＋高）×4＝（${a}＋${b}＋${c}）×4＝${4 * (a + b + c)} 厘米。`);
      if (kind === 1) return fill(`一个长方体长 ${a} 厘米、宽 ${b} 厘米、高 ${c} 厘米，体积是多少立方厘米？`, String(a * b * c), `长方体体积＝长×宽×高＝${a}×${b}×${c}＝${a * b * c} 立方厘米。`);
      if (kind === 2) return fill(`一个长方体长 ${a} 分米、宽 ${b} 分米、高 ${c} 分米，表面积是多少平方分米？`, String(2 * (a * b + a * c + b * c)), `表面积＝（长×宽＋长×高＋宽×高）×2＝（${a * b}＋${a * c}＋${b * c}）×2＝${2 * (a * b + a * c + b * c)} 平方分米。`);
      if (kind === 3) return fill(`一个长方体的底面积是 ${a * b} 平方厘米，高是 ${c} 厘米，体积是多少立方厘米？`, String(a * b * c), `体积＝底面积×高＝${a * b}×${c}＝${a * b * c} 立方厘米。`);
      return fill(`一个正方体的棱长是 ${a} 厘米，它的体积是多少立方厘米？`, String(a ** 3), `正方体体积＝棱长×棱长×棱长＝${a}×${a}×${a}＝${a ** 3} 立方厘米。`);
    }
    if (mode === "cylinder" || mode === "cone") {
      const r = rng.int(1, 8);
      let h = rng.int(2, 12);
      const isCone = mode === "cone" || rng.chance(0.3);
      if (isCone) {
        let guard = 0;
        while ((r * r * h) % 3 !== 0 && guard < 6) { h += 1; guard += 1; }
      }
      if (isCone) {
        if (rng.chance(0.5)) return fill(`一个圆锥的底面积是 ${fmtDecimal(PI * r * r, 2)} 平方厘米，高是 ${h} 厘米，体积是多少立方厘米？（π 取 3.14）`, fmtDecimal((PI * r * r * h) / 3, 2), `圆锥体积＝底面积×高÷3＝${fmtDecimal(PI * r * r, 2)}×${h}÷3＝${fmtDecimal((PI * r * r * h) / 3, 2)} 立方厘米。`, { inputMode: "decimal" });
        return choice(rng, "等底等高的圆柱和圆锥，圆柱的体积是圆锥的（ ）倍。", ["2", "3", "6"], "3", "等底等高时，圆锥体积是圆柱的 1/3，圆柱是圆锥的 3 倍。");
      }
      if (rng.chance(0.5)) return fill(`一个圆柱的底面半径是 ${r} 厘米，高是 ${h} 厘米，体积是多少立方厘米？（π 取 3.14）`, fmtDecimal(PI * r * r * h, 2), `圆柱体积＝底面积×高＝3.14×${r}×${r}×${h}＝${fmtDecimal(PI * r * r * h, 2)} 立方厘米。`, { inputMode: "decimal" });
      return fill(`一个圆柱的底面半径是 ${r} 厘米，高是 ${h} 厘米，侧面积是多少平方厘米？（π 取 3.14）`, fmtDecimal(2 * PI * r * h, 2), `侧面积＝底面周长×高＝2×3.14×${r}×${h}＝${fmtDecimal(2 * PI * r * h, 2)} 平方厘米。`, { inputMode: "decimal" });
    }
    if (mode === "paint") {
      const n = rng.int(3, 6);
      const kind = rng.int(0, 3);
      if (kind === 0) return fill(`把棱长为 ${n} 厘米的正方体表面涂色后，切成棱长 1 厘米的小正方体。三面涂色的小正方体有多少个？`, "8", "三面涂色的小正方体都在 8 个顶点处，永远是 8 个。");
      if (kind === 1) return fill(`把棱长为 ${n} 厘米的正方体表面涂色后切成棱长 1 厘米的小正方体，两面涂色的小正方体有多少个？`, String(12 * (n - 2)), `每条棱中间有 ${n - 2} 个两面涂色的小正方体，共 12 条棱：12×${n - 2}＝${12 * (n - 2)} 个。`);
      if (kind === 2) return fill(`把棱长为 ${n} 厘米的正方体表面涂色后切成棱长 1 厘米的小正方体，一面涂色的小正方体有多少个？`, String(6 * (n - 2) ** 2), `每个面中间有（${n - 2}）×（${n - 2}）个，6 个面共 6×${(n - 2) ** 2}＝${6 * (n - 2) ** 2} 个。`);
      return fill(`把棱长为 ${n} 厘米的正方体表面涂色后切成棱长 1 厘米的小正方体，没有涂色的小正方体有多少个？`, String((n - 2) ** 3), `没有涂色的小正方体在内部：${n - 2}×${n - 2}×${n - 2}＝${(n - 2) ** 3} 个。`);
    }
    if (mode === "package") {
      const a = rng.int(2, 8);
      const b = rng.int(2, 8);
      if (rng.chance(0.5)) return fill(`把两个棱长都是 ${a} 厘米的正方体拼成一个长方体，表面积比原来两个正方体的表面积之和减少多少平方厘米？`, String(2 * a * a), `拼在一起会遮住 2 个面，每个面面积 ${a}×${a}＝${a * a}，减少 ${2 * a * a} 平方厘米。`);
      const c = rng.int(1, 5);
      const S = 2 * (a * b + a * c + b * c);
      const removed = 2 * Math.max(a * b, a * c, b * c);
      return fill(`把两个长 ${a} 厘米、宽 ${b} 厘米、高 ${c} 厘米的长方体盒子包在一起，最少需要多少平方厘米包装纸？`, String(2 * S - removed), `两个盒子原表面积 2×${S}＝${2 * S}，把最大的面（${Math.max(a * b, a * c, b * c)} 平方厘米）重合，减少 ${removed}，至少需要 ${2 * S - removed} 平方厘米。`);
    }
    // net / static
    const pool: [string, string, string[]?][] = [
      ["正方体展开图由（ ）个正方形组成。", "6", undefined],
      ["长方体展开图通常由（ ）个长方形组成。", "6", undefined],
      ["把一个正方体沿棱剪开铺平，至少需要剪开（ ）条棱。", "7", ["6", "7", "12"]],
      ["圆柱的侧面展开后通常是一个（ ）。", "长方形", ["长方形", "圆", "三角形"]],
      ["圆锥的侧面展开后是一个（ ）。", "扇形", ["扇形", "圆", "长方形"]],
      ["正方体的展开图中，相对的两个面（ ）。", "不相邻", ["相邻", "不相邻", "一定相邻"]],
      ["一个无盖的正方体纸盒需要（ ）个正方形纸片。", "5", ["4", "5", "6"]],
      ["把一个长方体纸盒展开，相对的两个面大小（ ）。", "相等", ["相等", "不相等", "无法比较"]]
    ];
    const item = rng.pick(pool);
    if (item[2]) return choice(rng, item[0], item[2], item[1], `正确答案是 ${item[1]}。`);
    return fill(item[0], item[1], `正确答案是 ${item[1]}。`);
  });
};

// ---------------- 位置与方向 ----------------
export const positionMath: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "relative";
  const basicMode = p.basic ?? false;
  return uniqueQuestions(rng, count, () => {
    if (mode === "relative" && basicMode) {
      const names = ["小明", "小红", "小华", "小刚", "小丽", "小军"];
      const [a, b, c] = rng.shuffle(names);
      const kind = rng.int(0, 5);
      if (kind === 0) {
        const sides = [["左", "右", "左边", "右边"], ["右", "左", "右边", "左边"], ["前", "后", "前面", "后面"], ["后", "前", "后面", "前面"]];
        const s = rng.pick(sides);
        return choice(rng, `${b}在${a}的${s[0]}边，${a}在${b}的（ ）边。`, ["左边", "右边", "前面", "后面"], s[2], `左右、前后都是相对的：${b}在${a}的${s[0]}边，反过来${a}就在${b}的${s[1]}边。`);
      }
      if (kind === 1) {
        const n = rng.int(2, 6);
        return fill(`排队时，从前往后数，${a}排第 ${n}，${a}的前面有（ ）人。`, String(n - 1), `从前往后数第 ${n} 个，前面正好有 ${n}－1＝${n - 1} 人。`);
      }
      if (kind === 2) {
        const n = rng.int(2, 6);
        return fill(`排队时，从后往前数，${a}排第 ${n}，${a}的后面有（ ）人。`, String(n - 1), `从后往前数第 ${n} 个，后面正好有 ${n}－1＝${n - 1} 人。`);
      }
      if (kind === 3) {
        const objs = [["书本", "桌子"], ["铅笔盒", "书本"], ["水杯", "桌子"], ["书包", "椅子"]];
        const [top, bottom] = rng.pick(objs);
        return choice(rng, `把${top}放在${bottom}的上面，${bottom}在${top}的（ ）。`, ["上面", "下面", "左面"], "下面", `上下相对：${top}在${bottom}上面，${bottom}就在${top}下面。`);
      }
      if (kind === 4) {
        const objs = [["小明", "小红"], ["小华", "小刚"], ["小丽", "小军"]];
        const [left, right] = rng.pick(objs);
        return choice(rng, `${left}坐在${right}的左边，${right}坐在${left}的（ ）。`, ["左边", "右边", "前面"], "右边", `左右相对：${left}在${right}左边，${right}就在${left}右边。`);
      }
      return choice(rng, `${a}、${b}、${c}排成一队，${b}在${a}前面，${c}在${b}前面，排在最前面的是（ ）。`, [a, b, c], c, `由“${b}在${a}前面，${c}在${b}前面”可知顺序是 ${c}、${b}、${a}，最前面的是${c}。`);
    }
    if (mode === "relative") {
      const names = ["小明", "小红", "小华", "小刚", "小丽", "小军"];
      const [a, b, c] = rng.shuffle(names);
      const kind = rng.int(0, 4);
      if (kind === 0) {
        const sides = [
          ["左", "右", "左边", "右边"], ["右", "左", "右边", "左边"],
          ["前", "后", "前面", "后面"], ["后", "前", "后面", "前面"],
          ["上", "下", "上面", "下面"], ["下", "上", "下面", "上面"]
        ];
        const side = rng.pick(sides);
        return choice(rng, `${a}在${b}的${side[0]}边，那么${b}在${a}的（ ）边。`, ["左边", "右边", "前面", "后面", "上面", "下面"], side[2], `位置关系是相对的：${a}在${b}的${side[0]}边，反过来${b}就在${a}的${side[1]}边。`);
      }
      if (kind === 1) {
        const dirs = ["东", "南", "西", "北"];
        const d = rng.pick(dirs);
        const behind = dirs[(dirs.indexOf(d) + 2) % 4];
        return choice(rng, `${a}面向${d}，他的后面是（ ）面。`, dirs.map(x => `${x}面`), `${behind}面`, `面向${d}时，后面与${d}相对，是${behind}面。`);
      }
      if (kind === 2) {
        const dirs = ["东", "南", "西", "北"];
        const d = rng.pick(dirs);
        if (rng.chance(0.5)) {
          const opposite = dirs[(dirs.indexOf(d) + 2) % 4];
          return fill(`${a}在${b}的${d}面，那么${b}在${a}的（ ）面。请填“东、南、西、北”中的一个字。`, opposite, `${d}与${opposite}相对：${a}在${b}的${d}面，${b}就在${a}的${opposite}面。`, { inputMode: "text" });
        }
        const right = dirs[(dirs.indexOf(d) + 1) % 4];
        return choice(rng, `${a}面向${d}，向右转后面向（ ）面。`, dirs.map(x => `${x}面`), `${right}面`, `面向${d}时，右面是${right}面，向右转后就面向${right}面。`);
      }
      if (kind === 3) {
        const [s1, s2] = rng.pick([["左", "右"], ["前", "后"]]);
        return choice(rng, `${a}坐在${b}的${s1}边，${c}坐在${a}的${s1}边，从${s2}边数起，排在最${s1}边的是（ ）。`, [a, b, c], c, `从${s2}边数到${s1}边依次是 ${b}、${a}、${c}，排在最${s1}边的是${c}。`);
      }
      const n = rng.int(2, 6);
      return rng.chance(0.5)
        ? fill(`排队时，从前往后数，${a}排第 ${n}，${a}的前面有（ ）人。`, String(n - 1), `从前往后数第 ${n} 个，前面正好有 ${n}－1＝${n - 1} 人。`)
        : fill(`排队时，从后往前数，${a}排第 ${n}，${a}的后面有（ ）人。`, String(n - 1), `从后往前数第 ${n} 个，后面正好有 ${n}－1＝${n - 1} 人。`);
    }
    if (mode === "coords") {
      const col = rng.int(1, 8);
      const row = rng.int(1, 8);
      const kind = rng.int(0, 2);
      if (kind === 0) {
        return choice(rng, `第 ${col} 列第 ${row} 行用数对表示是（ ）。`, [`(${col},${row})`, `(${row},${col})`, `(${col},${row + 1})`], `(${col},${row})`, `数对中第一个数表示列，第二个数表示行，所以是 (${col},${row})。`);
      }
      if (kind === 1) {
        return fill(`数对 (${col},${row}) 表示第几列第几行？先填列数。`, String(col), `数对第一个数表示列，第二个数表示行，所以是第 ${col} 列第 ${row} 行。`);
      }
      const step = rng.int(1, 3);
      return choice(rng, `小明的位置用数对 (${col},${row}) 表示，向右平移 ${step} 格后，数对是（ ）。`, [`(${col + step},${row})`, `(${col},${row + step})`, `(${col - step},${row})`], `(${col + step},${row})`, `向右平移只改变列数，列数加 ${step}，行数不变。`);
    }
    if (mode === "direction") {
      const dirs = ["东", "南", "西", "北"];
      const names = ["小明", "小红", "小华", "小刚", "小丽", "小军"];
      const [a, b] = rng.shuffle(names);
      const kind = rng.int(0, 4);
      if (kind === 0) {
        const d = rng.pick(dirs);
        const turn = rng.pick(["左", "右"]);
        const idx = dirs.indexOf(d);
        const next = turn === "右" ? dirs[(idx + 1) % 4] : dirs[(idx + 3) % 4];
        return choice(rng, `${a}面向${d}，向${turn}转后面向（ ）。`, dirs.map(x => `${x}方`), `${next}方`, `面向${d}${turn}转，面向${next}方。`);
      }
      if (kind === 1) {
        const d = rng.pick([["东", "西"], ["南", "北"]]);
        return fill(`${a}在${b}的${d[0]}面，那么${b}在${a}的（ ）面。请填“东、南、西、北”中的一个字。`, d[1], `东西相对、南北相对：${d[0]}的反方向是${d[1]}。`, { inputMode: "text" });
      }
      if (kind === 2) {
        return choice(rng, "在地图上，通常的方向是（ ）。", ["上北下南，左西右东", "上南下北，左东右西", "上东下西，左南右北"], "上北下南，左西右东", "地图通常按“上北下南，左西右东”绘制。");
      }
      if (kind === 3) {
        const [d1, d2, answer] = rng.pick([["东", "北", "东北"], ["东", "南", "东南"], ["西", "北", "西北"], ["西", "南", "西南"]]);
        const x = rng.int(1, 4);
        const y = rng.int(1, 4);
        return choice(rng, `${a}从家出发，先向${d1}走 ${x} 米，再向${d2}走 ${y} 米，这时他在家的（ ）方向。`, ["东北", "东南", "西北", "西南"], answer, `先向${d1}走，再向${d2}走，目的地在起点的${answer}方向。`);
      }
      const d = rng.pick(dirs);
      const behind = dirs[(dirs.indexOf(d) + 2) % 4];
      return choice(rng, `${a}面向${d}，他的后面是（ ）面。`, dirs.map(x => `${x}面`), `${behind}面`, `面向${d}时，后面与${d}相对，是${behind}面。`);
    }
    // angle / orientation
    const kind = rng.int(0, 4);
    if (kind === 0) {
      const deg = rng.int(1, 8) * 10;
      const pair = rng.pick([["东偏北", "西偏南"], ["北偏东", "南偏西"], ["东偏南", "西偏北"], ["南偏东", "北偏西"]]);
      return choice(rng, `A 在 B 的${pair[0]} ${deg}° 方向，那么 B 在 A 的（ ）方向。`, [`${pair[1]} ${deg}°`, `${pair[0]} ${deg}°`, `${pair[1]} ${90 - deg}°`], `${pair[1]} ${deg}°`, `两个地点互相观察，方向正好相反，角度不变：B 在 A 的${pair[1]} ${deg}°方向。`);
    }
    if (kind === 1) {
      const deg = rng.int(1, 8) * 10;
      if (deg >= 90) return null;
      return fill(`“北偏东 ${deg}°”也可以说成“东偏北（ ）°”。`, String(90 - deg), `北偏东 ${deg}°与东偏北 ${90 - deg}°表示同一个方向（合起来是一个直角）。`);
    }
    if (kind === 2) {
      const s = [
        { a: "灯塔", b: "轮船", dir: "北偏西", deg: "25" },
        { a: "学校", b: "公园", dir: "东偏南", deg: "40" },
        { a: "书店", b: "医院", dir: "西偏北", deg: "30" }
      ];
      const item = rng.pick(s);
      const opposite = { 北偏西: "南偏东", 东偏南: "西偏北", 西偏北: "东偏南" }[item.dir] ?? "南偏东";
      return choice(rng, `${item.a}在${item.b}的${item.dir} ${item.deg}°方向，那么${item.b}在${item.a}的（ ）方向。`, [`${opposite} ${item.deg}°`, `${opposite} ${Number(item.deg) + 10}°`, `${item.dir} ${item.deg}°`], `${opposite} ${item.deg}°`, `相对位置方向相反、角度不变、距离相等，${item.b}在${item.a}的${opposite} ${item.deg}°方向。`);
    }
    if (kind === 3) {
      const d1 = rng.pick(["东", "南", "西", "北"]);
      const deg = rng.int(1, 8) * 10;
      return fill(`以学校为观测点，小明家在东偏北 ${deg}° 方向。以小明家为观测点，学校在（西偏南） ${deg}° 方向。请填“西偏南、西偏北、东偏南”中合适的一个。`, "西偏南", `方向相对：东对西、北对南，角度不变。`, { inputMode: "text" });
    }
    return fill(`小明先向东走 60 米，再向西走 25 米，这时他在起点东面多少米处？`, String(35), `向东 60 米，又向西 25 米，相当于向东 60－25＝35 米。`);
  });
};

// ---------------- 图形的运动：平移、旋转、轴对称 ----------------
export const motionMath: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "mixed";
  return uniqueQuestions(rng, count, () => {
    const sub = mode === "mixed" ? rng.pick(["symmetry", "translate", "rotate"]) : mode;
    if (sub === "symmetry") {
      const kind = rng.int(0, 4);
      if (kind === 0) {
        const shape = rng.pick([
          { name: "长方形", n: "2" },
          { name: "正方形", n: "4" },
          { name: "圆", n: "无数" },
          { name: "等边三角形", n: "3" },
          { name: "等腰三角形", n: "1" }
        ]);
        return fill(`${shape.name}有（ ）条对称轴。`, shape.n, `${shape.name}沿对称轴对折，两边完全重合，共有 ${shape.n} 条对称轴。`, { inputMode: "text" });
      }
      if (kind === 1) {
        return choice(rng, "一般的平行四边形是轴对称图形吗？", ["是", "不是", "一定是"], "不是", "一般的平行四边形对折后不能完全重合，不是轴对称图形。");
      }
      if (kind === 2) {
        return choice(rng, "圆是轴对称图形，它有（ ）条对称轴。", ["1 条", "2 条", "无数条"], "无数条", "过圆心的任意一条直线都是圆的对称轴，有无数条。");
      }
      if (kind === 3) {
        return choice(rng, "把一张长方形纸对折后剪出一个小洞，展开后得到的图案是（ ）。", ["轴对称图形", "不是轴对称图形", "圆"], "轴对称图形", "对折剪出的图案沿折痕左右对称，是轴对称图形。");
      }
      const n = rng.int(3, 12);
      if (rng.chance(0.3)) {
        return choice(rng, "一个正六边形有（ ）条对称轴。", ["3", "6", "12"], "6", "正 n 边形有 n 条对称轴，正六边形有 6 条对称轴。");
      }
      return fill(`一个正 ${n} 边形有（ ）条对称轴。`, String(n), `正 n 边形有 n 条对称轴，正 ${n} 边形有 ${n} 条。`);
    }
    if (sub === "translate") {
      const kind = rng.int(0, 3);
      if (kind === 0) {
        const a = rng.int(3, 9);
        const b = rng.int(1, a - 1);
        return fill(`一个图形向右平移 ${a} 格，再向左平移 ${b} 格，相当于向右平移（ ）格。`, String(a - b), `先向右 ${a} 格，再向左 ${b} 格，净移动 ${a}－${b}＝${a - b} 格。`);
      }
      if (kind === 1) {
        const a = rng.int(2, 7);
        let b = rng.int(1, 6);
        if (b === a) b = a - 1 >= 1 ? a - 1 : a + 1;
        return fill(`把一个图形先向上平移 ${a} 格，再向下平移 ${b} 格，相当于向（ ）平移。填“上”或“下”。`, a > b ? "上" : "下", `先向上 ${a} 格，再向下 ${b} 格，抵消后净效果是向${a > b ? "上" : "下"}平移 ${Math.abs(a - b)} 格。`, { inputMode: "text" });
      }
      if (kind === 2) {
        return choice(rng, "平移后，图形的形状和大小（ ）。", ["不变", "变大", "变小"], "不变", "平移只改变图形的位置，不改变图形的形状和大小。");
      }
      const dir = rng.pick(["上", "下", "左", "右"]);
      const step = rng.int(2, 6);
      return choice(rng, `把三角形向${dir}平移 ${step} 格，平移后三角形的内角和是（ ）。`, ["180°", "90°", "不确定"], "180°", "平移不改变图形形状，三角形的内角和始终是 180°。");
    }
    // rotate
    const kind = rng.int(0, 4);
    if (kind === 0) {
      const h1 = rng.int(1, 11);
      const delta = rng.int(1, 12 - h1);
      const h2 = h1 + delta;
      const deg = delta * 30;
      return fill(`钟面上时针从 ${h1} 时走到 ${h2} 时，时针绕中心顺时针旋转了多少度？`, String(deg), `钟面 12 个大格，每格 30°，走了 ${delta} 大格，旋转 ${deg}°。`);
    }
    if (kind === 1) {
      return choice(rng, "拉开抽屉属于（ ）现象。", ["平移", "旋转", "轴对称"], "平移", "抽屉沿直线移动，属于平移现象。");
    }
    if (kind === 2) {
      return choice(rng, "风车转动属于（ ）现象。", ["平移", "旋转", "轴对称"], "旋转", "风车绕中心转动，属于旋转现象。");
    }
    if (kind === 3) {
      const angle = rng.pick([90, 180]);
      const dir = rng.pick(["顺", "逆"]);
      return fill(`把一个图形绕点 O ${dir}时针旋转 ${angle / 2}°，再${dir}时针旋转 ${angle / 2}°，一共旋转了（ ）°。`, String(angle), `${angle / 2}°＋${angle / 2}°＝${angle}°。`);
    }
    return fill(`把一个图形绕点 O 顺时针旋转 90°，再顺时针旋转 90°，相当于顺时针旋转（ ）°。`, "180", "90°＋90°＝180°。");
  });
};

// ---------------- 观察物体（从不同方向看小正方体） ----------------
export const observeMath: Gen = (rng, params, count, level) => {
  const p = P(params);
  const twoRows = p.twoRows ?? (level >= 2);
  return uniqueQuestions(rng, count, () => {
    if (!twoRows || rng.chance(0.5)) {
      const n = rng.int(3, 4);
      const heights = Array.from({ length: n }, () => rng.int(1, 3));
      const total = heights.reduce((a, b) => a + b, 0);
      const fronts = total;
      const sides = Math.max(...heights);
      const tops = n;
      const kind = rng.int(0, 4);
      const desc = `用同样的小正方体摆成一排，从左到右每摞分别有 ${heights.join("、")} 个。`;
      if (kind === 0) return fill(`${desc}从正面看，一共看到（ ）个小正方形。`, String(fronts), `从正面看，每摞都能看到，个数相加：${heights.join("＋")}＝${fronts}。`);
      if (kind === 1) return fill(`${desc}从上面看，一共看到（ ）个小正方形。`, String(tops), `从上面看只能看到有几摞，共 ${tops} 个小正方形。`);
      if (kind === 2) return fill(`${desc}从左面看，一共看到（ ）个小正方形。`, String(sides), `从左面看，看到的是最高那摞的高度 ${sides}。`);
      if (kind === 3) return fill(`${desc}一共用了（ ）个小正方体。`, String(total), `把每摞的个数相加：${total} 个。`);
      return choice(rng, `${desc}从上面看到的图形是（ ）。`, ["一排 3 个正方形", `一排 ${n} 个正方形`, `一列 ${sides} 个正方形`], `一排 ${n} 个正方形`, `从上面看，每摞露出的顶面是一个正方形，共一排 ${n} 个。`);
    }
    const grid = [
      [rng.int(1, 3), rng.int(1, 3)],
      [rng.int(0, 3), rng.int(0, 3)]
    ];
    if (grid[0][0] + grid[0][1] + grid[1][0] + grid[1][1] === 0) return null;
    const front = Math.max(grid[0][0], grid[1][0]) + Math.max(grid[0][1], grid[1][1]);
    const side = Math.max(grid[0][0], grid[0][1]) + Math.max(grid[1][0], grid[1][1]);
    const top = grid.flat().filter(v => v > 0).length;
    const total = grid.flat().reduce((a, b) => a + b, 0);
    const desc = `用同样的小正方体摆成前后两排、左右两列，每摞的个数是：前排左 ${grid[0][0]}、右 ${grid[0][1]}；后排左 ${grid[1][0]}、右 ${grid[1][1]}。`;
    const kind = rng.int(0, 4);
    if (kind === 0) return fill(`${desc}从正面看，一共看到（ ）个小正方形。`, String(front), `从正面看每列取前后两排中较高的：左列 ${Math.max(grid[0][0], grid[1][0])} 个，右列 ${Math.max(grid[0][1], grid[1][1])} 个，共 ${front} 个。`);
    if (kind === 1) return fill(`${desc}从左面看，一共看到（ ）个小正方形。`, String(side), `从左面看每排取左右两列中较高的：前排 ${Math.max(grid[0][0], grid[0][1])} 个，后排 ${Math.max(grid[1][0], grid[1][1])} 个，共 ${side} 个。`);
    if (kind === 2) return fill(`${desc}从上面看，一共看到（ ）个小正方形。`, String(top), `从上面看，有正方体的位置就能看到一个小正方形，共 ${top} 个。`);
    if (kind === 3) return fill(`${desc}一共用了（ ）个小正方体。`, String(total), `四个位置的个数相加：${total} 个。`);
    return choice(rng, `${desc}从上面看，看到的小正方形个数是（ ）。`, [String(top), String(top + 1), String(front)], String(top), `从上面看，有正方体就有 1 个小正方形，共 ${top} 个。`);
  });
};

// ---------------- 统计与数据 ----------------
export const dataInterpret: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "basic";
  const contextSets: Record<string, { labels: string[]; subject: string; unit: string }> = {
    basic: { labels: ["猫", "狗", "兔"], subject: "最喜欢的动物", unit: "人" },
    recycle: { labels: ["可回收物", "厨余垃圾", "其他垃圾"], subject: "垃圾分类情况", unit: "件" },
    sport: { labels: ["跳绳", "跑步", "打球"], subject: "最喜欢的运动", unit: "人" },
    travel: { labels: ["步行", "骑车", "乘车"], subject: "出行方式", unit: "人" },
    water: { labels: ["洗菜水", "淘米水", "雨水"], subject: "收集的水", unit: "升" },
    farm: { labels: ["小麦", "玉米", "大豆"], subject: "农田收获的农作物", unit: "袋" },
    friend: { labels: ["阅读", "运动", "画画"], subject: "最喜欢的活动", unit: "人" },
    height: { labels: ["第一组", "第二组", "第三组"], subject: "各组同学", unit: "人" }
  };
  return uniqueQuestions(rng, count, () => {
    const meta = contextSets[p.context ?? "basic"] ?? contextSets.basic;
    const labels = meta.labels;
    if (mode === "basic" || mode === "survey") {
      const vals = labels.map(() => rng.int(4, 18));
      const total = vals.reduce((a, b) => a + b, 0);
      const maxIdx = vals.indexOf(Math.max(...vals));
      const minIdx = vals.indexOf(Math.min(...vals));
      const u = meta.unit;
      const desc = `${labels.map((l, i) => `${l} ${vals[i]} ${u}`).join("，")}`;
      const kind = rng.int(0, 4);
      if (kind === 0) return fill(`调查${meta.subject}，结果如下：${desc}。一共有多少${u}？`, String(total), `把各部分数量相加：${vals.join("＋")}＝${total} ${u}。`);
      if (kind === 1) return fill(`调查${meta.subject}，结果如下：${desc}。${labels[maxIdx]}比${labels[minIdx]}多多少${u}？`, String(vals[maxIdx] - vals[minIdx]), `${vals[maxIdx]}－${vals[minIdx]}＝${vals[maxIdx] - vals[minIdx]} ${u}。`);
      if (kind === 2) return choice(rng, `调查${meta.subject}，结果如下：${desc}。数量最多的是哪一项？`, labels, labels[maxIdx], `比较各数：${vals.join("、")}，最大的是 ${vals[maxIdx]}，对应${labels[maxIdx]}。`);
      if (kind === 3) return choice(rng, `要了解全班同学最喜欢的运动项目，下面哪种方法最合适？`, ["举手调查并记录", "随便猜一猜", "只看一个同学"], "举手调查并记录", "收集数据要实际调查、如实记录，不能凭猜测。");
      return fill(`调查${meta.subject}，结果如下：${desc}。${labels[0]}和${labels[1]}一共有多少${u}？`, String(vals[0] + vals[1]), `${vals[0]}＋${vals[1]}＝${vals[0] + vals[1]} ${u}。`);
    }
    if (mode === "average") {
      const kind = rng.int(0, 4);
      if (kind === 0) {
        const avg = rng.int(15, 45);
        const nums = [avg + rng.int(-6, 6), avg + rng.int(-5, 5), avg + rng.int(-4, 4), avg + rng.int(-3, 3)];
        const diff = avg * 4 - nums.reduce((a, b) => a + b, 0);
        nums[3] = (nums[3] ?? avg) + diff;
        if (nums.some(n => n <= 0)) return null;
        return fill(`四名同学跳绳的成绩分别是 ${nums.join("、")} 个，平均每人跳多少个？`, String(avg), `平均数＝总个数÷人数＝（${nums.join("＋")}）÷4＝${avg} 个。`);
      }
      if (kind === 1) {
        const base = rng.int(15, 45);
        const total = base * 5;
        const four = [rng.int(5, 30), rng.int(5, 30), rng.int(5, 30), rng.int(5, 30)];
        const fifth = total - four.reduce((a, b) => a + b, 0);
        if (fifth <= 0 || fifth > 100) return null;
        return fill(`五个数的平均数是 ${base}，其中四个数分别是 ${four.join("、")}，第五个数是多少？`, String(fifth), `五个数的总和是 ${base}×5＝${total}，第五个数＝${total}－${four.join("－")}＝${fifth}。`);
      }
      if (kind === 2) {
        const base = rng.int(75, 95);
        const fourth = base + rng.int(1, 8);
        const ans = (base * 3 + fourth) / 4;
        return fill(`小明前 3 次数学测验的平均分是 ${base} 分，第 4 次考了 ${fourth} 分，4 次的平均分是多少分？`, fmtDecimal(ans, 2), `前 3 次总分 ${base}×3＝${base * 3} 分，加上第 4 次 ${fourth} 分得 ${base * 3 + fourth} 分，平均 ${fmtDecimal(ans, 2)} 分。`, { inputMode: "decimal" });
      }
      if (kind === 3) {
        const a = rng.int(4, 12);
        const b = a + rng.int(2, 6);
        return fill(`一组数据：${a}、${b}、${a + 1}、${b - 1}，这组数据的平均数是多少？`, fmtDecimal((2 * a + 2 * b) / 4), `先求和：${a}＋${b}＋${a + 1}＋${b - 1}＝${2 * a + 2 * b}，再除以 4 得 ${fmtDecimal((a + b) / 2, 2)}。`, { inputMode: "decimal" });
      }
      return choice(rng, "平均数能反映一组数据的（ ）。", ["总体水平", "最大值", "最小值"], "总体水平", "平均数反映一组数据的总体水平，不一定是其中的某一个数。");
    }
    if (mode === "double" || mode === "table") {
      const rowA = rng.int(8, 25);
      const rowB = rng.int(8, 25);
      const rowC = rng.int(5, 20);
      const rowD = rng.int(5, 20);
      const kind = rng.int(0, 3);
      if (kind === 0) return fill(`三年级一班男生有 ${rowA} 人、女生有 ${rowB} 人；二班男生有 ${rowC} 人、女生有 ${rowD} 人。一班一共有多少人？`, String(rowA + rowB), `${rowA}＋${rowB}＝${rowA + rowB} 人。`);
      if (kind === 1) return fill(`三年级一班男生 ${rowA} 人、女生 ${rowB} 人；二班男生 ${rowC} 人、女生 ${rowD} 人。两个班男生一共有多少人？`, String(rowA + rowC), `${rowA}＋${rowC}＝${rowA + rowC} 人。`);
      if (kind === 2) return fill(`三年级一班男生 ${rowA} 人、女生 ${rowB} 人；二班男生 ${rowC} 人、女生 ${rowD} 人。一班比二班多多少人？`, String(rowA + rowB - rowC - rowD), `一班共 ${rowA + rowB} 人，二班共 ${rowC + rowD} 人，相差 ${rowA + rowB - rowC - rowD} 人。`);
      return choice(rng, "要同时比较两个班男生和女生的人数，选用（ ）最清楚。", ["复式统计表", "单式统计表", "一个数字"], "复式统计表", "复式统计表能同时呈现两组或多组数据，便于比较。");
    }
    if (mode === "chart") {
      const kind = rng.int(0, 5);
      if (kind === 0) {
        const unit = rng.int(2, 10);
        const bars = rng.int(2, 8);
        return fill(`在一幅条形统计图中，1 格表示 ${unit} 人，某个直条高 ${bars} 格，表示多少人？`, String(unit * bars), `1 格表示 ${unit} 人，${bars} 格就是 ${unit}×${bars}＝${unit * bars} 人。`);
      }
      if (kind === 1) return choice(rng, "要清楚地表示出各部分数量与总数之间的关系，最好选用（ ）。", ["扇形统计图", "条形统计图", "折线统计图"], "扇形统计图", "扇形统计图能反映各部分占总数的百分比。");
      if (kind === 2) return choice(rng, "要表示一组数据的变化趋势，最好选用（ ）。", ["折线统计图", "扇形统计图", "统计表"], "折线统计图", "折线统计图能清楚地反映数量的增减变化趋势。");
      if (kind === 3) return choice(rng, "要比较几种物品数量的多少，最好选用（ ）。", ["条形统计图", "扇形统计图", "折线统计图"], "条形统计图", "条形统计图能直观比较数量的多少。");
      if (kind === 4) {
        const data = Array.from({ length: 5 }, () => rng.int(10, 40));
        return fill(`某地一周气温记录（单位：℃）：${data.join("、")}。这一周的最高气温比最低气温高多少摄氏度？`, String(Math.max(...data) - Math.min(...data)), `最高 ${Math.max(...data)}℃，最低 ${Math.min(...data)}℃，相差 ${Math.max(...data) - Math.min(...data)}℃。`);
      }
      const data = Array.from({ length: 5 }, () => rng.int(10, 40));
      const month = rng.int(2, 5);
      return choice(rng, `某地连续五天最高气温：${data.join("、")}。第 ${month} 天比前一天升高了还是降低了？`, ["升高", "降低", "一样"], data[month - 1] > data[month - 2] ? "升高" : data[month - 1] < data[month - 2] ? "降低" : "一样", `比较第 ${month - 1} 天 ${data[month - 2]}℃ 和第 ${month} 天 ${data[month - 1]}℃：${data[month - 1] > data[month - 2] ? "升高" : data[month - 1] < data[month - 2] ? "降低" : "相同"}。`);
    }
    if (mode === "line") {
      const values = Array.from({ length: 6 }, (_, i) => 10 + i * rng.int(2, 5) + rng.int(-3, 3));
      const kind = rng.int(0, 3);
      if (kind === 0) return fill(`某商店一周每天的营业额（单位：元）分别是：${values.join("、")}。营业额最高的是多少元？`, String(Math.max(...values)), `比较这组数据，最大的是 ${Math.max(...values)}。`);
      if (kind === 1) return fill(`一周营业额：${values.join("、")}（单位：元）。最高营业额比最低营业额多多少元？`, String(Math.max(...values) - Math.min(...values)), `${Math.max(...values)}－${Math.min(...values)}＝${Math.max(...values) - Math.min(...values)} 元。`);
      if (kind === 2) return choice(rng, `一周营业额：${values.join("、")}（单位：元）。整体趋势是（ ）。`, ["上升", "下降", "保持不变"], values[5] > values[0] ? "上升" : values[5] < values[0] ? "下降" : "保持不变", `首尾比较，期末营业额${values[5] > values[0] ? "高于" : values[5] < values[0] ? "低于" : "等于"}期初，趋势是${values[5] > values[0] ? "上升" : values[5] < values[0] ? "下降" : "不变"}。`);
      return fill(`一周营业额：${values.join("、")}（单位：元）。平均每天的营业额是多少元？`, fmtDecimal(values.reduce((a, b) => a + b, 0) / values.length), `总和÷天数＝（${values.join("＋")}）÷6＝${fmtDecimal(values.reduce((a, b) => a + b, 0) / values.length)} 元。`, { inputMode: "decimal" });
    }
    if (mode === "pie") {
      const pct = rng.pick([10, 20, 25, 30, 40, 50]);
      const total = rng.int(2, 10) * 100;
      const kind = rng.int(0, 3);
      if (kind === 0) return fill(`扇形统计图中，某部分占总数的 ${pct}%，它所对应的圆心角是多少度？`, String((360 * pct) / 100), `整个圆是 360°，${pct}% 对应 360°×${pct}%＝${(360 * pct) / 100}°。`);
      if (kind === 1) return fill(`六年级有学生 ${total} 人，其中喜欢足球的占 ${pct}%，喜欢足球的有多少人？`, String((total * pct) / 100), `求一个数的百分之几，用乘法：${total}×${pct}%＝${(total * pct) / 100} 人。`);
      if (kind === 2) return fill(`扇形统计图中某扇形圆心角是 ${(360 * pct) / 100}°，它占整个圆的百分之几？填数字。`, String(pct), `部分占整体的百分比＝圆心角÷360°：${(360 * pct) / 100}÷360＝${pct}%。`);
      return choice(rng, "扇形统计图能直接看出（ ）。", ["各部分占总数的百分比", "具体数量的增减", "数据的排列顺序"], "各部分占总数的百分比", "扇形的大小表示部分占整体的百分比。");
    }
    // survey / basic fallback
    const vals = labels.map(() => rng.int(3, 15));
    const total = vals.reduce((a, b) => a + b, 0);
    return fill(`整理数据：${labels.map((l, i) => `${l} ${vals[i]} ${meta.unit}`).join("，")}。一共有多少${meta.unit}？`, String(total), `${vals.join("＋")}＝${total}。`);
  });
};

// ---------------- 可能性 ----------------
export const probabilityMath: Gen = (rng, params, count, level) => {
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 4);
    if (kind === 0) {
      const r = rng.int(2, 8);
      let b = rng.int(2, 8);
      if (b === r) b += 1;
      const redMore = r > b;
      return choice(rng, `袋子里有 ${r} 个红球和 ${b} 个蓝球（除颜色外都相同），任意摸出一个球，摸到（ ）的可能性大。`, ["红球", "蓝球", "一样大"], redMore ? "红球" : "蓝球", `数量多的那种球被摸到的可能性大：红球 ${r} 个，蓝球 ${b} 个，${redMore ? "红球" : "蓝球"}更多。`);
    }
    if (kind === 1) {
      const r = rng.int(2, 9);
      return choice(rng, `袋子里有 ${r} 个红球和 ${r} 个蓝球，任意摸出一个球，摸到红球和蓝球的可能性（ ）。`, ["一样大", "红球大", "蓝球大"], "一样大", `两种球数量相同，摸到的可能性一样大。`);
    }
    if (kind === 2) {
      const items = [
        ["袋子里全是红球，任意摸一个，摸到的是红球。", "一定"],
        ["袋子里全是白球，任意摸一个，摸到红球。", "不可能"],
        ["抛一枚硬币，正面朝上。", "可能"],
        ["太阳从西边升起。", "不可能"],
        ["明天会下雨。", "可能"],
        ["人会长出翅膀飞上天。", "不可能"],
        ["从装有 5 个黄球的袋子里摸出黄球。", "一定"],
        ["掷一枚骰子，掷出的点数是 7。", "不可能"],
        ["从装有红、蓝两色球的袋子里摸出红球。", "可能"]
      ];
      const item = rng.pick(items);
      return choice(rng, `判断下面事件发生的可能性：${item[0]}`, ["一定", "可能", "不可能"], item[1] as string, `根据事件是否必然发生、是否可能发生或绝不可能发生判断：${item[1]}。`);
    }
    if (kind === 3) {
      const prompts = [
        ["转盘上红色区域比蓝色区域大，指针停在（ ）区域的可能性大。", ["红色", "蓝色", "一样大"], "红色"],
        ["摸球游戏中想让摸到红球的可能性更大，应该让袋子里红球的数量（ ）。", ["多一些", "少一些", "一样多"], "多一些"],
        ["抛硬币时，正面朝上和反面朝上的可能性（ ）。", ["相等", "正面大", "反面大"], "相等"]
      ];
      const item = rng.pick(prompts);
      return choice(rng, item[0] as string, item[1] as string[], item[2] as string, "可能性的大小与对应对象数量的多少有关。");
    }
    const points = [
      ["从盒子里任意摸出一个球，可能是白球，也可能是黄球，盒子里一定装有（ ）。", "白球和黄球", ["只有白球", "只有黄球", "白球和黄球"]],
      ["盒子里只有 6 个红球，任意摸一个，摸到蓝球是（ ）。", "不可能", ["一定", "可能", "不可能"]],
      ["天气预报说明天降水概率 30%，说明明天（ ）。", "可能下雨", ["一定下雨", "可能下雨", "不可能下雨"]]
    ];
    const item = rng.pick(points);
    return choice(rng, item[0] as string, item[2] as string[], item[1] as string, `根据可能性知识判断：${item[1]}。`);
  });
};

// ---------------- 搭配、植树、鸡兔同笼、鸽巢、优化、打电话、集合、推理 ----------------
export const combinations: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "pairs";
  return uniqueQuestions(rng, count, () => {
    if (mode === "pairs") {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      return fill(`有 ${a} 件上衣和 ${b} 条裤子，一件上衣搭配一条裤子，一共有多少种不同的搭配？`, String(a * b), `每件上衣都能配 ${b} 条裤子，共 ${a}×${b}＝${a * b} 种。`);
    }
    if (mode === "arrange") {
      const kind = rng.int(0, 2);
      const digits = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 3);
      if (kind === 0) {
        const two = digits.slice(0, 3);
        return fill(`用数字 ${two.join("、")} 组成没有重复数字的两位数，一共能组成多少个？`, String(two.length * (two.length - 1)), `十位有 ${two.length} 种选法，个位有 ${two.length - 1} 种，共 ${two.length}×${two.length - 1}＝${two.length * (two.length - 1)} 个。`);
      }
      if (kind === 1) {
        const withZero = [0, ...digits.slice(0, 2)];
        const count2 = (withZero.length - 1) * (withZero.length - 1);
        return fill(`用数字 0、${withZero[1]}、${withZero[2]} 组成没有重复数字的两位数，一共能组成多少个？`, String(count2), `十位不能是 0，有 2 种选法；个位有 2 种选法，共 2×2＝${count2} 个。`);
      }
      const d3 = digits.slice(0, 3);
      return fill(`用数字 ${d3.join("、")} 组成没有重复数字的三位数，一共能组成多少个？`, "6", `百位有 3 种选法，十位有 2 种，个位有 1 种，共 3×2×1＝6 个。`);
    }
    const n = rng.int(3, 10);
    const kind = rng.int(0, 2);
    if (kind === 0) return fill(`${n} 个人每两人握一次手，一共要握多少次手？`, String((n * (n - 1)) / 2), `第一个人要和其他 ${n - 1} 人握手，但每次握手算了两次：${n}×${n - 1}÷2＝${(n * (n - 1)) / 2} 次。`);
    if (kind === 1) return fill(`从 ${n} 名同学中选出 2 名参加比赛，一共有多少种选法？`, String((n * (n - 1)) / 2), `组合数：${n}×${n - 1}÷2＝${(n * (n - 1)) / 2} 种。`);
    return fill(`${n} 支球队进行单循环比赛（每两支球队都要赛一场），一共要赛多少场？`, String((n * (n - 1)) / 2), `每两支球队赛一场，共 ${n}×${n - 1}÷2＝${(n * (n - 1)) / 2} 场。`);
  });
};

export const chickenRabbit: Gen = (rng, params, count) => {
  return uniqueQuestions(rng, count, () => {
    const heads = rng.int(5, 24);
    const rabbits = rng.int(1, heads - 1);
    const chickens = heads - rabbits;
    const legs = chickens * 2 + rabbits * 4;
    const askRabbits = rng.chance(0.5);
    return fill(`笼子里有鸡和兔共 ${heads} 只，数一数一共有 ${legs} 条腿。${askRabbits ? "兔" : "鸡"}有多少只？`, String(askRabbits ? rabbits : chickens), `假设全是鸡，有 ${heads * 2} 条腿，少了 ${legs - heads * 2} 条腿；每把一只鸡换成兔多 2 条腿，所以兔有（${legs}－${heads * 2}）÷2＝${rabbits} 只，鸡有 ${heads}－${rabbits}＝${chickens} 只。`);
  });
};

export const plantTree: Gen = (rng, params, count, level) => {
  const p = P(params);
  const mode = p.mode ?? "mixed";
  return uniqueQuestions(rng, count, () => {
    const sub = mode === "mixed" ? rng.pick(["both", "none", "one", "circle", "saw", "spacing"]) : mode;
    const distance = rng.int(2, 10);
    const intervals = rng.int(4, 15);
    const length = distance * intervals;
    if (sub === "both") return fill(`一条小路长 ${length} 米，每隔 ${distance} 米栽一棵树（两端都栽），一共要栽多少棵树？`, String(intervals + 1), `间隔数＝${length}÷${distance}＝${intervals}，两端都栽，棵数＝间隔数＋1＝${intervals + 1} 棵。`);
    if (sub === "none") return fill(`一条小路长 ${length} 米，每隔 ${distance} 米栽一棵树（两端都不栽），一共要栽多少棵树？`, String(intervals - 1), `间隔数＝${intervals}，两端都不栽，棵数＝间隔数－1＝${intervals - 1} 棵。`);
    if (sub === "one") return fill(`一条小路长 ${length} 米，每隔 ${distance} 米栽一棵树（一端栽、一端不栽），一共要栽多少棵树？`, String(intervals), `一端栽一端不栽时，棵数等于间隔数：${intervals} 棵。`);
    if (sub === "circle") return fill(`在一个周长 ${length} 米的圆形花坛周围，每隔 ${distance} 米栽一棵花（首尾相接），一共要栽多少棵？`, String(intervals), `封闭图形中，棵数等于间隔数：${length}÷${distance}＝${intervals} 棵。`);
    if (sub === "saw") {
      const pieces = rng.int(4, 9);
      const minutes = rng.int(2, 6);
      return fill(`把一根木头锯成 ${pieces} 段，每锯一次需要 ${minutes} 分钟，一共需要多少分钟？`, String((pieces - 1) * minutes), `锯成 ${pieces} 段需要锯 ${pieces - 1} 次：${pieces - 1}×${minutes}＝${(pieces - 1) * minutes} 分钟。`);
    }
    // 间隔排列
    const a = rng.int(4, 12);
    if (rng.chance(0.5)) {
      return fill(`○和△一一间隔排成一排，两端都是○，○有 ${a} 个，△有多少个？`, String(a - 1), `两端相同的间隔排列中，两端的那种图形比另一种多 1 个，所以△有 ${a - 1} 个。`);
    }
    return fill(`□和☆一一间隔排成一排，两端分别是□和☆，□有 ${a} 个，☆有多少个？`, String(a), `两端不同的间隔排列中，两种图形数量相等，所以☆有 ${a} 个。`);
  });
};

export const pigeonhole: Gen = (rng, params, count) => {
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 3);
    if (kind === 0) {
      const m = rng.int(2, 5);
      const n = m * rng.int(1, 3) + rng.int(1, m - 1);
      const ans = Math.ceil(n / m);
      return fill(`把 ${n} 个苹果放进 ${m} 个抽屉，总有一个抽屉里至少放进多少个苹果？`, String(ans), `平均分：${n}÷${m}＝${Math.floor(n / m)}……${n % m}，至少有一个抽屉放 ${Math.floor(n / m)}＋1＝${ans} 个。`);
    }
    if (kind === 1) {
      const k = rng.int(3, 6);
      const ans = k + 1;
      return fill(`盒子里有 ${k} 种颜色的球（每种颜色都有足够多的球），从中任意摸出若干个，要保证摸出的球中至少有两个颜色相同，至少要摸出多少个球？`, String(ans), `最坏情况先摸出 ${k} 个颜色各不相同的球，再摸 1 个一定与其中某个同色，至少摸 ${k}＋1＝${ans} 个。`);
    }
    if (kind === 2) {
      const days = rng.int(4, 7);
      const students = days * rng.int(2, 5) + 1;
      const ans = Math.ceil(students / days);
      return fill(`一个小组有 ${students} 名同学，他们出生在一年中的 ${days} 个月份里，至少有几名同学出生在同一个月？`, String(ans), `平均分配：${students}÷${days}＝${Math.floor(students / days)}……${students % days}，至少有一个月有 ${Math.floor(students / days) + 1}＝${ans} 名同学。`);
    }
    const colors = rng.int(2, 4);
    const each = rng.int(2, 5);
    const ans = colors + 1;
    return fill(`有红、黄、蓝等 ${colors} 种颜色的袜子各 ${each} 只（袜子不分左右），闭着眼睛摸，至少要摸出多少只才能保证有一双同色的袜子？`, String(ans), `最坏情况先每种颜色各摸出 1 只，共 ${colors} 只，再摸 1 只一定与其中一只同色，所以至少摸 ${colors}＋1＝${ans} 只。`);
  });
};

export const optimize: Gen = (rng, params, count) => {
  const p = P(params);
  return uniqueQuestions(rng, count, () => {
    const kind = p.travel ? rng.pick([2, 4]) : rng.pick([0, 1, 2, 3, 5]);
    if (kind === 0) {
      const n = rng.int(2, 10);
      const minutes = rng.pick([2, 3]);
      const ans = n <= 1 ? 2 * minutes : n * minutes;
      return fill(`一口锅每次最多烙 2 张饼，饼的两面都要烙，每面需要 ${minutes} 分钟。烙 ${n} 张饼最少需要多少分钟？`, String(ans), `n≥2 时，合理安排使锅里每次都有 2 张饼，总时间＝${n}×${minutes}＝${ans} 分钟。`);
    }
    if (kind === 1) {
      return fill(`小明帮妈妈烧水泡茶：洗水壶 1 分钟，接水 1 分钟，烧水 8 分钟，洗茶杯 2 分钟，找茶叶 1 分钟，沏茶 1 分钟。要让客人尽快喝上茶，最少需要多少分钟？`, "11", "洗水壶 1 分钟→接水 1 分钟→烧水 8 分钟（烧水时同时洗茶杯 2 分钟、找茶叶 1 分钟）→沏茶 1 分钟，共 1＋1＋8＋1＝11 分钟。");
    }
    if (kind === 2) {
      const capA = rng.int(3, 5);
      const costA = rng.int(8, 14);
      const capB = rng.int(2, 3);
      const costB = rng.int(5, 8);
      const people = rng.int(8, 20);
      let best = Infinity;
      for (let a = 0; a <= Math.ceil(people / capA); a += 1) {
        const rest = Math.max(0, people - a * capA);
        const b = Math.ceil(rest / capB);
        const cost = a * costA + b * costB;
        if (cost < best) best = cost;
      }
      return fill(`租车游玩：大车每辆限乘 ${capA} 人，租金 ${costA} 元；小车每辆限乘 ${capB} 人，租金 ${costB} 元。共有 ${people} 人，怎样租车最省钱？最少要花多少元？请填最少的租金。`, String(best), `把所有租车方案都算一算，比较总租金，最少需要 ${best} 元。`);
    }
    if (kind === 3) {
      return fill(`妈妈要烙 3 张饼，锅里每次最多烙 2 张，饼的两面都要烙，每面 3 分钟。最少需要多少分钟？`, "9", "先烙两张饼的正面（3 分钟），再烙第一张的反面和第三张的正面（3 分钟），最后烙第二张的反面和第三张的反面（3 分钟），共 9 分钟。");
    }
    if (kind === 4) {
      const cost = rng.int(20, 80);
      const people = rng.int(2, 6);
      const discount = rng.pick([0.8, 0.9]);
      return fill(`旅游团有 ${people} 人，门票每人 ${cost} 元，团体票打 ${discount * 10} 折，买门票一共需要多少元？`, fmtDecimal(people * cost * discount, 2), `总票价 ${people}×${cost}＝${people * cost} 元，打 ${discount * 10} 折后是 ${fp(people * cost * discount)} 元。`, { inputMode: "decimal" });
    }
    return fill(`平底锅每次最多烙 2 张饼，每面 3 分钟，烙 4 张饼最少需要多少分钟？`, "12", "4 张饼共 8 面，每次烙 2 面，需要 4 次：4×3＝12 分钟。");
  });
};

function fp(n: number): string {
  return String(Math.round(n * 100) / 100);
}

export const phoneCall: Gen = (rng, params, count) => {
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 3);
    const n = rng.int(2, 5);
    if (kind === 0) return fill(`老师接到紧急通知后，用打电话的方式通知学生：每分钟每个人通知 1 人（接到通知的人下一分钟也通知别人）。第 ${n} 分钟新通知了多少人？`, String(2 ** (n - 1)), `每人每分钟通知 1 人，第 n 分钟新通知 2^(n-1) 人：第 ${n} 分钟是 2^${n - 1}＝${2 ** (n - 1)} 人。`);
    if (kind === 1) return fill(`按每分钟每人通知 1 人的方式，${n} 分钟后一共通知了多少人？`, String(2 ** n - 1), `1＋2＋4＋…＋2^(n-1)＝2^n－1＝${2 ** n}－1＝${2 ** n - 1} 人。`);
    if (kind === 2) {
      const targets = rng.pick([3, 7, 15, 31, 50]);
      const minutes = Math.ceil(Math.log2(targets + 1));
      return fill(`要通知 ${targets} 名学生，每分钟每人通知 1 人，至少需要多少分钟？`, String(minutes), `n 分钟最多通知 2^n－1 人，2^${minutes}－1＝${2 ** minutes - 1} ≥ ${targets}，至少需要 ${minutes} 分钟。`);
    }
    return fill(`一个合唱队有 ${n * 2} 人，老师先通知 1 名队长，再让每个人同时去通知下一人（类似打电话），如果每分钟通知 1 轮，至少需要几轮能全部通知到？`, String(Math.ceil(Math.log2(n * 2 + 1))), `每轮接到通知的人数翻倍，n 轮后最多通知 2^n－1 人；2^${Math.ceil(Math.log2(n * 2 + 1))}－1 ≥ ${n * 2}，至少 ${Math.ceil(Math.log2(n * 2 + 1))} 轮。`);
  });
};

export const setVenn: Gen = (rng, params, count) => {
  return uniqueQuestions(rng, count, () => {
    const a = rng.int(5, 18);
    const b = rng.int(5, 18);
    const both = rng.int(1, Math.min(a, b) - 1);
    const total = a + b - both;
    const kind = rng.int(0, 3);
    if (kind === 0) return fill(`参加语文小组的有 ${a} 人，参加数学小组的有 ${b} 人，两个小组都参加的有 ${both} 人。一共有多少人参加？`, String(total), `用容斥原理：${a}＋${b}－${both}＝${total} 人（重复计算的 ${both} 人只算一次）。`);
    if (kind === 1) return fill(`参加语文小组的有 ${a} 人，参加数学小组的有 ${b} 人，两个小组都参加的有 ${both} 人。只参加语文小组的有多少人？`, String(a - both), `只参加语文＝参加语文的人数－两组都参加的人数：${a}－${both}＝${a - both} 人。`);
    if (kind === 2) return fill(`参加语文小组的有 ${a} 人，参加数学小组的有 ${b} 人，两个小组都参加的有 ${both} 人。只参加数学小组的有多少人？`, String(b - both), `只参加数学＝${b}－${both}＝${b - both} 人。`);
    return fill(`一个班有 ${total} 人，其中参加语文小组的有 ${a} 人，参加数学小组的有 ${b} 人，每人至少参加一个小组。两个小组都参加的有多少人？`, String(both), `都参加的人数＝两部分人数之和－全班人数：${a}＋${b}－${total}＝${both} 人。`);
  });
};

export const reasoning: Gen = (rng, params, count) => {
  const names = ["小明", "小红", "小刚"];
  const items = ["苹果", "香蕉", "橘子"];
  return uniqueQuestions(rng, count, () => {
    const kind = rng.int(0, 2);
    const perm = rng.shuffle([0, 1, 2]);
    if (kind === 0) {
      const p1 = rng.int(0, 2);
      let p2 = rng.int(0, 2);
      if (p2 === p1) p2 = (p2 + 1) % 3;
      const p3 = 3 - p1 - p2;
      const item2 = items[perm[p2]];
      const item1 = items[perm[p1]];
      const item3 = items[perm[p3]];
      return fill(`${names[0]}、${names[1]}、${names[2]}分别拿着${items.join("、")}中的一个。已知${names[p2]}拿的是${item2}，${names[p1]}拿的不是${item1}，${names[p1]}拿的是什么？`, item3, `先确定${names[p2]}拿${item2}，剩下的${items.filter(x => x !== item2).join("、")}分给另外两人；${names[p1]}不拿${item1}，只能拿${item3}。请把答案填为水果名称。`, { inputMode: "text" });
    }
    if (kind === 1) {
      const order = rng.shuffle([1, 2, 3]);
      const a = rng.int(0, 2);
      let b = rng.int(0, 2);
      if (b === a) b = (b + 1) % 3;
      const c = 3 - a - b;
      if (order[a] < order[b]) {
        return fill(`${names[0]}、${names[1]}、${names[2]}三人跑 100 米，${names[a]}比${names[b]}快，${names[b]}比${names[c]}快。谁跑得最慢？`, names[c], `三个人比快慢：${names[a]}最快，${names[b]}其次，${names[c]}最慢。`, { inputMode: "text" });
      }
      return fill(`${names[0]}、${names[1]}、${names[2]}三人比身高，${names[a]}比${names[b]}高，${names[b]}比${names[c]}高。谁最矮？`, names[c], `${names[a]}最高，${names[b]}第二，${names[c]}最矮。`, { inputMode: "text" });
    }
    const a = rng.int(0, 2);
    let b = rng.int(0, 2);
    if (b === a) b = (b + 1) % 3;
    const c = 3 - a - b;
    const colors = ["红色", "黄色", "蓝色"];
    return choice(rng, `${names[0]}、${names[1]}、${names[2]}三人分别戴着红、黄、蓝三顶帽子。${names[a]}戴的不是红色，${names[b]}戴的是黄色。${names[a]}戴的是什么颜色的帽子？`, ["红色", "黄色", "蓝色"], "蓝色", `${names[b]}戴黄色，剩下红色和蓝色；${names[a]}不是红色，只能是蓝色。`);
  });
};
