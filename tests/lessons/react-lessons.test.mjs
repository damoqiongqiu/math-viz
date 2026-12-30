import assert from "node:assert/strict";
import test from "node:test";
import {
  FRACTION_QUIZ,
  MAX_DENOMINATOR,
  MIN_DENOMINATOR,
  answersFractionQuestion,
  clampDenominator,
  contiguousSelection,
  createFractionSnapshot,
  randomFraction,
  toggleFractionCell
} from "../../src/features/fractions/fraction-strip-model.ts";
import {
  SUM_DIFFERENCE_QUIZ,
  answersSumDifferenceQuestion,
  createSumDifferenceView,
  normalizeSumDifference,
  randomSumDifference,
  solveSumDifference
} from "../../src/features/algebra/sum-difference-model.ts";

test("分数条：分母范围、直接涂色与约简显示保持同一份数据", () => {
  assert.equal(clampDenominator(1), MIN_DENOMINATOR);
  assert.equal(clampDenominator(99), MAX_DENOMINATOR);
  assert.equal(clampDenominator(Number.NaN), MIN_DENOMINATOR);

  let selected = contiguousSelection(2, 4);
  assert.deepEqual([...selected], [0, 1]);
  selected = toggleFractionCell(selected, 2, 4);
  let snapshot = createFractionSnapshot(selected, 4);
  assert.equal(snapshot.numerator, 3);
  assert.equal(snapshot.denominator, 4);
  assert.equal(snapshot.reading, "3/4");
  assert.equal(snapshot.unitFraction, "1/4");
  assert.equal(snapshot.decimal, 0.75);

  selected = toggleFractionCell(selected, 0, 4);
  snapshot = createFractionSnapshot(selected, 4);
  assert.equal(snapshot.reading, "2/4");
  assert.equal(snapshot.numerator, 2);

  // 重新切分后，旧下标即使残留也不能产生越界分子。
  snapshot = createFractionSnapshot(new Set([0, 1, 2, 3]), 3);
  assert.deepEqual([...snapshot.selectedCells], [0, 1, 2]);
  assert.equal(snapshot.reading, "3/3");
});

test("分数条：随机值和空涂色文案稳定", () => {
  assert.deepEqual(randomFraction(() => 0), { numerator: 1, denominator: 2 });
  assert.deepEqual(randomFraction(() => 0.999999), { numerator: 10, denominator: 10 });
  assert.match(createFractionSnapshot(new Set(), 4).summary, /亲手决定/);
  assert.equal(createFractionSnapshot(new Set([1, 2]), 4).summary, "把整体平均分成4份，每份是1/4，取2份就是2/4。");
});

test("分数三关：题目顺序、答案和可接受写法未改变", () => {
  assert.deepEqual(
    FRACTION_QUIZ.map(question => question.answers),
    [["3/4", "四分之三"], ["5"], ["4"]]
  );
  assert.equal(answersFractionQuestion(FRACTION_QUIZ[0], " 3 / 4 "), true);
  assert.equal(answersFractionQuestion(FRACTION_QUIZ[0], "四分之三"), true);
  assert.equal(answersFractionQuestion(FRACTION_QUIZ[0], "3/5"), false);
  assert.equal(answersFractionQuestion(FRACTION_QUIZ[1], "5"), true);
  assert.equal(answersFractionQuestion(FRACTION_QUIZ[2], "4"), true);
});

test("和差问题：补差、去差与最终两条都等于大数或小数", () => {
  assert.deepEqual(solveSumDifference({ sum: 20, difference: 4 }), {
    sum: 20,
    difference: 4,
    larger: 12,
    smaller: 8
  });

  const big = createSumDifferenceView({ sum: 20, difference: 4 }, "big");
  assert.equal(big.expression, "(和＋差)÷2");
  assert.equal(big.targetExpression, "(20＋4)÷2");
  assert.deepEqual(
    big.largerSegments.map(segment => segment.widthPercent),
    [60]
  );
  assert.deepEqual(
    big.smallerSegments.map(segment => segment.widthPercent),
    [40, 20]
  );
  assert.equal(
    big.largerSegments.reduce((total, segment) => total + segment.widthPercent, 0),
    big.smallerSegments.reduce((total, segment) => total + segment.widthPercent, 0)
  );

  const small = createSumDifferenceView({ sum: 30, difference: 6 }, "small");
  assert.equal(small.larger, 18);
  assert.equal(small.smaller, 12);
  assert.equal(small.expression, "(和−差)÷2");
  // 去差模式下，把大数的「差」这一段拿走，剩下的基础段与小数条等长。
  assert.equal(small.largerSegments[0].widthPercent, small.smallerSegments[0].widthPercent);
  assert.equal(small.largerSegments[1].tone, "difference");
  assert.equal(small.largerSegments[1].widthPercent, 20);

  const story = createSumDifferenceView({ sum: 100, difference: 6 }, "story");
  assert.equal(story.larger, 53);
  assert.equal(story.smaller, 47);
  assert.equal(story.largerSegments[0].label, "甲 53");
  assert.equal(story.smallerSegments[0].label, "乙 47");
});

test("和差问题：整数约束在滑杆范围内始终成立", () => {
  for (let sum = 6; sum <= 100; sum += 2) {
    for (let difference = 0; difference <= Math.min(40, sum); difference += 2) {
      const solution = solveSumDifference({ sum, difference });
      assert.equal(Number.isInteger(solution.larger), true);
      assert.equal(Number.isInteger(solution.smaller), true);
      assert.equal(solution.larger + solution.smaller, sum);
      assert.equal(solution.larger - solution.smaller, difference);
    }
  }
  assert.deepEqual(normalizeSumDifference({ sum: 20, difference: 3 }), {
    sum: 20,
    difference: 2
  });
  for (let index = 0; index < 200; index += 1) {
    const random = randomSumDifference(() => index / 200);
    const normalized = normalizeSumDifference(random);
    const solution = solveSumDifference(normalized);
    assert.equal(Number.isInteger(solution.larger), true);
    assert.equal(Number.isInteger(solution.smaller), true);
    assert.ok(solution.smaller >= 0);
  }
});

test("和差三关：答案、顺序和误差容限保持", () => {
  assert.deepEqual(
    SUM_DIFFERENCE_QUIZ.map(question => question.answer),
    [12, 18, 63]
  );
  assert.equal(answersSumDifferenceQuestion(SUM_DIFFERENCE_QUIZ[0], "12"), true);
  assert.equal(answersSumDifferenceQuestion(SUM_DIFFERENCE_QUIZ[1], "18.005"), true);
  assert.equal(answersSumDifferenceQuestion(SUM_DIFFERENCE_QUIZ[2], "62"), false);
  assert.equal(answersSumDifferenceQuestion(SUM_DIFFERENCE_QUIZ[2], "不是数"), false);
});
