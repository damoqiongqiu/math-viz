import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { PRACTICE_SPECS } from "../../src/data/practice/specs.ts";
import { getUnitPractice, listPracticeKeys } from "../../src/data/practice/index.ts";
import { practiceAnswerMatches, normalizePracticeText } from "../../src/data/practice/answer.ts";

const root = path.resolve(import.meta.dirname, "..", "..");
const catalogs = [
  ["renjiao", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog.json"), "utf8"))],
  ["sujiao", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-sujiao.json"), "utf8"))],
  ["beijing", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-beijing.json"), "utf8"))],
  ["shanghai", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-shanghai.json"), "utf8"))],
  ["beishida", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-beishida.json"), "utf8"))],
  ["qingdao", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-qingdao.json"), "utf8"))],
  ["qingdao54", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-qingdao54.json"), "utf8"))],
  ["xinan", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-xinan.json"), "utf8"))],
  ["jijiao", JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-jijiao.json"), "utf8"))]
];
const expectedKeys = catalogs.flatMap(([edition, list]) => list.map(item => `${edition}/${item.id}`));

function questionText(question) {
  return [
    question.prompt,
    question.visual ?? "",
    ...(question.choices ?? []),
    ...(question.answers ?? []),
    question.answer ?? "",
    question.explain,
    question.hint ?? ""
  ].join(" ");
}

test("891 个课程详情页全部有综合练习：6 屏 × 6 题（基础 3 屏 / 变式 2 屏 / 综合 1 屏）、题干不重复、答案与解析齐全", () => {
  const keys = listPracticeKeys();
  assert.equal(expectedKeys.length, 891);
  assert.deepEqual([...keys].sort(), [...expectedKeys].sort(), "练习配方必须恰好覆盖人教 94 + 苏教 128 + 北京版 110 + 沪教版 72 + 北师大版 110 + 青岛版 111 + 青岛版五四制 94 + 西南大学版 90 + 冀教版 82 全部单元");
  let totalQuestions = 0;
  for (const key of expectedKeys) {
    assert.ok(PRACTICE_SPECS[key]?.length > 0, `${key} 缺少练习配方`);
    const practice = getUnitPractice(key);
    assert.ok(practice, `${key} 生成综合练习失败`);
    assert.equal(practice.screens.length, 6, `${key} 应有 6 屏`);
    assert.deepEqual(practice.screens.map(screen => screen.title.replace(/（[一二三四五六七八九十]+）$/, "")), ["综合练习 · 基础巩固", "综合练习 · 基础巩固", "综合练习 · 基础巩固", "综合练习 · 变式提升", "综合练习 · 变式提升", "综合练习 · 综合应用"], `${key} 屏次结构应为 基础×3 / 变式×2 / 综合×1`);
    const prompts = new Set();
    let count = 0;
    practice.screens.forEach((screen, index) => {
      assert.ok(screen.title.trim().length > 0, `${key} 第 ${index + 1} 屏缺标题`);
      assert.ok(screen.intro.trim().length > 0, `${key} 第 ${index + 1} 屏缺导语`);
      assert.equal(screen.questions.length, 6, `${key} 第 ${index + 1} 屏应为 6 题`);
      for (const question of screen.questions) {
        count += 1;
        const text = questionText(question);
        assert.ok(question.prompt.trim().length > 0, `${key} 存在空题干`);
        assert.ok(question.explain.trim().length > 0, `${key} 存在空解析：${question.prompt}`);
        assert.ok(!/undefined|NaN|\[object|"略"/.test(text), `${key} 题目含占位/异常文本：${question.prompt}`);
        if (question.kind === "choice") {
          assert.ok(Array.isArray(question.choices) && question.choices.length >= 2, `${key} 选择题选项不足：${question.prompt}`);
          assert.equal(new Set(question.choices).size, question.choices.length, `${key} 选项重复：${question.prompt}`);
          assert.ok(question.choices.includes(question.answer), `${key} 正确选项不在选项中：${question.prompt}`);
        } else {
          assert.ok(Array.isArray(question.answers) && question.answers.length > 0, `${key} 填空题缺答案：${question.prompt}`);
          assert.ok(question.answers.every(answer => String(answer).trim().length > 0), `${key} 填空题答案为空：${question.prompt}`);
        }
        const promptKey = `${question.prompt}|${question.visual ?? ""}`;
        assert.ok(!prompts.has(promptKey), `${key} 全页题干重复：${question.prompt}`);
        prompts.add(promptKey);
      }
    });
    assert.equal(count, 36, `${key} 应共 36 题`);
    totalQuestions += count;
  }
  assert.equal(totalQuestions, 891 * 36);
});

test("综合练习答案判定：数值、分数、小数、负数与选择题", () => {
  const fill = answers => ({ kind: "fill", prompt: "", answers, explain: "" });
  const choice = answer => ({ kind: "choice", prompt: "", choices: [answer, "其他"], answer, explain: "" });
  assert.equal(normalizePracticeText(" １／２ "), "1/2");
  assert.ok(practiceAnswerMatches(fill(["0.5"]), "0.50"));
  assert.ok(practiceAnswerMatches(fill(["5"]), " ５ "));
  assert.ok(practiceAnswerMatches(fill(["1/2"]), "2/4"), "等价分数应判对");
  assert.ok(practiceAnswerMatches(fill(["3/4"]), "3／4"), "全角斜杠应判对");
  assert.ok(practiceAnswerMatches(fill(["5/4"]), "1.25"), "分数与等价小数应判对");
  assert.ok(practiceAnswerMatches(fill(["2"]), "4/2"), "整数与等价分数应判对");
  assert.ok(practiceAnswerMatches(fill(["-8"]), "-8"), "负数应判对");
  assert.ok(practiceAnswerMatches(fill(["3:4"]), "3：4"), "比号全角应判对");
  assert.ok(practiceAnswerMatches(choice("正比例"), "正比例"));
  assert.equal(practiceAnswerMatches(fill(["1/2"]), "2/3"), false);
  assert.equal(practiceAnswerMatches(fill(["42"]), ""), false);
  assert.equal(practiceAnswerMatches(choice("西"), "东"), false);
});

test("练习内容与单元主题对齐（抽样检查关键词与数量结构）", () => {
  const checks = [
    ["renjiao/carry-add", text => /[＋+加]/.test(text)],
    ["renjiao/mult-1", text => /[×乘口诀每盒每盘每组倍]/.test(text)],
    ["renjiao/frac-addsub", text => text.includes("/") && /[＋－加減减约分基本性质通分]/.test(text)],
    ["renjiao/circle", text => /[圆半径直径周长面积π]/.test(text)],
    ["sujiao/sj-gram-kg", text => /[克千克]/.test(text)],
    ["renjiao/date-calendar", text => /[年月日时分天星期季度]/.test(text)],
    ["sujiao/sj-optimize", text => /[租车旅游门票折分钟烙饼沏茶]/.test(text)],
    ["sujiao/sj-big-number-3", text => /[二进制]/.test(text)],
    ["renjiao/negative", text => /[负数相反数绝对值零下温度]/.test(text)],
    ["beijing/bj-carry-add", text => /[＋+加凑十进位]/.test(text)],
    ["shanghai/sh-time", text => /[时分钟面时针分针]/.test(text)],
    ["shanghai/sh-measure", text => /[厘米米长度测量单位]/.test(text)],
    ["shanghai/sh2-mult-basic", text => /[×倍口诀]/.test(text)],
    ["shanghai/sh2-div-remainder", text => /[×÷余]/.test(text)],
    ["shanghai/sh3-frac", text => text.includes("/") && /(平均分成|分子|分母|里面有|比较大小)/.test(text)],
    ["shanghai/sh4-dec", text => /\d\.\d/.test(text)],
    ["shanghai/sh4-line-chart", text => /[趋势营业额平均气温统计图直条]/.test(text)],
    ["shanghai/sh5-area", text => /[面积周长]/.test(text)],
    ["shanghai/sh5-factor", text => /[因数倍数质数合数]/.test(text)],
    ["shanghai/sh5-cuboid-volume", text => /[体积表面积包装纸]/.test(text)],
    ["beijing/bj2-mult-1", text => /[×倍口诀]/.test(text)],
    ["beijing/bj2-remainder", text => /[×÷余]/.test(text)],
    ["beijing/bj3-frac", text => text.includes("/") && /(平均分成|分子|分母|里面有|比较大小)/.test(text)],
    ["beijing/bj4-dec-addsub", text => /\d\.\d/.test(text)],
    ["beijing/bj5-area", text => /[面积周长]/.test(text)],
    ["beijing/bj6-circle", text => /[圆周长面积半径直径]/.test(text)],
    ["beishida/bsd2-mult-intro", text => /[×乘几个几倍]/.test(text)],
    ["beishida/bsd3x-perimeter", text => /[周长面积边长]/.test(text)],
    ["beishida/bsd4x-fraction-intro", text => text.includes("/")],
    ["beishida/bsd5x-fraction-mul", text => text.includes("/")],
    ["beishida/bsd6-circle", text => /[圆周长面积半径直径π]/.test(text)],
    ["qingdao/qd2-mult-intro", text => /[×乘几个几倍]/.test(text)],
    ["qingdao/qd3x-perimeter", text => /[周长面积边长]/.test(text)],
    ["qingdao/qd6-circle", text => /[圆周长面积半径直径π]/.test(text)]
  ];
  for (const [key, predicate] of checks) {
    const practice = getUnitPractice(key);
    assert.ok(practice, `${key} 应生成练习`);
    for (const screen of practice.screens) {
      for (const question of screen.questions) {
        const text = questionText(question);
        assert.ok(predicate(text), `${key} 出现与本单元无关的题目：${question.prompt}`);
      }
    }
  }
});
