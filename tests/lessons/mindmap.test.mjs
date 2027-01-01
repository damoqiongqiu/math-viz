import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  MINDMAP_EDITIONS,
  MINDMAP_LAYOUT,
  layoutMindMap,
  listMindMapBooks,
  mindMapBookKey,
  parseMindMapBookKey,
  visualTextLength,
  wrapMindMapText
} from "../../src/data/mindmap.ts";

const root = path.resolve(import.meta.dirname, "..", "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "src/generated/page-manifest.json"), "utf8"));
const CATALOG_FILES = {
  renjiao: "catalog.json",
  sujiao: "catalog-sujiao.json",
  beijing: "catalog-beijing.json",
  shanghai: "catalog-shanghai.json",
  beishida: "catalog-beishida.json",
  qingdao: "catalog-qingdao.json",
  qingdao54: "catalog-qingdao54.json",
  xinan: "catalog-xinan.json",
  jijiao: "catalog-jijiao.json"
};
const EXPECTED = {
  renjiao: { books: 12, leaves: 94, grades: 6 },
  sujiao: { books: 12, leaves: 128, grades: 6 },
  beijing: { books: 12, leaves: 110, grades: 6 },
  shanghai: { books: 10, leaves: 72, grades: 5 },
  beishida: { books: 12, leaves: 110, grades: 6 },
  qingdao: { books: 12, leaves: 111, grades: 6 },
  qingdao54: { books: 10, leaves: 94, grades: 5 },
  xinan: { books: 12, leaves: 90, grades: 6 },
  jijiao: { books: 12, leaves: 82, grades: 6 }
};

function loadCatalogs() {
  const out = {};
  for (const edition of MINDMAP_EDITIONS) {
    out[edition.id] = JSON.parse(fs.readFileSync(path.join(root, "src/data", CATALOG_FILES[edition.id]), "utf8"));
  }
  return out;
}

test("知识点思维导图：9 个版本 104 册全部由课程目录生成，覆盖 891 个知识点且顺序、单元、链接完整", () => {
  const catalogs = loadCatalogs();
  const pagesByPath = new Map(manifest.pages.map(page => [page.outputPath, page]));
  let totalBooks = 0;
  let totalLeaves = 0;
  const allKeys = new Set();
  for (const edition of MINDMAP_EDITIONS) {
    const items = catalogs[edition.id];
    const books = listMindMapBooks(items, edition.id, edition.label);
    const expect = EXPECTED[edition.id];
    assert.equal(books.length, expect.books, `${edition.id} 册数应为 ${expect.books}`);
    assert.equal(new Set(books.map(book => book.grade)).size, expect.grades, `${edition.id} 年级数应为 ${expect.grades}`);
    assert.equal(books.reduce((sum, book) => sum + book.leafCount, 0), expect.leaves, `${edition.id} 知识点总数应为 ${expect.leaves}`);
    assert.equal(books.reduce((sum, book) => sum + book.unitCount, 0), new Set(items.map(item => `${item.grade}${item.volume}::${item.unit}`)).size, `${edition.id} 单元总数应与目录一致`);
    for (const book of books) {
      totalBooks += 1;
      totalLeaves += book.leafCount;
      const uniqueKey = `${edition.id}:${book.key}`;
      assert.ok(!allKeys.has(uniqueKey), `册次 key 重复：${uniqueKey}`);
      allKeys.add(uniqueKey);
      assert.equal(book.key, mindMapBookKey(book.gradeIndex, book.volume));
      const parsed = parseMindMapBookKey(book.key);
      assert.deepEqual(parsed, { gradeIndex: book.gradeIndex, volume: book.volume });
      assert.equal(book.book, `${book.grade}${book.volume}`);
      assert.equal(book.unitCount, book.units.length);
      assert.equal(book.leafCount, book.units.reduce((sum, unit) => sum + unit.leaves.length, 0));
      assert.ok(book.units.length >= 5, `${book.book} 单元数量异常`);
      const scopedIds = items.filter(item => item.grade === book.grade && item.volume === book.volume).map(item => item.id);
      const bookIds = book.units.flatMap(unit => unit.leaves.map(leaf => leaf.id));
      assert.deepEqual(bookIds, scopedIds, `${edition.id} ${book.book} 知识点顺序必须与课程目录一致`);
      book.units.forEach((unit, index) => {
        assert.equal(unit.index, index + 1, `${book.book} 单元序号应从 1 连续递增`);
        assert.ok(unit.name.trim().length > 0 && unit.leaves.length > 0, `${book.book} 第 ${index + 1} 单元缺少名称或知识点`);
        for (const leaf of unit.leaves) {
          assert.ok(leaf.title.trim().length > 0 && leaf.desc.trim().length > 0 && leaf.action.trim().length > 0, `${book.book} ${leaf.id} 元数据缺失`);
          assert.equal(leaf.href, `${edition.id}/${leaf.id}.html`);
          const page = pagesByPath.get(leaf.href);
          assert.ok(page, `${book.book} ${leaf.id} 缺少课程页面 ${leaf.href}`);
          assert.equal(page.kind, edition.id);
          assert.equal(page.outputPath, leaf.href, `${book.book} ${leaf.id} 页面输出路径应与 href 一致`);
          assert.ok(page.componentModule.startsWith(`src/pages/${edition.id}/`), `${book.book} ${leaf.id} 组件路径异常`);
        }
      });
    }
  }
  assert.equal(totalBooks, 104);
  assert.equal(totalLeaves, 891);
  assert.equal(parseMindMapBookKey("g9-xia"), null);
  assert.equal(parseMindMapBookKey(""), null);
  assert.equal(parseMindMapBookKey(null), null);
});

test("思维导图布局：左右分支不重叠、节点在画布内、折叠只隐藏对应知识点，且结果确定", () => {
  const catalogs = loadCatalogs();
  for (const edition of MINDMAP_EDITIONS) {
    const books = listMindMapBooks(catalogs[edition.id], edition.id, edition.label);
    for (const book of books) {
      const layout = layoutMindMap(book);
      const tag = `${edition.id}/${book.book}`;
      assert.equal(layout.width, MINDMAP_LAYOUT.width);
      assert.ok(layout.height >= 160, `${tag} 画布高度异常`);
      assert.equal(layout.units.length, book.unitCount, `${tag} 单元节点数量不符`);
      assert.equal(layout.visibleLeaves, book.leafCount, `${tag} 可见知识点数量不符`);
      assert.equal(layout.links.filter(link => link.kind === "root").length, book.unitCount, `${tag} 主干连线数量不符`);
      assert.equal(layout.links.filter(link => link.kind === "leaf").length, book.leafCount, `${tag} 分支连线数量不符`);
      const root = layout.root;
      assert.ok(root.x >= 0 && root.x + root.width <= layout.width, `${tag} 根节点超出画布宽度`);
      assert.ok(root.y >= 0 && root.y + root.height <= layout.height, `${tag} 根节点超出画布高度`);
      const leavesBySide = new Map([["left", []], ["right", []]]);
      for (const unit of layout.units) {
        assert.ok(unit.x >= 0 && unit.x + unit.width <= layout.width, `${tag} 单元节点超出画布宽度`);
        assert.ok(unit.y >= 0 && unit.y + unit.height <= layout.height, `${tag} 单元节点超出画布高度`);
        assert.match(unit.side, /^(left|right)$/);
        const expectedSide = unit.index % 2 === 1 ? "right" : "left";
        assert.equal(unit.side, expectedSide, `${tag} 单元 ${unit.index} 应在 ${expectedSide} 侧`);
        assert.ok(unit.lines.length >= 1 && unit.lines.length <= 2, `${tag} 单元标题应折为 1–2 行`);
        assert.equal(unit.lines.join(""), unit.name, `${tag} 单元标题换行不能丢字`);
        for (const leaf of unit.leaves) {
          leavesBySide.get(unit.side).push(leaf);
          assert.ok(leaf.x >= 0 && leaf.x + leaf.width <= layout.width, `${tag} 知识点节点超出画布宽度`);
          assert.ok(leaf.y >= 0 && leaf.y + leaf.height <= layout.height, `${tag} 知识点节点超出画布高度`);
          assert.ok(leaf.lines.length >= 1 && leaf.lines.length <= 2, `${tag} 知识点标题应折为 1–2 行`);
          assert.equal(leaf.lines.join(""), leaf.title, `${tag} 知识点标题换行不能丢字：${leaf.title}`);
          for (const line of leaf.lines) {
            assert.ok(visualTextLength(line) <= MINDMAP_LAYOUT.leafMaxUnits + 1.5, `${tag} 知识点行宽过大：${line}`);
          }
          const sideShift = unit.side === "right" ? leaf.x - (unit.x + unit.width) : unit.x - (leaf.x + leaf.width);
          assert.ok(sideShift >= MINDMAP_LAYOUT.gapUnitLeaf - 0.5, `${tag} 单元与知识点间距不足`);
        }
        for (const line of unit.lines) {
          assert.ok(visualTextLength(line) <= MINDMAP_LAYOUT.unitMaxUnits + 1.5, `${tag} 单元行宽过大：${line}`);
        }
      }
      for (const side of ["left", "right"]) {
        const leaves = [...leavesBySide.get(side)].sort((a, b) => a.y - b.y);
        for (let i = 1; i < leaves.length; i += 1) {
          assert.ok(leaves[i].y >= leaves[i - 1].y + leaves[i - 1].height, `${tag} ${side} 侧知识点节点发生重叠`);
        }
      }
      assert.deepEqual(layoutMindMap(book), layout, `${tag} 布局结果应确定可复现`);

      // 折叠第 1 单元：只隐藏该单元知识点，其余节点数量不变
      const first = book.units[0];
      const collapsedOne = layoutMindMap(book, { collapsed: new Set([1]) });
      assert.equal(collapsedOne.visibleLeaves, book.leafCount - first.leaves.length, `${tag} 折叠第 1 单元后可见知识点数量错误`);
      assert.equal(collapsedOne.units.filter(unit => unit.collapsed).length, 1);
      assert.equal(collapsedOne.units.find(unit => unit.index === 1).hiddenLeaves, first.leaves.length);
      assert.equal(collapsedOne.units.find(unit => unit.index === 1).leaves.length, 0);
      assert.equal(collapsedOne.links.filter(link => link.kind === "leaf").length, book.leafCount - first.leaves.length);
      assert.equal(collapsedOne.links.filter(link => link.kind === "root").length, book.unitCount);
      assert.ok(collapsedOne.height <= layout.height, `${tag} 折叠后画布高度不应增加`);

      // 全部折叠：只剩单元节点与主干连线
      const allCollapsed = layoutMindMap(book, { collapsed: new Set(book.units.map(unit => unit.index)) });
      assert.equal(allCollapsed.visibleLeaves, 0);
      assert.equal(allCollapsed.links.filter(link => link.kind === "leaf").length, 0);
      assert.ok(allCollapsed.units.every(unit => unit.collapsed && unit.hiddenLeaves === book.units[unit.index - 1].leaves.length));
    }
  }
});

test("思维导图标题换行：优先在词义边界分行，行数不超过两行，且 9 个版本页面已登记", () => {
  assert.deepEqual(wrapMindMapText("认识钟表", 14), ["认识钟表"]);
  const lines = wrapMindMapText("乘法的初步认识与 2~5 的乘法口诀", 14);
  assert.equal(lines.length, 2);
  assert.equal(lines.join(""), "乘法的初步认识与 2~5 的乘法口诀");
  assert.ok(lines.every(line => visualTextLength(line) >= 4), `两行应尽量均衡：${lines.join(" / ")}`);
  const long = wrapMindMapText("做聪明的时间管理者（时、分、秒与 24 时计时法）", 14);
  assert.ok(long.length <= 2, "超长标题最多两行");
  assert.ok(long.every(line => visualTextLength(line) <= 15.5), `长标题行宽异常：${long.join(" / ")}`);

  const mindmapPages = manifest.pages.filter(page => page.kind === "mindmap");
  assert.equal(mindmapPages.length, 9);
  for (const edition of MINDMAP_EDITIONS) {
    const page = mindmapPages.find(item => item.id === `mindmap/${edition.id}`);
    assert.ok(page, `缺少 mindmap/${edition.id} 页面清单`);
    assert.equal(page.sourcePath, `${edition.id}/mindmap.html`);
    assert.equal(page.outputPath, `${edition.id}/mindmap.html`);
    assert.equal(page.componentModule, `src/pages/mindmap/${edition.id}.tsx`);
    assert.ok(page.title.includes(edition.label) && page.title.includes("思维导图"), `${page.id} 标题应包含版本与思维导图`);
    assert.ok(page.description.includes("思维导图"), `${page.id} 描述应说明思维导图`);
    const wrapper = fs.readFileSync(path.join(root, page.componentModule), "utf8");
    assert.ok(wrapper.startsWith("/**"), `${page.id} 组件缺少头部中文注释`);
    assert.ok(wrapper.includes("MindMapPage") && wrapper.includes(`edition="${edition.id}"`), `${page.id} 应挂载 MindMapPage 并传入版本`);
    assert.ok(fs.existsSync(path.join(root, "src/components/lesson/MindMapPage.tsx")));
    const css = fs.readFileSync(path.join(root, "src/components/lesson/MindMapPage.css"), "utf8");
    assert.ok(css.includes("--mm-c12") && css.includes('html[data-theme="dark"]'), "思维导图样式应同时定义浅色与深色 12 色调色板");
  }
});
