import assert from "node:assert/strict";
import test from "node:test";
import {
  PLACE_VALUE_BLOCKS_QUIZ,
  PLACE_VALUE_BLOCKS_SAMPLES,
  advancePlaceValueWork,
  createPlaceValueBlocksView,
  findSampleIndex,
  randomPlaceValuePair,
  samplePair
} from "../../src/features/place-value/place-value-blocks-model.ts";
import {
  VERTICAL_COLUMNS_QUIZ,
  VERTICAL_COLUMNS_SAMPLES,
  advanceVerticalStep,
  createVerticalColumnsView,
  randomVerticalPair
} from "../../src/features/place-value/vertical-columns-model.ts";
import {
  HUNDRED_LAB_QUIZ,
  createHundredLabView,
  hundredCellClassName,
  hundredPosition,
  randomHundredNumber,
  stepHundredNumber
} from "../../src/features/place-value/number-to-100-model.ts";
import {
  LOOSE_STICKS_QUIZ,
  addLooseStick,
  clampSticks,
  createLooseSticksView,
  randomSticks,
  readTeenNumber,
  removeLooseStick
} from "../../src/features/place-value/loose-sticks-model.ts";
import {
  FIVE_FRAME_QUIZ,
  applyFiveFramePointer,
  createFiveFrameView,
  normalizeOperands,
  randomFrameNumber,
  randomFrameOperands
} from "../../src/features/counting/five-frame-model.ts";
import {
  TEN_FRAME_QUIZ,
  clampTenNumber,
  createTenFrameView,
  nextTenFrameCount,
  randomTenNumber
} from "../../src/features/counting/ten-frame-model.ts";

const QUIZZES = [
  ["100以内加减法（一）", PLACE_VALUE_BLOCKS_QUIZ],
  ["100以内加减法（二）", VERTICAL_COLUMNS_QUIZ],
  ["100以内数的认识", HUNDRED_LAB_QUIZ],
  ["11～20各数的认识", LOOSE_STICKS_QUIZ],
  ["1～5的认识和加减法", FIVE_FRAME_QUIZ],
  ["6～10的认识和加减法", TEN_FRAME_QUIZ]
];

test("六页三关：题量与顺序固定为 LEVEL 1 → 2 → 3，答案与解释齐全", () => {
  for (const [name, quiz] of QUIZZES) {
    assert.equal(quiz.length, 3, `${name} 必须保留三关`);
    quiz.forEach((question, index) => {
      assert.ok(question.id.length > 0, `${name} 第 ${index + 1} 关缺 id`);
      assert.ok(question.tag.startsWith(`LEVEL ${index + 1}`), `${name} 第 ${index + 1} 关顺序错位：${question.tag}`);
      assert.ok(question.answers.length > 0, `${name} 第 ${index + 1} 关缺答案`);
      assert.ok(question.placeholder.length > 0, `${name} 第 ${index + 1} 关缺占位符`);
      assert.ok(question.hint.length > 0, `${name} 第 ${index + 1} 关缺提示`);
      assert.ok(question.explanation.length > 0, `${name} 第 ${index + 1} 关缺解释`);
    });
    assert.equal(new Set(quiz.map(question => question.id)).size, 3, `${name} 题目 id 不能重复`);
  }
});

test("100以内加减法（一）：数位积木按十位、个位分别合入与拿走", () => {
  assert.deepEqual(PLACE_VALUE_BLOCKS_SAMPLES.add[0], [35, 20]);
  assert.deepEqual(PLACE_VALUE_BLOCKS_SAMPLES.sub[0], [68, 24]);

  let view = createPlaceValueBlocksView("add", [35, 20], 0, 0);
  assert.equal(view.result, 55);
  assert.deepEqual([view.at, view.ao, view.bt, view.bo, view.rt, view.ro], [3, 5, 2, 0, 5, 5]);
  assert.equal(view.done, false);
  assert.equal(view.stageLabel, "35＋20 · 操作中");
  assert.equal(view.stageTask, "点第二行积木，把它们逐个合到结果行");
  assert.equal(view.message, "十位还要操作 2 块，个位还要操作 0 个。");

  // 先点两次十位，再做一次个位：总数已齐，标记完成。
  view = createPlaceValueBlocksView("add", [35, 20], 1, 0);
  assert.equal(view.tensEquation, "十位已处理 1 / 2");
  let worked = advancePlaceValueWork(view, "tens");
  assert.deepEqual(worked, { workedTens: 2, workedOnes: 0 });
  assert.equal(createPlaceValueBlocksView("add", [35, 20], 2, 0).done, true);
  assert.equal(createPlaceValueBlocksView("add", [35, 20], 2, 0).stageLabel, "35＋20＝55");
  assert.equal(createPlaceValueBlocksView("add", [35, 20], 2, 0).tensEquation, "3个十＋2个十＝5个十");
  assert.equal(createPlaceValueBlocksView("add", [35, 20], 2, 0).message, "十位算 3＋2，个位算 5＋0，得到 55。");
  // 多点的次数不会越界。
  assert.deepEqual(advancePlaceValueWork(createPlaceValueBlocksView("add", [35, 20], 2, 0), "tens"), {
    workedTens: 2,
    workedOnes: 0
  });
  worked = advancePlaceValueWork(createPlaceValueBlocksView("add", [23, 46], 0, 0), "ones");
  assert.deepEqual(worked, { workedTens: 0, workedOnes: 1 });

  view = createPlaceValueBlocksView("sub", [68, 24], 2, 4);
  assert.equal(view.result, 44);
  assert.equal(view.done, true);
  assert.equal(view.stageTask, "点结果行积木，按第二行数量逐个拿走");
  assert.equal(view.message, "十位算 6－2，个位算 8－4，得到 44。");

  view = createPlaceValueBlocksView("sub", [68, 24], 1, 0);
  assert.equal(view.stageLabel, "68－24 · 操作中");
  assert.equal(view.tensEquation, "十位已处理 1 / 2");
  assert.equal(view.onesEquation, "个位已处理 0 / 4");
  assert.equal(view.message, "十位还要操作 1 块，个位还要操作 4 个。");
  assert.equal(findSampleIndex("add", [35, 20]), 0);
  assert.equal(findSampleIndex("sub", [49, 6]), 2);
  assert.equal(findSampleIndex("sub", [35, 20]), -1);
  assert.deepEqual(samplePair("add", 99), [35, 20]);
});

test("100以内加减法（一）：随机题一定不进位、不退位", () => {
  for (let step = 0; step < 500; step += 1) {
    const rng = () => (step + 0.5) / 500;
    const [a, b] = randomPlaceValuePair("add", rng);
    assert.ok(a + b > 0 && b > 0, `add ${a}+${b}`);
    assert.ok((a % 10) + (b % 10) < 10, `add ${a}+${b} 个位进位`);
    assert.ok(Math.floor(a / 10) + Math.floor(b / 10) < 10, `add ${a}+${b} 十位进位`);
    const [c, d] = randomPlaceValuePair("sub", rng);
    assert.ok(c >= d, `sub ${c}-${d}`);
    assert.ok(c % 10 >= d % 10, `sub ${c}-${d} 个位退位`);
    assert.ok(Math.floor(c / 10) >= Math.floor(d / 10), `sub ${c}-${d} 十位退位`);
  }
  for (let value = 0; value < 100; value += 0.5) {
    for (const mode of ["add", "sub"]) {
      const [a, b] = randomPlaceValuePair(mode, () => value / 100);
      assert.ok(a >= 0 && a < 100 && b >= 0 && b < 100, `${mode} 出界 ${a},${b}`);
      if (mode === "sub") assert.ok(a >= b, `sub ${a}-${b}`);
    }
  }
});

test("100以内加减法（二）：竖式三步推进与进位、退位说明", () => {
  const add0 = createVerticalColumnsView("add", [38, 25], 0);
  assert.equal(add0.stageLabel, "38＋25");
  assert.equal(add0.statOne, "8＋5");
  assert.equal(add0.statTwo, "?");
  assert.equal(add0.resultStat, "?");
  assert.equal(add0.regroupNote, "先把个位和个位、十位和十位对齐。");
  assert.equal(add0.message, "38 和 25 已按数位对齐，请直接点个位列。");
  assert.equal(add0.success, false);
  assert.equal(advanceVerticalStep(0, "tens"), 0);
  assert.equal(advanceVerticalStep(0, "ones"), 1);
  assert.equal(advanceVerticalStep(1, "ones"), 1);
  assert.equal(advanceVerticalStep(1, "tens"), 2);
  assert.equal(advanceVerticalStep(2, "tens"), 2);

  const add1 = createVerticalColumnsView("add", [38, 25], 1);
  assert.equal(add1.statTwoLabel, "进位");
  assert.equal(add1.statTwo, "进1");
  assert.equal(add1.regroupNote, "个位 8＋5＝13，个位写 3，向十位进 1。");
  assert.equal(add1.message, "个位满十换成一个十，接着直接点十位列。");
  const add2 = createVerticalColumnsView("add", [38, 25], 2);
  assert.equal(add2.stageLabel, "38＋25＝63");
  assert.equal(add2.resultStat, "63");
  assert.equal(add2.regroupNote, "十位再算 3＋2＋1＝6，得 63。");
  assert.equal(add2.message, "竖式完成，得数是 63。");
  assert.equal(add2.success, true);

  const sub0 = createVerticalColumnsView("sub", [52, 27], 0);
  assert.equal(sub0.statOne, "2＜7");
  assert.equal(sub0.statTwoLabel, "退位");
  const sub1 = createVerticalColumnsView("sub", [52, 27], 1);
  assert.equal(sub1.statTwo, "退1");
  assert.equal(sub1.regroupNote, "个位 2 不够减 7，从十位退 1，变成 12－7＝5。");
  assert.equal(sub1.message, "退下来的一个十换成 10 个一，接着点十位列。");
  const sub2 = createVerticalColumnsView("sub", [52, 27], 2);
  assert.equal(sub2.resultStat, "25");
  assert.equal(sub2.regroupNote, "十位少了 1，再算 4－2＝2，得 25。");
  assert.equal(sub2.success, true);
  assert.deepEqual(VERTICAL_COLUMNS_SAMPLES.sub[0], [52, 27]);
});

test("100以内加减法（二）：随机题一定发生进位或退位", () => {
  for (let step = 0; step < 500; step += 1) {
    const rng = () => (step + 0.5) / 500;
    const [a, b] = randomVerticalPair("add", rng);
    assert.ok(a + b < 100, `add ${a}+${b}`);
    assert.ok((a % 10) + (b % 10) >= 10, `add ${a}+${b} 个位没有进位`);
    const [c, d] = randomVerticalPair("sub", rng);
    assert.ok(c >= d && c - d > 0, `sub ${c}-${d}`);
    assert.ok(c % 10 < d % 10, `sub ${c}-${d} 个位没有退位`);
    assert.ok(Math.floor(c / 10) - 1 >= Math.floor(d / 10), `sub ${c}-${d} 十位不够退`);
  }
});

test("100以内数的认识：小棒组成与百数表位置一致", () => {
  const sticks = createHundredLabView("sticks", 46);
  assert.equal(sticks.tens, 4);
  assert.equal(sticks.ones, 6);
  assert.equal(sticks.stageLabel, "46＝4个十＋6个一");
  assert.equal(sticks.decomposeText, "4 个十 ＋ 6 个一");
  assert.equal(sticks.message, "46 由 4 个十和 6 个一组成。");
  assert.equal(sticks.canRemoveBundle, true);
  assert.equal(sticks.canAddBundle, true);
  assert.equal(sticks.canRemoveOne, true);
  assert.equal(sticks.canAddOne, true);

  const hundred = createHundredLabView("sticks", 100);
  assert.equal(hundred.tens, 10);
  assert.equal(hundred.message, "100 由 10 个十组成，也可以说是 1 个百。");
  assert.equal(hundred.canAddBundle, false);
  assert.equal(hundred.canAddOne, false);
  assert.equal(hundred.canRemoveBundle, true);

  const one = createHundredLabView("sticks", 1);
  assert.equal(one.canRemoveBundle, false);
  assert.equal(one.canRemoveOne, false);

  assert.deepEqual(hundredPosition(36), { row: 4, col: 6 });
  assert.deepEqual(hundredPosition(100), { row: 10, col: 10 });
  const table = createHundredLabView("table", 36);
  assert.equal(table.stageLabel, "选中 36：第4行第6列");
  assert.equal(table.stageTask, "直接点百数表中的数，看同排同列");
  assert.equal(table.left, 35);
  assert.equal(table.right, 37);
  assert.equal(table.up, 26);
  assert.equal(table.down, 46);
  assert.equal(table.message, "从 36 左右走一格相差 1，上下走一格相差 10。");
  assert.deepEqual(table.stats.map(stat => stat.label), ["左 / 右", "上 / 下", "当前数"]);
  assert.deepEqual(table.stats.map(stat => stat.value), ["35 / 37", "26 / 46", 36]);

  const edges = createHundredLabView("table", 1);
  assert.equal(edges.left, "—");
  assert.equal(edges.up, "—");
  assert.equal(edges.right, 2);
  assert.equal(edges.down, 11);
  const ten = createHundredLabView("table", 10);
  assert.equal(ten.left, 9);
  assert.equal(ten.right, "—");
  assert.equal(ten.up, "—");
  assert.equal(ten.down, 20);
  const top = createHundredLabView("table", 100);
  assert.equal(top.right, "—");
  assert.equal(top.up, 90);
  assert.equal(top.down, "—");
  assert.equal(top.left, 99);

  assert.match(hundredCellClassName(46, 46), /active/);
  assert.match(hundredCellClassName(47, 46), /same-row/);
  assert.match(hundredCellClassName(56, 46), /same-col/);
  assert.match(hundredCellClassName(36, 46), /same-col/);
  assert.doesNotMatch(hundredCellClassName(57, 46), /same-row|same-col|active/);

  assert.equal(stepHundredNumber(1, -10), 1);
  assert.equal(stepHundredNumber(100, 10), 100);
  assert.equal(stepHundredNumber(46, 10), 56);
  assert.equal(stepHundredNumber(46, -1), 45);
  for (let step = 0; step < 200; step += 1) {
    const value = randomHundredNumber(() => step / 200);
    assert.ok(value >= 1 && value <= 100 && Number.isInteger(value));
  }
});

test("11～20各数的认识：满十成捆，20 显示为 2 个十", () => {
  const view = createLooseSticksView(14);
  assert.equal(view.tens, 1);
  assert.equal(view.ones, 4);
  assert.equal(view.bundleText, "1 捆");
  assert.equal(view.looseText, "4 根");
  assert.equal(view.stageLabel, "14＝1个十＋4个一");
  assert.equal(view.message, "14 由 1 个十和 4 个一组成，读作十四。");
  assert.equal(view.canRemoveStick, true);

  const eleven = createLooseSticksView(11);
  assert.equal(eleven.canRemoveStick, false);
  assert.equal(eleven.message, "11 由 1 个十和 1 个一组成，读作十一。");

  const twenty = createLooseSticksView(20);
  assert.equal(twenty.tens, 2);
  assert.equal(twenty.ones, 0);
  assert.equal(twenty.message, "20 由 2 个十和 0 个一组成，读作二十。");

  assert.equal(readTeenNumber(11), "十一");
  assert.equal(readTeenNumber(15), "十五");
  assert.equal(readTeenNumber(19), "十九");
  assert.equal(readTeenNumber(20), "二十");

  assert.equal(clampSticks(5), 11);
  assert.equal(clampSticks(25), 20);
  assert.equal(clampSticks(Number.NaN), 11);
  assert.equal(addLooseStick(14), 15);
  assert.equal(addLooseStick(20), 19);
  assert.equal(removeLooseStick(15), 14);
  assert.equal(removeLooseStick(11), 11);
  for (let step = 0; step < 200; step += 1) {
    const value = randomSticks(() => step / 200);
    assert.ok(value >= 11 && value <= 20 && Number.isInteger(value));
  }
});

test("1～5的认识和加减法：五格阵摆数、合起与拿走都不超过 5", () => {
  const numberView = createFiveFrameView("number", 3, 2, 2);
  assert.equal(numberView.stageLabel, "3 表示 3 个");
  assert.equal(numberView.stageTask, "直接点格子摆出数量");
  assert.deepEqual(numberView.stats.map(stat => stat.label), ["当前数字", "已经放入", "空格"]);
  assert.deepEqual(numberView.stats.map(stat => stat.value), [3, 3, 2]);
  assert.equal(numberView.message, "直接点任意格，把数量摆成 1 到 5；现在 3 个圆点对应数字 3。");

  assert.deepEqual(normalizeOperands("add", 4, 3), { a: 4, b: 1 });
  assert.deepEqual(normalizeOperands("add", 5, 5), { a: 5, b: 0 });
  assert.deepEqual(normalizeOperands("sub", 2, 4), { a: 2, b: 2 });
  assert.deepEqual(normalizeOperands("sub", 9, -3), { a: 5, b: 0 });

  // 加法：点空白加，点圆点减，两边合计封顶 5。
  let operands = normalizeOperands("add", 2, 2);
  operands = applyFiveFramePointer("add", operands, { kind: "blank", group: "a" });
  assert.deepEqual(operands, { a: 3, b: 2 });
  operands = applyFiveFramePointer("add", operands, { kind: "blank", group: "b" });
  assert.deepEqual(operands, { a: 3, b: 2 });
  operands = applyFiveFramePointer("add", operands, { kind: "dot", group: "b" });
  assert.deepEqual(operands, { a: 3, b: 1 });
  operands = applyFiveFramePointer("add", operands, { kind: "dot", group: "a" });
  assert.deepEqual(operands, { a: 2, b: 1 });

  const addView = createFiveFrameView("add", 3, 3, 2);
  assert.equal(addView.result, 5);
  assert.equal(addView.stageLabel, "3＋2＝5");
  assert.equal(addView.operator, "＋");
  assert.deepEqual(addView.stats.map(stat => stat.label), ["第一部分", "第二部分", "合起来"]);
  assert.equal(addView.message, "点空白增加圆点，点圆点拿回；现在 3 个和 2 个合起来是 5 个。");

  // 减法：右框蓝点拿走、橙点放回；左框空白可以增加总数。
  let sub = normalizeOperands("sub", 4, 1);
  sub = applyFiveFramePointer("sub", sub, { kind: "dot", group: "remain" });
  assert.deepEqual(sub, { a: 4, b: 2 });
  sub = applyFiveFramePointer("sub", sub, { kind: "dot", group: "taken" });
  assert.deepEqual(sub, { a: 4, b: 1 });
  sub = applyFiveFramePointer("sub", sub, { kind: "dot", group: "a" });
  assert.deepEqual(sub, { a: 4, b: 1 });
  sub = applyFiveFramePointer("sub", sub, { kind: "blank", group: "b" });
  assert.deepEqual(sub, { a: 4, b: 1 });
  sub = applyFiveFramePointer("sub", sub, { kind: "blank", group: "a" });
  assert.deepEqual(sub, { a: 5, b: 1 });
  while (sub.b < sub.a) sub = applyFiveFramePointer("sub", sub, { kind: "dot", group: "remain" });
  assert.deepEqual(sub, { a: 5, b: 5 });
  sub = applyFiveFramePointer("sub", sub, { kind: "dot", group: "remain" });
  assert.deepEqual(sub, { a: 5, b: 5 });

  const subView = createFiveFrameView("sub", 3, 5, 2);
  assert.equal(subView.result, 3);
  assert.equal(subView.stageLabel, "5－2＝3");
  assert.equal(subView.operator, "－");
  assert.deepEqual(subView.stats.map(stat => stat.label), ["原来有", "拿走", "还剩"]);
  assert.equal(subView.message, "直接点右框蓝点把它拿走，点淡橙点可以放回；现在还剩 3 个。");

  for (let step = 0; step < 200; step += 1) {
    const rng = () => step / 200;
    const value = randomFrameNumber(rng);
    assert.ok(value >= 1 && value <= 5 && Number.isInteger(value));
    const pair = randomFrameOperands(rng);
    assert.ok(pair.a >= 1 && pair.a <= 5 && pair.b >= 0 && pair.b <= 5);
  }
});

test("6～10的认识和加减法：十格阵点格规则与 5 和几、还差几到 10", () => {
  const view = createTenFrameView(8);
  assert.equal(view.total, 8);
  assert.equal(view.extra, 3);
  assert.equal(view.missing, 2);
  assert.equal(view.stageLabel, "8＝5＋3");
  assert.equal(view.message, "直接点格子摆数量：8 可以分成 5 和 3，还差 2 就是 10。");
  assert.equal(createTenFrameView(6).missing, 4);
  assert.equal(createTenFrameView(10).extra, 5);
  assert.equal(createTenFrameView(10).missing, 0);
  assert.equal(clampTenNumber(2), 6);
  assert.equal(clampTenNumber(99), 10);

  // 与旧版点格公式逐格对照：index>=n ? index+1 : max(6, index===n-1 ? n-1 : index+1)。
  for (let current = 6; current <= 10; current += 1) {
    for (let index = 0; index < 10; index += 1) {
      const expected =
        index >= current ? index + 1 : Math.max(6, index === current - 1 ? current - 1 : index + 1);
      assert.equal(nextTenFrameCount(current, index), expected, `n=${current}, index=${index}`);
    }
  }
  assert.equal(nextTenFrameCount(8, 8), 9);
  assert.equal(nextTenFrameCount(8, 9), 10);
  assert.equal(nextTenFrameCount(8, 7), 7);
  assert.equal(nextTenFrameCount(8, 5), 6);
  assert.equal(nextTenFrameCount(6, 5), 6);
  assert.equal(nextTenFrameCount(10, 9), 9);

  for (let step = 0; step < 200; step += 1) {
    const value = randomTenNumber(() => step / 200);
    assert.ok(value >= 6 && value <= 10 && Number.isInteger(value));
  }
});
