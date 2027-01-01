import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { PILOT_LESSONS, getPilotLesson } from "../../src/data/pilot-lessons.ts";
import { PRACTICE_SPECS } from "../../src/data/practice/specs.ts";
import { GENERATORS } from "../../src/data/practice/generators.ts";
import { createRng } from "../../src/data/practice/rng.ts";
import { getUnitPractice } from "../../src/data/practice/index.ts";
import { getExamPaper, listExamVolumes } from "../../src/data/practice/exams.ts";

const root = path.resolve(import.meta.dirname, "..", "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "src/generated/page-manifest.json"), "utf8"));
const beijingCatalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-beijing.json"), "utf8"));
const shanghaiCatalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-shanghai.json"), "utf8"));
const beishidaCatalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-beishida.json"), "utf8"));
const qingdaoCatalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-qingdao.json"), "utf8"));
const qingdao54Catalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-qingdao54.json"), "utf8"));
const xinanCatalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-xinan.json"), "utf8"));
const jijiaoCatalog = JSON.parse(fs.readFileSync(path.join(root, "src/data/catalog-jijiao.json"), "utf8"));
const catalogSource = fs.readFileSync(path.join(root, "src/data/catalog.ts"), "utf8");

test("青岛版 / 北师大版 / 北京版 / 沪教版版本元数据、首页路由与目录页齐全（青岛版、北师大版与北京版 1–6 年级、沪教版 1–5 年级）", () => {
  for (const [id, label, hash, featured] of [
    ["beijing", "北京版", "#/beijing", "bj-prep-count"],
    ["shanghai", "沪教版", "#/shanghai", "sh-prep"],
    ["beishida", "北师大版", "#/beishida", "bsd1-prep-count"],
    ["qingdao", "青岛版", "#/qingdao", "qd1-kindergarten"],
    ["qingdao54", "青岛版（五四制）", "#/qingdao54", "qd54-1-kindergarten"],
    ["xinan", "西南大学版", "#/xinan", "xn1-kindergarten"],
    ["jijiao", "冀教版", "#/jijiao", "jj1-kindergarten"]
  ]) {
    assert.match(catalogSource, new RegExp(`id: "${id}", label: "${label}", hash: "${hash}", featuredId: "${featured}"`));
    assert.ok(catalogSource.includes(`route === "/${id}"`), `缺少 ${id} 首页路由分支`);
  }
  assert.ok(catalogSource.includes("editionHomeHref"));
  assert.ok(catalogSource.includes('return meta.hash === "#/" ? "../index.html" : `../index.html${meta.hash}`'));
  const appHeader = fs.readFileSync(path.join(root, "src/components/AppHeader.tsx"), "utf8");
  assert.ok(appHeader.includes("北京出版社") && appHeader.includes("上海教育出版社") && appHeader.includes("北京师范大学出版社") && appHeader.includes("青岛出版社") && appHeader.includes("五四学制") && appHeader.includes("西南大学出版社") && appHeader.includes("河北教育出版社"));
  assert.ok(appHeader.includes('route === "/beijing"') && appHeader.includes('route === "/shanghai"') && appHeader.includes('route === "/beishida"') && appHeader.includes('route === "/qingdao"') && appHeader.includes('route === "/qingdao54"') && appHeader.includes('route === "/xinan"') && appHeader.includes('route === "/jijiao"'));

  // 北京版 1–6 年级 12 册 110 页；沪教版五四制 1–5 年级 10 册 72 页（仅一至五年级，不凑六年级）
  assert.equal(beijingCatalog.length, 110);
  assert.equal(shanghaiCatalog.length, 72);
  assert.equal(beishidaCatalog.length, 110);
  assert.equal(qingdaoCatalog.length, 111);
  assert.equal(qingdao54Catalog.length, 94);
  assert.equal(xinanCatalog.length, 90);
  assert.equal(jijiaoCatalog.length, 82);
  const ALL_GRADES = ["一年级", "二年级", "三年级", "四年级", "五年级", "六年级"];
  const SHANGHAI_GRADES = ALL_GRADES.slice(0, 5);
  for (const [edition, items, expectedVolumes, grades] of [
    ["beijing", beijingCatalog, ALL_GRADES.flatMap(grade => [`${grade}上册`, `${grade}下册`]), ALL_GRADES],
    ["shanghai", shanghaiCatalog, SHANGHAI_GRADES.flatMap(grade => [`${grade}上册`, `${grade}下册`]), SHANGHAI_GRADES],
    ["beishida", beishidaCatalog, ALL_GRADES.flatMap(grade => [`${grade}上册`, `${grade}下册`]), ALL_GRADES],
    ["qingdao", qingdaoCatalog, ALL_GRADES.flatMap(grade => [`${grade}上册`, `${grade}下册`]), ALL_GRADES],
    ["qingdao54", qingdao54Catalog, ALL_GRADES.slice(0, 5).flatMap(grade => [`${grade}上册`, `${grade}下册`]), ALL_GRADES.slice(0, 5)],
    ["xinan", xinanCatalog, ALL_GRADES.flatMap(grade => [`${grade}上册`, `${grade}下册`]), ALL_GRADES],
    ["jijiao", jijiaoCatalog, ALL_GRADES.flatMap(grade => [`${grade}上册`, `${grade}下册`]), ALL_GRADES]
  ]) {
    assert.deepEqual([...new Set(items.map(item => `${item.grade}${item.volume}`))], expectedVolumes);
    assert.ok(items.every(item => grades.includes(item.grade)));
    if (edition === "shanghai") assert.ok(items.every(item => !item.grade.includes("六年级")), "沪教版不应出现六年级");
    assert.ok(items.every(item => item.href === `${edition}/${item.id}.html`));
    assert.ok(items.every(item => item.title && item.unit && item.desc && item.action && item.done));

    const catalogPage = manifest.pages.find(page => page.id === `catalog/${edition}`);
    assert.ok(catalogPage, `缺少 ${edition} 目录页`);
    assert.equal(catalogPage.kind, "catalog");
    assert.equal(catalogPage.outputPath, `${edition}/catalog.html`);
    assert.equal(catalogPage.componentModule, `src/pages/catalog/${edition}.tsx`);
    const examPage = manifest.pages.find(page => page.id === `exam/${edition}`);
    assert.ok(examPage, `缺少 ${edition} 试卷页`);
    assert.equal(examPage.kind, "exam");
    assert.equal(examPage.outputPath, `${edition}/exam.html`);
    assert.equal(examPage.componentModule, `src/pages/exam/${edition}.tsx`);
  }
  assert.equal(listExamVolumes("beijing").length, 12);
  assert.equal(listExamVolumes("shanghai").length, 10);
  assert.equal(listExamVolumes("beishida").length, 12);
  assert.equal(listExamVolumes("qingdao").length, 12);
  assert.equal(listExamVolumes("qingdao54").length, 10);
  assert.ok(getExamPaper("qingdao54", "一年级上册", "mid"));
  assert.ok(getExamPaper("qingdao54", "五年级下册", "final"));
  assert.equal(getExamPaper("qingdao54", "六年级上册", "mid"), null);
  assert.ok(getExamPaper("qingdao", "一年级上册", "mid"));
  assert.ok(getExamPaper("qingdao", "六年级下册", "final"));
  assert.ok(getExamPaper("beishida", "一年级上册", "mid"));
  assert.ok(getExamPaper("beishida", "六年级下册", "final"));
  assert.ok(getExamPaper("beijing", "一年级上册", "mid"));
  assert.ok(getExamPaper("beijing", "二年级上册", "mid"));
  assert.ok(getExamPaper("beijing", "三年级下册", "final"));
  assert.ok(getExamPaper("beijing", "六年级下册", "final"));
  assert.ok(getExamPaper("shanghai", "一年级下册", "final"));
  assert.ok(getExamPaper("shanghai", "五年级下册", "final"));
  assert.ok(getExamPaper("shanghai", "三年级上册", "mid"));
  assert.equal(getExamPaper("shanghai", "六年级上册", "mid"), null);
  assert.equal(listExamVolumes("jijiao").length, 12);
  assert.ok(getExamPaper("jijiao", "一年级上册", "mid"));
  assert.ok(getExamPaper("jijiao", "三年级下册", "final"));
  assert.ok(getExamPaper("jijiao", "六年级下册", "final"));
});

test("669 个试点课程页（冀教版 82 + 西南大学版 90 + 青岛版 111 + 青岛版五四制 94 + 北师大版 110 + 北京版 110 + 沪教版 72）数据完整：课头、实验小节、三关与练习配方一一对应", () => {
  assert.equal(PILOT_LESSONS.length, 669);
  assert.equal(PILOT_LESSONS.filter(lesson => lesson.edition === "beijing").length, 110);
  assert.equal(PILOT_LESSONS.filter(lesson => lesson.edition === "shanghai").length, 72);
  assert.equal(PILOT_LESSONS.filter(lesson => lesson.edition === "beishida").length, 110);
  assert.equal(PILOT_LESSONS.filter(lesson => lesson.edition === "qingdao").length, 111);
  assert.equal(PILOT_LESSONS.filter(lesson => lesson.edition === "qingdao54").length, 94);
  assert.equal(PILOT_LESSONS.filter(lesson => lesson.edition === "xinan").length, 90);
  assert.equal(PILOT_LESSONS.filter(lesson => lesson.edition === "jijiao").length, 82);
  assert.equal(new Set(PILOT_LESSONS.map(lesson => lesson.key)).size, 669, "试点课程 key 必须唯一");
  const pagesById = new Map(manifest.pages.map(page => [page.id, page]));
  for (const lesson of PILOT_LESSONS) {
    assert.equal(lesson.key, `${lesson.edition}/${lesson.id}`);
    assert.equal(getPilotLesson(lesson.key), lesson);
    const page = pagesById.get(lesson.key);
    assert.ok(page, `${lesson.key} 缺少页面清单条目`);
    assert.equal(page.kind, lesson.edition);
    assert.equal(page.outputPath, `${lesson.edition}/${lesson.id}.html`);
    assert.equal(page.componentModule, `src/pages/${lesson.edition}/${lesson.id}.tsx`);
    const source = fs.readFileSync(path.join(root, page.componentModule), "utf8");
    assert.ok(source.startsWith("/**"), `${lesson.key} 组件缺少头部中文注释`);
    assert.ok(source.includes(`createPilotLessonPage("${lesson.key}")`), `${lesson.key} 未指向自身数据 key`);
    assert.ok(lesson.title && lesson.kicker && lesson.lead && lesson.stamp && lesson.memory && lesson.footerMeta);
    assert.ok(lesson.desc.length >= 10);
    assert.ok(lesson.sections.length >= 1 && lesson.sections.length <= 3, `${lesson.key} 实验小节数量异常`);
    for (const section of lesson.sections) {
      assert.ok(section.title.trim().length > 0 && section.body.trim().length > 0, `${lesson.key} 小节缺少标题或说明`);
      assert.ok(section.lab && typeof section.lab.kind === "string", `${lesson.key} 缺少互动实验配置`);
    }
    assert.ok(PRACTICE_SPECS[lesson.key]?.length > 0, `${lesson.key} 缺少综合练习配方`);
    const practice = getUnitPractice(lesson.key);
    assert.ok(practice && practice.screens.length === 3, `${lesson.key} 综合练习生成失败`);
    for (const screen of practice.screens) assert.equal(screen.questions.length, 6, `${lesson.key} 每屏应为 6 题`);
  }
});

test("试点课程三关挑战题源：每课同一生成器确定性产出至少 3 道合法题目", () => {
  for (const lesson of PILOT_LESSONS) {
    const generator = GENERATORS[lesson.challenge.g];
    assert.ok(generator, `${lesson.key} 三关题目生成器不存在：${lesson.challenge.g}`);
    const rng = createRng(`pilot-challenge:${lesson.key}`);
    const out = [];
    const seen = new Set();
    const levels = [lesson.challenge.level ?? 0, 0, 1, 2];
    for (const level of levels) {
      const batch = generator(rng, lesson.challenge.p ?? {}, 10, level);
      for (const q of batch) {
        if (out.length >= 3) break;
        const text = [q.prompt, q.visual ?? "", ...(q.choices ?? []), ...(q.answers ?? []), q.answer ?? "", q.explain, q.hint ?? ""].join(" ");
        if (!q.prompt?.trim() || !q.explain?.trim()) continue;
        if (/undefined|NaN|\[object|"略"/.test(text)) continue;
        if (q.kind === "choice" && !(Array.isArray(q.choices) && q.choices.length >= 2 && q.choices.includes(q.answer))) continue;
        if (q.kind === "fill" && !(Array.isArray(q.answers) && q.answers.length > 0)) continue;
        const key = `${q.kind}|${q.prompt}|${q.visual ?? ""}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(q);
      }
      if (out.length >= 3) break;
    }
    assert.ok(out.length >= 3, `${lesson.key} 三关题目不足 3 道（生成器 ${lesson.challenge.g}）`);
  }
});
