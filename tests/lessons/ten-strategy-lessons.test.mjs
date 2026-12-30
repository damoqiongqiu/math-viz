import assert from "node:assert/strict";
import test from "node:test";
import {
  MAKE_TEN_QUIZ,
  createMakeTenView,
  makeTenNeed,
  moveMakeTenBead,
  normalizeMakeTen,
  randomMakeTenPair,
  returnMakeTenBead
} from "../../src/features/ten-strategy/make-ten-model.ts";
import {
  BREAK_TEN_QUIZ,
  createBreakTenView,
  normalizeBreakTen,
  randomBreakTenPair,
  restoreBreakTenBead,
  takeBreakTenBead
} from "../../src/features/ten-strategy/break-ten-model.ts";

test("凑十法：只保留进位题，圆片移满后自动进入得数", () => {
  assert.deepEqual(normalizeMakeTen(9, 5), { a: 9, b: 5 });
  assert.deepEqual(normalizeMakeTen(5, 2), { a: 5, b: 6 });
  assert.deepEqual(normalizeMakeTen(9, 2), { a: 9, b: 2 });
  assert.deepEqual(normalizeMakeTen(2, 20), { a: 5, b: 9 });
  assert.equal(makeTenNeed(9), 1);
  assert.equal(makeTenNeed(5), 5);

  const start = createMakeTenView(9, 5, 0, 0);
  assert.equal(start.need, 1);
  assert.equal(start.remain, 4);
  assert.equal(start.result, 14);
  assert.equal(start.phase, "moving");
  assert.equal(start.stageTask, "直接点右框橙色圆片，把它移进左框");
  assert.equal(start.stageLabel, "已移动 0 / 1");
  assert.equal(start.equationText, "9 还差 1 个圆片到 10。");
  assert.equal(start.message, "继续从右框点 1 枚橙色圆片移过去。");
  assert.deepEqual([start.needStat, start.remainStat, start.resultStat], [1, 5, "?"]);

  // 点右框一枚：刚好凑满十，自动跳到“得数”步。
  assert.deepEqual(moveMakeTenBead(start), { moved: 1, step: 2 });
  const done = createMakeTenView(9, 5, 2, 1);
  assert.equal(done.phase, "done");
  assert.equal(done.stageLabel, "10＋4＝14");
  assert.equal(done.equationText, "9＋5＝10＋4＝14");
  assert.equal(done.message, "亲手凑出一个完整的十，再加 4，得到 14。");
  assert.deepEqual([done.needStat, done.remainStat, done.resultStat], [0, 4, 14]);

  // 第 ② 步：显示“把小数分成几和几”。
  const madeTen = createMakeTenView(9, 5, 1, 1);
  assert.equal(madeTen.phase, "madeTen");
  assert.equal(madeTen.stageLabel, "9＋1＝10");
  assert.equal(madeTen.equationText, "把 5 分成 1 和 4，先凑成 10。");
  assert.equal(madeTen.message, "左框已经凑满 10，右框还剩 4。");
  assert.equal(madeTen.resultStat, "?");

  // 退回圆片：回到原题步。
  assert.deepEqual(returnMakeTenBead(done), { moved: 0, step: 0 });
  assert.deepEqual(returnMakeTenBead(createMakeTenView(9, 5, 0, 0)), { moved: 0, step: 0 });
  // 多移无效。
  assert.deepEqual(moveMakeTenBead(done), { moved: 1, step: 2 });

  // 差 2 到十：要移两次，第一次仍是“操作中”。
  const eight = createMakeTenView(8, 7, 0, 0);
  assert.equal(eight.need, 2);
  assert.equal(eight.remain, 5);
  assert.equal(eight.result, 15);
  assert.deepEqual(moveMakeTenBead(eight), { moved: 1, step: 0 });
  assert.deepEqual(moveMakeTenBead(createMakeTenView(8, 7, 0, 1)), { moved: 2, step: 2 });
});

test("凑十法：随机出题始终 a＋b≥11，三关顺序与答案不变", () => {
  for (let step = 0; step < 200; step += 1) {
    const rng = () => step / 200;
    const raw = randomMakeTenPair(rng);
    assert.ok(raw.a >= 5 && raw.a <= 9, `a=${raw.a}`);
    assert.ok(raw.b >= 2 && raw.b <= 9, `b=${raw.b}`);
    const pair = normalizeMakeTen(raw.a, raw.b);
    assert.ok(pair.a + pair.b >= 11 && pair.b <= 9, `${pair.a}+${pair.b}`);
    const view = createMakeTenView(pair.a, pair.b, 2, 10 - pair.a);
    assert.equal(view.phase, "done");
    assert.equal(view.result, pair.a + pair.b);
    assert.equal(view.resultStat, pair.a + pair.b);
  }
  assert.deepEqual(MAKE_TEN_QUIZ.map(question => question.answers), [["13"], ["15"], ["14"]]);
  assert.deepEqual(MAKE_TEN_QUIZ.map(question => question.question), ["9＋4＝？", "8＋7＝？", "6＋8＝？"]);
  assert.deepEqual(MAKE_TEN_QUIZ[0].visual, { kind: "strategy", blue: 9 });
  assert.match(MAKE_TEN_QUIZ[1].support ?? "", /把 7 分成 2 和 5/);
});

test("破十法：只保留退位题，从十里逐枚拿走再合回个位", () => {
  assert.deepEqual(normalizeBreakTen(13, 8), { a: 13, b: 8, ones: 3 });
  assert.deepEqual(normalizeBreakTen(13, 2), { a: 13, b: 4, ones: 3 });
  assert.deepEqual(normalizeBreakTen(18, 2), { a: 18, b: 9, ones: 8 });
  assert.deepEqual(normalizeBreakTen(11, 9), { a: 11, b: 9, ones: 1 });
  assert.deepEqual(normalizeBreakTen(5, 20), { a: 11, b: 9, ones: 1 });

  const start = createBreakTenView(13, 8, 0, 0);
  assert.equal(start.result, 5);
  assert.equal(start.phase, "taking");
  assert.equal(start.stageTask, "直接点左框圆片，逐个拿走；点灰圆片可放回");
  assert.equal(start.stageLabel, "还要拿走 8");
  assert.equal(start.equationText, "已经从 10 里拿走 0，还要拿走 8。");
  assert.equal(start.message, "直接点左框蓝色圆片，完成 10－8。");
  assert.equal(start.takeStat, "0 / 8");
  assert.equal(start.tenRemainStat, 10);
  assert.equal(start.resultStat, "?");

  const mid = createBreakTenView(13, 8, 0, 5);
  assert.equal(mid.stageLabel, "还要拿走 3");
  assert.equal(mid.equationText, "已经从 10 里拿走 5，还要拿走 3。");
  assert.equal(mid.takeStat, "5 / 8");
  assert.equal(mid.tenRemainStat, 5);

  const tenDone = createBreakTenView(13, 8, 1, 8);
  assert.equal(tenDone.phase, "tenDone");
  assert.equal(tenDone.stageLabel, "10－8＝2");
  assert.equal(tenDone.equationText, "从完整的 10 里拿走 8，还剩 2。");
  assert.equal(tenDone.message, "已经亲手算出 10－8＝2。");
  assert.equal(tenDone.resultStat, "?");

  const done = createBreakTenView(13, 8, 2, 8);
  assert.equal(done.phase, "done");
  assert.equal(done.stageLabel, "2＋3＝5");
  assert.equal(done.equationText, "13－8＝10－8＋3＝5");
  assert.equal(done.message, "十里剩 2，再加原来的 3，得到 5。");
  assert.equal(done.resultStat, 5);

  // 拿走最后一枚：自动进入“合起来”；放回一枚：回到原题步。
  assert.deepEqual(takeBreakTenBead(createBreakTenView(13, 8, 0, 7)), { removed: 8, step: 2 });
  assert.deepEqual(takeBreakTenBead(done), { removed: 8, step: 2 });
  assert.deepEqual(restoreBreakTenBead(done), { removed: 7, step: 0 });
  assert.deepEqual(restoreBreakTenBead(start), { removed: 0, step: 0 });
});

test("破十法：随机出题始终需要退位，三关顺序与答案不变", () => {
  for (let step = 0; step < 200; step += 1) {
    const rng = () => step / 200;
    const raw = randomBreakTenPair(rng);
    assert.ok(raw.a >= 11 && raw.a <= 18, `a=${raw.a}`);
    assert.ok(raw.b >= 2 && raw.b <= 9, `b=${raw.b}`);
    const pair = normalizeBreakTen(raw.a, raw.b);
    assert.ok(pair.b > pair.ones && pair.b <= 9, `${pair.a}-${pair.b} 个位 ${pair.ones}`);
    const view = createBreakTenView(pair.a, pair.b, 2, pair.b);
    assert.equal(view.phase, "done");
    assert.equal(view.result, pair.a - pair.b);
    assert.equal(view.resultStat, pair.a - pair.b);
    assert.equal(view.tenRemainStat, 10 - pair.b);
  }
  assert.deepEqual(BREAK_TEN_QUIZ.map(question => question.answers), [["5"], ["8"], ["3"]]);
  assert.deepEqual(BREAK_TEN_QUIZ.map(question => question.question), ["13－8＝？", "15－7＝？", "12－9＝？"]);
  assert.match(BREAK_TEN_QUIZ[0].support ?? "", /13 拆成 10 和 3/);
});
