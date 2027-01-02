import assert from "node:assert/strict";
import test from "node:test";
import { EXAM_VOLUMES, UNIT_TEST_EDITIONS } from "../../src/data/practice/exam-scopes.ts";
import {
  countUnitExamPapers,
  examDuration,
  getExamPaper,
  getExamPaperById,
  getExamPaperId,
  getRegionalExamPaper,
  getUnitExamPaper,
  getUnitExamPaperId,
  listExamIds,
  listExamVolumes
} from "../../src/data/practice/exams.ts";
import { REGIONAL_PAPERS, listRegionalPapers, regionalAreaLabel } from "../../src/data/practice/regional-papers.ts";
import { gradeExam } from "../../src/data/practice/exam-grade.ts";
import { PRACTICE_SPECS } from "../../src/data/practice/specs.ts";

const FULL_EDITIONS = ["renjiao", "sujiao"];
const PILOT_EDITIONS = ["beijing", "shanghai", "beishida", "qingdao", "qingdao54", "xinan", "jijiao"];
const EDITIONS = [...FULL_EDITIONS, ...PILOT_EDITIONS];
const GRADES = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];
const VOLUMES = ["上册", "下册"];
const SECTION_IDS = ["fill", "judge", "choice", "calc", "operation", "application"];
const SECTION_COUNTS = [8, 5, 6, 6, 2, 5];
const SECTION_POINTS = [2, 2, 2, 4, 4, 6];
const UNIT_SECTION_IDS = ["fill", "judge", "choice", "solve"];
const BAD_TEXT = /undefined|NaN|\[object|"略"/;

function allText(question) {
  return [
    question.prompt,
    question.visual ?? "",
    ...(question.choices ?? []),
    ...(question.answers ?? []),
    question.answer ?? "",
    question.explain
  ].join(" ");
}

function correctAnswers(paper) {
  const answers = {};
  for (const section of paper.sections) {
    for (const q of section.questions) {
      answers[q.id] = q.kind === "choice" ? q.answer : (q.answers ?? [])[0];
    }
  }
  return answers;
}

test("104 册试卷范围覆盖九版教材（人教/苏教/北师大版/青岛版/西南大学版/冀教版/北京版 1–6 年级 + 沪教版/青岛版五四制 1–5 年级）；除人教/苏教外均按教材单元提供单元测试卷", () => {
  assert.equal(EXAM_VOLUMES.length, 104);
  for (const edition of EDITIONS) {
    const volumes = listExamVolumes(edition);
    const expectedVolumes = FULL_EDITIONS.includes(edition) || !["shanghai", "qingdao54"].includes(edition)
      ? GRADES.flatMap(grade => VOLUMES.map(volume => `${grade}${volume}`))
      : GRADES.slice(0, 5).flatMap(grade => VOLUMES.map(volume => `${grade}${volume}`));
    assert.equal(volumes.length, expectedVolumes.length, `${edition} 册数不符`);
    assert.deepEqual(
      volumes.map(v => `${v.grade}${v.volume}`),
      expectedVolumes,
      `${edition} 册次应按年级与上下册排列`
    );
    for (const v of volumes) {
      assert.equal(v.edition, edition);
      assert.ok(v.units.length >= 3, `${v.book} 单元数量异常`);
      assert.ok(v.midUnits >= 1 && v.midUnits < v.units.length, `${v.book} 期中切点应在 1 与全册单元数之间`);
      for (const unit of v.units) {
        assert.ok(unit.name.trim().length > 0, `${v.book} 存在空单元名`);
        assert.ok(unit.keys.length > 0, `${v.book} 单元 ${unit.name} 缺少页面 key`);
        for (const key of unit.keys) {
          assert.ok(PRACTICE_SPECS[key]?.length > 0, `${v.book} ${unit.name} 的 key ${key} 没有练习配方`);
        }
      }
      for (const term of ["mid", "final"]) {
        const id = getExamPaperId(edition, v.book, term);
        assert.ok(id && id.startsWith(`${edition}-g`), `${v.book} ${term} 未生成合法试卷 id`);
        assert.ok(listExamIds().includes(id), `${id} 未出现在 listExamIds()`);
      }
      if (UNIT_TEST_EDITIONS.includes(edition)) {
        v.units.forEach((unit, index) => {
          const unitId = getUnitExamPaperId(edition, v.book, index + 1);
          assert.ok(unitId && unitId.endsWith(`-u${index + 1}`), `${v.book} 第 ${index + 1} 单元 id 异常`);
          assert.ok(listExamIds().includes(unitId), `${unitId} 未出现在 listExamIds()`);
          assert.ok(getUnitExamPaper(edition, v.book, index + 1), `${v.book} 第 ${index + 1} 单元（${unit.name}）单元测试卷生成失败`);
        });
        assert.equal(getUnitExamPaperId(edition, v.book, 0), null, `${v.book} 不存在的单元序号应返回 null`);
        assert.equal(getUnitExamPaperId(edition, v.book, v.units.length + 1), null, `${v.book} 越界单元序号应返回 null`);
      } else {
        assert.equal(getUnitExamPaperId(edition, v.book, 1), null, `${edition} 不提供单元测试卷`);
      }
    }
  }
  // 单元测试卷覆盖九版：人教（94）+ 苏教（117）+ 青岛（108）+ 北师大（107）+ 北京（96）+ 沪教（69）+ 青岛五四（90）+ 西南大学（88）+ 冀教（74）共 843 套；加期中/期末 208 套共 1,051 套
  assert.equal(countUnitExamPapers("xinan"), 88);
  assert.equal(countUnitExamPapers("jijiao"), 74);
  assert.equal(countUnitExamPapers("qingdao54"), 90);
  assert.equal(countUnitExamPapers("qingdao"), 108);
  assert.equal(countUnitExamPapers("beishida"), 107);
  assert.equal(countUnitExamPapers("beijing"), 96);
  assert.equal(countUnitExamPapers("shanghai"), 69);
  assert.equal(countUnitExamPapers("renjiao"), 94);
  assert.equal(countUnitExamPapers("sujiao"), 117);
  const ids = listExamIds();
  assert.equal(ids.length, 1051);
  assert.equal(new Set(ids).size, 1051, "1051 套试卷 id 必须唯一");
});

test("1,051 套试卷结构统一：期中/期末六大题 32 小题、单元测试卷四大题 20 小题，均为 100 分、题号连续、题干唯一、答案与解析齐全", () => {
  let totalQuestions = 0;
  let midFinalPapers = 0;
  let unitPapers = 0;
  for (const id of listExamIds()) {
    const paper = getExamPaperById(id);
    assert.ok(paper, `${id} 生成失败`);
    assert.equal(paper.id, id);
    assert.equal(paper.totalPoints, 100, `${id} 满分应为 100`);
    assert.equal(paper.yearLabel, "2025—2026 学年", `${id} 学年标识应为近两年学年`);
    assert.ok(paper.subtitle.includes("2025—2026 学年"));
    const v = EXAM_VOLUMES.find(item => item.edition === paper.edition && item.book === paper.book);
    assert.ok(v, `${id} 找不到对应册次范围`);

    const isUnit = paper.term === "unit";
    if (isUnit) {
      unitPapers += 1;
      assert.ok(UNIT_TEST_EDITIONS.includes(paper.edition), `${id} 应由已开放单元测试卷的版本生成`);
      assert.ok(Number.isInteger(paper.unitIndex) && paper.unitIndex >= 1 && paper.unitIndex <= v.units.length, `${id} unitIndex 异常`);
      const unit = v.units[paper.unitIndex - 1];
      assert.equal(paper.unitName, unit.name, `${id} unitName 与教材单元不一致`);
      assert.equal(paper.termLabel, `第${paper.unitIndex}单元测试卷`, `${id} termLabel 异常`);
      assert.ok(paper.title.includes(paper.termLabel) && paper.title.includes(paper.book), `${id} 标题应包含册次与单元测试卷`);
      assert.ok(paper.subtitle.includes("单元"), `${id} 单元测试卷副标题应说明单元范围`);
      assert.deepEqual([...paper.scopeUnits], [unit.name], `${id} 考试范围应为单个教材单元`);
      assert.equal(paper.scopeSummary, `第 ${paper.unitIndex} 单元：${unit.name}`, `${id} 范围摘要异常`);
      assert.equal(paper.duration, examDuration("unit", paper.grade), `${id} 单元测试时长异常`);
      assert.equal(paper.duration, /g[12]-/.test(id) ? 40 : /g[34]-/.test(id) ? 45 : 50, `${id} 单元测试时长按 40/45/50 分钟`);
      assert.ok(paper.sections.length >= 3 && paper.sections.length <= 4, `${id} 单元测试卷应为 3–4 道大题`);
      assert.ok(paper.sections.every(section => UNIT_SECTION_IDS.includes(section.id)), `${id} 单元测试大题类型异常`);
      const sortedIds = [...paper.sections.map(s => s.id)].sort((a, b) => UNIT_SECTION_IDS.indexOf(a) - UNIT_SECTION_IDS.indexOf(b));
      assert.deepEqual(paper.sections.map(s => s.id), sortedIds, `${id} 单元测试大题顺序异常`);
      assert.equal(paper.sections.reduce((sum, section) => sum + section.questions.length, 0), 20, `${id} 单元测试卷应为 20 小题`);
      assert.ok(paper.sections.every(section => section.pointsPerQuestion === 5), `${id} 单元测试每题应为 5 分`);
      assert.ok(
        paper.sections[0].id === "fill" || (paper.sections[0].id === "judge" && !paper.sections.some(section => section.id === "fill")),
        `${id} 单元测试第一道大题应为填空题（无填空题源的单元由判断题开头）`
      );
    } else {
      midFinalPapers += 1;
      assert.equal(paper.sections.length, 6, `${id} 应有六大题`);
      assert.deepEqual(paper.sections.map(s => s.id), SECTION_IDS, `${id} 大题顺序异常`);
      assert.deepEqual(paper.sections.map(s => s.questions.length), SECTION_COUNTS, `${id} 各大题题量异常`);
      assert.deepEqual(paper.sections.map(s => s.pointsPerQuestion), SECTION_POINTS, `${id} 各大题分值异常`);
      assert.equal(paper.duration, /g[12]-/.test(id) ? 60 : /g[34]-/.test(id) ? 80 : 90, `${id} 考试时长异常`);
      assert.ok(paper.title.includes(paper.termLabel) && paper.title.includes(paper.book), `${id} 标题应包含册次与期中/期末`);
      const expectedUnits = (paper.term === "mid" ? v.units.slice(0, v.midUnits) : v.units).map(u => u.name);
      assert.deepEqual([...paper.scopeUnits], expectedUnits, `${id} 考试范围单元不符`);
      assert.ok(paper.scopeSummary.startsWith(`第 1–${expectedUnits.length} 单元：`), `${id} 范围摘要异常`);
    }

    const prompts = new Set();
    const questionIds = new Set();
    let expectedNumber = 1;
    let points = 0;
    for (const section of paper.sections) {
      assert.ok(section.title.trim().length > 0 && section.instruction.trim().length > 0, `${id} ${section.id} 缺少标题或说明`);
      assert.ok(section.instruction.includes(`共 ${section.questions.length * section.pointsPerQuestion} 分`), `${id} ${section.id} 说明中的满分与题量不符`);
      for (const q of section.questions) {
        totalQuestions += 1;
        assert.equal(q.number, expectedNumber, `${id} 题号不连续`);
        expectedNumber += 1;
        assert.equal(q.points, section.pointsPerQuestion, `${id} 第 ${q.number} 题分值与大题不符`);
        assert.equal(q.id, `${section.id}-${q.number}`, `${id} 第 ${q.number} 题 id 异常`);
        assert.ok(!questionIds.has(q.id), `${id} 题目 id 重复 ${q.id}`);
        questionIds.add(q.id);
        points += q.points;
        const text = allText(q);
        assert.ok(q.prompt.trim().length > 0, `${id} 第 ${q.number} 题缺少题干`);
        assert.ok(q.explain.trim().length > 0, `${id} 第 ${q.number} 题缺少解析`);
        assert.ok(!BAD_TEXT.test(text), `${id} 第 ${q.number} 题含异常文本：${text.slice(0, 60)}`);
        const signature = `${q.prompt}|${q.visual ?? ""}`;
        assert.ok(!prompts.has(signature), `${id} 题干重复：${q.prompt.slice(0, 30)}`);
        prompts.add(signature);
        if (section.id === "judge") {
          assert.equal(q.kind, "choice", `${id} 判断题应为选择对/错`);
          assert.deepEqual([...q.choices], ["对", "错"], `${id} 第 ${q.number} 题判断选项应为对/错`);
          assert.ok(["对", "错"].includes(q.answer), `${id} 第 ${q.number} 题判断答案异常`);
          assert.ok(q.prompt.includes("判断对错"), `${id} 第 ${q.number} 题判断题干缺少判断提示`);
        } else if (q.kind === "choice") {
          assert.ok((q.choices?.length ?? 0) >= 2, `${id} 第 ${q.number} 题选项不足`);
          assert.equal(new Set(q.choices).size, q.choices.length, `${id} 第 ${q.number} 题选项重复`);
          assert.ok(q.choices.includes(q.answer), `${id} 第 ${q.number} 题正确答案不在选项中`);
        } else {
          assert.equal(q.kind, "fill", `${id} 第 ${q.number} 题题型异常`);
          assert.ok((q.answers?.length ?? 0) >= 1, `${id} 第 ${q.number} 题缺少答案`);
          assert.ok((q.answers ?? []).every(a => String(a).trim().length > 0), `${id} 第 ${q.number} 题答案为空`);
        }
      }
    }
    assert.equal(expectedNumber - 1, isUnit ? 20 : 32, `${id} 题目总数异常`);
    assert.equal(points, 100, `${id} 各题分值之和应为 100`);
  }
  assert.equal(midFinalPapers, 208);
  assert.equal(unitPapers, 843);
  assert.equal(totalQuestions, 208 * 32 + 843 * 20);
});

test("getExamPaper 按册次与期中/期末取卷一致、单元测试卷按册与单元取卷一致，重复生成结果确定", () => {
  for (const v of EXAM_VOLUMES) {
    for (const term of ["mid", "final"]) {
      const byBook = getExamPaper(v.edition, v.book, term);
      const byId = getExamPaperById(getExamPaperId(v.edition, v.book, term));
      assert.ok(byBook && byId);
      assert.equal(byBook.id, byId.id);
      assert.deepEqual(byBook, byId, `${byBook.id} 按册取卷与按 id 取卷结果不一致`);
      assert.equal(byBook, byId, `${byBook.id} 重复取卷应命中缓存`);
    }
    if (UNIT_TEST_EDITIONS.includes(v.edition)) {
      for (let index = 1; index <= v.units.length; index += 1) {
        const unitId = getUnitExamPaperId(v.edition, v.book, index);
        const byUnit = getUnitExamPaper(v.edition, v.book, index);
        const byId = getExamPaperById(unitId);
        assert.ok(byUnit && byId, `${unitId} 取卷失败`);
        assert.equal(byUnit.id, unitId);
        assert.deepEqual(byUnit, byId, `${unitId} 按单元取卷与按 id 取卷结果不一致`);
        assert.equal(byUnit, byId, `${unitId} 重复取卷应命中缓存`);
      }
    }
  }
  assert.equal(getExamPaper("renjiao", "不存在的册次", "mid"), null);
  assert.equal(getExamPaper("beijing", "一年级上册", "unit"), null);
  assert.equal(getExamPaperById("renjiao-g9-shang-mid"), null);
  assert.equal(getExamPaperById("sujiao-g3-shang-unknown"), null);
  assert.ok(getExamPaperById("renjiao-g1-shang-u1"), "人教提供单元测试卷");
  assert.ok(getExamPaperById("sujiao-g1-shang-u1"), "苏教提供单元测试卷");
  assert.equal(getExamPaperById("beijing-g1-shang-u99"), null, "越界单元 id 应返回 null");
  assert.equal(getExamPaperById("beijing-g1-shang-u0"), null, "非法单元 id 应返回 null");
  assert.equal(getExamPaperId("renjiao", "不存在的册次", "final"), null);
  assert.equal(getUnitExamPaperId("renjiao", "一年级上册", 1), "renjiao-g1-shang-u1");
  assert.equal(getUnitExamPaperId("beijing", "不存在的册次", 1), null);
});

test("自动阅卷：全对 100 分、全空 0 分、错一题按该题分值扣分（含单元测试卷）", () => {
  const sampleIds = [
    "renjiao-g1-shang-mid", "renjiao-g3-shang-mid", "sujiao-g4-xia-final", "sujiao-g5-shang-mid", "renjiao-g6-xia-final",
    "beijing-g1-shang-mid", "beijing-g1-xia-final", "shanghai-g1-shang-final", "shanghai-g1-xia-mid",
    "shanghai-g2-shang-mid", "shanghai-g3-xia-final", "shanghai-g4-shang-mid", "shanghai-g5-xia-final",
    "beijing-g2-shang-mid", "beijing-g3-xia-final", "beijing-g4-shang-mid", "beijing-g5-xia-final", "beijing-g6-shang-mid",
    "beijing-g1-shang-u3", "beijing-g2-shang-u1", "beijing-g4-shang-u5", "beijing-g6-xia-u2",
    "shanghai-g1-shang-u2", "shanghai-g2-shang-u3", "shanghai-g5-xia-u1"
  ];
  for (const id of sampleIds) {
    const paper = getExamPaperById(id);
    assert.ok(paper, `${id} 生成失败`);
    const isUnit = paper.term === "unit";
    const expectedCount = isUnit ? 20 : 32;
    const all = correctAnswers(paper);
    const full = gradeExam(paper, all);
    assert.equal(full.total, 100, `${id} 全对应得 100 分`);
    assert.equal(full.fullScore, 100);
    assert.equal(full.correctCount, expectedCount);
    assert.equal(full.totalCount, expectedCount);
    assert.equal(full.answeredCount, expectedCount);
    assert.ok(full.sections.every(s => s.score === s.points && s.correct === s.total), `${id} 各题型得分应满分`);
    assert.ok(Object.values(full.results).every(Boolean));

    const blank = gradeExam(paper, {});
    assert.equal(blank.total, 0, `${id} 全空应得 0 分`);
    assert.equal(blank.answeredCount, 0);
    assert.ok(blank.sections.every(s => s.score === 0));
    assert.ok(Object.values(blank.results).every(v => v === false));

    const targetSection = isUnit ? paper.sections[paper.sections.length - 1] : paper.sections[4];
    const target = targetSection.questions[0];
    const partial = gradeExam(paper, { ...all, [target.id]: "错误答案" });
    assert.equal(partial.total, 100 - target.points, `${id} 错一题应扣 ${target.points} 分`);
    assert.equal(partial.results[target.id], false);
    assert.equal(partial.answeredCount, expectedCount);
    const sectionScore = partial.sections.find(s => s.id === targetSection.id);
    assert.equal(sectionScore.correct, targetSection.questions.length - 1);
    assert.equal(sectionScore.score, sectionScore.points - target.points);

    // 未作答的题目既不计分也不算已作答
    const skipped = gradeExam(paper, { ...all, [target.id]: "   " });
    assert.equal(skipped.total, 100 - target.points);
    assert.equal(skipped.answeredCount, expectedCount - 1);

    // 判断题只接受“对/错”（单元测试卷可能没有判断题大题）
    const judgeSection = paper.sections.find(section => section.id === "judge");
    if (judgeSection) {
      const judgeQ = judgeSection.questions[0];
      const judgeRight = gradeExam(paper, { [judgeQ.id]: judgeQ.answer });
      assert.equal(judgeRight.results[judgeQ.id], true);
      const judgeWrong = gradeExam(paper, { [judgeQ.id]: judgeQ.answer === "对" ? "错" : "对" });
      assert.equal(judgeWrong.results[judgeQ.id], false);
    }
  }
});


test("各地区真题库：363 套 2024—2025 / 2025—2026 / 2026—2027 学年九版地区期中期末卷元数据、新教材筛选与仿真训练卷完整", () => {
  assert.equal(REGIONAL_PAPERS.length, 363);
  assert.equal(new Set(REGIONAL_PAPERS.map(item => item.id)).size, 363, "地区试卷 id 必须唯一");
  assert.equal(new Set(REGIONAL_PAPERS.map(item => item.title)).size, 363, "地区试卷标题必须唯一");
  for (const edition of EDITIONS) {
    assert.ok(listRegionalPapers(edition).length > 0, `${edition} 应至少收录 1 套地区真题`);
  }
  assert.ok(listRegionalPapers("sujiao").length >= 40, "苏教版应覆盖江苏多地市多册次");
  assert.ok(listRegionalPapers("renjiao").length >= 30, "人教版应补充各年级与地市地区卷");
  assert.ok(listRegionalPapers("jijiao").length >= 50, "冀教版应覆盖河北各地市多册次");
  assert.ok(new Set(listRegionalPapers("sujiao").map(item => item.city)).size >= 10, "苏教版应覆盖至少 10 个江苏地市");
  let totalQuestions = 0;
  for (const entry of REGIONAL_PAPERS) {
    assert.match(entry.id, /^reg-[a-z0-9-]+$/, `${entry.id} 地区卷 id 格式不正确`);
    assert.ok(EDITIONS.includes(entry.edition), `${entry.id} 版本非法`);
    assert.ok(["2024-2025", "2025-2026", "2026-2027"].includes(entry.year), `${entry.id} 年份不在近三学年`);
    assert.ok(GRADES.includes(entry.grade), `${entry.id} 年级非法`);
    assert.ok(VOLUMES.includes(entry.volume), `${entry.id} 册次非法`);
    assert.ok(["mid", "final"].includes(entry.term), `${entry.id} 类型非法`);
    assert.ok(entry.title.length > 8 && entry.title.includes(entry.grade), `${entry.id} 标题缺少年级`);
    assert.ok(entry.province && entry.city && entry.region && entry.source, `${entry.id} 地区或来源缺失`);
    assert.ok(entry.title.length >= 12, `${entry.id} 标题过短`);
    if (entry.sourcePath) assert.match(entry.sourcePath, /^[a-z0-9.-]+\/.+/, `${entry.id} 来源路径格式不正确`);
    if (entry.edition === "sujiao") {
      if (entry.year === "2024-2025") assert.equal(entry.grade, "一年级", `${entry.id} 2024-2025 苏教新教材仅一年级`);
      else if (entry.year === "2025-2026") assert.ok(["一年级", "二年级", "三年级"].includes(entry.grade), `${entry.id} 2025-2026 苏教新教材仅一至三年级`);
      else assert.notEqual(entry.grade, "六年级", `${entry.id} 2026-2027 苏教六年级仍为旧教材`);
    }
    const paper = getRegionalExamPaper(entry.id);
    assert.ok(paper, `${entry.id} 仿真训练卷生成失败`);
    assert.equal(paper.id, entry.id);
    assert.equal(paper.edition, entry.edition);
    assert.equal(paper.grade, entry.grade);
    assert.equal(paper.volume, entry.volume);
    assert.equal(paper.term, entry.term);
    assert.equal(paper.termLabel, entry.term === "mid" ? "期中仿真训练卷" : "期末仿真训练卷");
    assert.equal(paper.totalPoints, 100);
    assert.equal(paper.yearLabel, `${entry.year}学年`);
    assert.ok(paper.title.includes("仿真训练卷") && paper.title.includes(regionalAreaLabel(entry)), `${entry.id} 仿真卷标题不正确`);
    assert.ok(paper.subtitle.includes("2024新教材"), `${entry.id} 仿真卷副标题应标注 2024 新教材`);
    assert.ok(paper.origin && paper.origin.title === entry.title && paper.origin.source === entry.source, `${entry.id} 缺少原卷出处`);
    assert.ok(Array.isArray(paper.sections) && paper.sections.length === 6, `${entry.id} 仿真卷应为六大题`);
    const questionCount = paper.sections.reduce((sum, section) => sum + section.questions.length, 0);
    assert.equal(questionCount, 32, `${entry.id} 仿真卷应为 32 小题`);
    totalQuestions += questionCount;
  }
  assert.equal(totalQuestions, 363 * 32);
  // 未收录/不存在的地区卷 id 返回 null
  assert.equal(getRegionalExamPaper("reg-not-exist"), null);
});
