# AGENTS.md — src/content 目录协作指南

## 1. 目录职责

### 1.1 总览

| 子目录 | 内容 | 数量 | 说明 |
| --- | --- | --- | --- |
| `pages/renjiao/` | 人教版结构化内容树模块 | 84 | 另有 9 个人教版手写页不在本目录 |
| `pages/boost/` | 拔高区结构化内容树模块 | 76 | 含大厅；另有 1 个手写专题页（和差问题） |
| `pages/games/` | 游戏区结构化内容树模块 | 11 | 含大厅与 10 个游戏 |
| `pages/sujiao/` | 苏教版结构化内容树模块（`<slug>.ts`） | 114 | 独立编写，不引用人教版内容；另有 13 个苏教版手写页不在本目录 |
| `behaviors/renjiao/` | 人教版页面行为模块 | 110 | 与 `pages/renjiao` 的 `scripts[].kind === "page"` 一一对应 |
| `behaviors/boost/` | 拔高区页面行为模块 | 77 | 与 `pages/boost` 对应 |
| `behaviors/games/` | 游戏区页面行为模块 | 10 | `games/page-008` 只有共享脚本，无行为模块 |
| `behaviors/sujiao/` | 苏教版页面行为模块（`<slug>-N.ts`） | 148 | 与 `pages/sujiao` 一一对应，独立副本 |
| **合计** | | **285 个内容模块 + 345 个行为模块** | 人教版/拔高/游戏由旧页面迁移，苏教版为独立编写 |

### 1.2 `pages/<kind>/page-NNN.ts` 与 `pages/sujiao/<slug>.ts`（ContentPageDefinition）

- 文件结构固定为：

```ts
// @ts-nocheck
// 结构化内容树模块：从 <sourcePath> 的页面内容转换而来，请保持下方页面数据对象可解析。
// 苏教版为：结构化内容树模块（苏教版独立编写）：<年级册次> · <单元> · <课名>；不引用人教版页面数据……
import type { ContentPageDefinition } from "../../types/content";
export const page: ContentPageDefinition = { ...JSON... };
```

- JSON 对象字段：
  - `id`：页面 ID（如 `renjiao/page-007`），与清单 `page-manifest.json` 一致；
  - `sourcePath`：英文页面路径（如 `renjiao/percent-2.html`），必须与清单一致；
  - `title` / `description`：页面标题与简介（中文内容文案）；
  - `styleLinks`：相对页面路径的样式表引用（如 `../assets/renjiao-lesson.css`、`sokoban-game.css?v=1`）；
  - `inlineStyles`：原页面内联 `<style>` 文本（拔高页与游戏页几乎都有）；
  - `content`：`ContentNode[]`，节点为字符串（文本）或 `[tag, attrs, children?]` 元组；`attrs` 为 `Record<string,string>` 或 `null`，属性顺序即原 HTML 顺序；
  - `scripts`：按执行顺序排列的脚本引用，`{ kind: "shared", src, shared }`（共享脚本）或 `{ kind: "page", index }`（对应行为模块 `behaviors/<kind>/<page-stem>-<index>.ts`）。
- 类型定义见 `src/types/content.ts`；渲染逻辑见 `src/components/content/ContentNodes.tsx` 与 `props.ts`。

### 1.3 `behaviors/<kind>/page-NNN-N.ts`（行为模块）

- 每个文件导出 `run(): void`，把旧页面的一段内联脚本原样放在起止标记之间：

```ts
// @ts-nocheck
// 页面行为模块：从 <sourcePath> 的原始内联脚本 #N 转换而来；请保持起止标记之间的代码可执行。
export function run(): void {
// <<<PAGE_BEHAVIOR_START>>>
...原始脚本代码...
// <<<PAGE_BEHAVIOR_END>>>
}
```

- 运行时由 `ContentLessonPage` 在页面挂载后按 `scripts` 顺序调用 `run()`（一次）。
- 测试/校验通过 `scripts/lib/page-source.mjs` 的 `readInlineBehaviorSource()` 原样还原标记之间的代码（`verify_direct_manipulation.mjs`、`tests/games/*.mjs`、`verify_renjiao_refactor.mjs` 都依赖这一点）。

### 1.4 与清单、页面组件的关系

- `src/generated/page-manifest.json` 中每个内容树页记录 `dataModule`（指向 `src/content/pages/<kind>/page-NNN.ts`，苏教版为 `src/content/pages/sujiao/<slug>.ts`）与 `componentModule`；清单不包含 `contentModule`/`headHtml`/`migration` 等迁移期字段。
- `src/pages/<kind>/page-NNN.tsx`（苏教版为 `src/pages/sujiao/<slug>.tsx`）是生成薄壳：`export default createContentPage(page, [runBehavior0, ...])`，其中行为模块 import 顺序必须与 `page.scripts` 中 `kind: "page"` 的 `index` 升序一致。
- `src/content/AGENTS.md`（本文件）由 `README.md` 与根 `AGENTS.md` 引用，移动/改名目录时须同步文档。

## 2. 硬性规则

### 2.1 数据格式与解析约定

- 保留 `export const page` 与首个 `{` / 末尾 `}` 的 JSON 可解析结构（`scripts/lib/page-source.mjs` 通过查找 `export const page` 后首个 `{` 到最后一个 `}` 做 `JSON.parse`）。不要在对象前后插入其他 `{}` 内容。
- 内容树文本保留原空白；节点数组的 `[tag, attrs, children?]` 结构不可改成其他形态。
- 属性值统一为字符串；布尔属性（如 `hidden`）以 `""` 表示存在；`value` 在表单标签上由渲染层转成 `defaultValue`，不要改成 React 受控写法。
- `content` 中的链接/资源路径必须是相对页面目录的英文 ASCII 路径（`../index.html`、`hub.html`、`../assets/xxx.css`、`assets/<slug>/...`）。

### 2.2 行为模块与标记

- **不要删除或改动** `// <<<PAGE_BEHAVIOR_START>>>` 与 `// <<<PAGE_BEHAVIOR_END>>>` 两行标记；不要改包裹文件头部前两行注释（测试/工具按格式读取）。
- 行为代码保持原样语义；修改交互只改两个标记之间的 payload，并确认 `new Function`/测试仍能解析。
- 不要在行为模块或内容模块顶层写 DOM 访问、`window`/`document` 执行语句或副作用；DOM 代码只能位于 `run()` 调用链内。
- 同一页面多个行为模块按 `index` 独立执行，不共享闭包变量；如需跨脚本状态，通过 DOM/全局事件交互。

### 2.3 禁止事项

- 禁止把 `bodyHtml` / `headHtml` 字符串、`dangerouslySetInnerHTML`、`<script>` 标签注入、`eval` 重新引入本目录。
- 禁止手工重排、Prettier 格式化或压缩整个生成文件（会产生无意义 diff 并可能破坏解析/标记）。
- 禁止只改本目录而不更新引用：
  - 改 `sourcePath`/文件名/URL；
  - 改人教版顺序（只改 `src/data/catalog.json`，首页与 React 侧栏共用）；
  - 改拔高/游戏页面链接（需同步大厅行为模块与 `boost-practice-coach.js` 等）。
- 禁止在内容树页中新增中文路径或中文文件名图片。
- 禁止在未同步测试的前提下修改 `id`、页面数量、行为模块数量。
- **版本互不引用**：苏教版内容模块、行为模块不得出现 `renjiao` 标识，不得引用 `assets/renjiao-*`、`pages/renjiao`、`features/`（人教版）或版本映射上下文；样式与共享脚本必须使用 `../assets/sujiao-*.css`、`../assets/sujiao-lesson.js`、`../assets/sujiao-cube-observer.js`。`tests/lessons/content-pages.test.mjs` 的“苏教版……完全独立编写”测试会拦截违规引用。

### 2.4 注释与生成标识

- 内容树页面头部注释由 `scripts/build-content-pages.mjs` 的 `buildPageComment()` 根据 `title`、`description`、`h1/h2` 与行为模块数量生成，格式包含“学习内容：”“页面章节：”“组件职责：”。
- 重跑 `scripts/build-content-pages.mjs` 会按内容模块重建 285 个薄壳（含苏教版 114 个）及注释；不要手改薄壳逻辑（它只做 import + `createContentPage`）。
- 若页面标题/简介/章节标题变化，重跑脚本即可刷新注释；`tests/lessons/content-pages.test.mjs` 只校验注释块存在、含中文且非空。

## 3. 修改流程

### 3.1 修改页面文案 / 结构 / 链接

1. 先读 `src/content/pages/<kind>/page-NNN.ts` 中对应字段（可搜索目标文字）。
2. 只改 JSON 中的文本字符串、属性、节点数组；插入/删除节点时保持元组格式与逗号正确。
3. 涉及 `href`/`src` 时确认目标存在于 `src/generated/page-manifest.json` 的 `outputPath`（或 `catalog.html`），且为英文相对路径。
4. 涉及人教版页面时，确认是否触碰 `scripts/verify_renjiao_refactor.mjs` 中该页的 `requiredTopics`/答案列表；触碰时要么保留主题，要么同步更新断言（保持教学等价，不删有效主题）。
5. 运行快速校验（见 4.1）；改动了 `inlineStyles` 时加做 iPad/手机浏览器检查。

### 3.2 修改页面交互

1. 找到 `page.scripts` 中 `kind: "page"` 的 `index`，打开 `src/content/behaviors/<kind>/<page-stem>-<index>.ts`（苏教版为 `src/content/behaviors/sujiao/<slug>-<index>.ts`）。
2. 只改 `PAGE_BEHAVIOR_START` 与 `PAGE_BEHAVIOR_END` 之间代码；保持 `"use strict"`、事件监听与 DOM id/class 与 `content` 树一致。
3. 若改动影响直接操作验收（`data-direct-manipulation`、`data-*` 操作标记、关键函数名/监听），同步检查 `scripts/verify_direct_manipulation.mjs` 中该页 `contracts` 列表（内容树页以还原 HTML 字符串匹配）；若改游戏核心，运行 `npm run test:games`。
4. 运行 `npm run test:content`（及对应游戏断言）并用浏览器手工操作验证。

### 3.3 重新生成薄组件与注释

```bash
export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$PATH"
node scripts/build-content-pages.mjs
```

- 脚本按 `page-manifest.json` 的 `dataModule` 重建**所有** 285 个内容树页面（含苏教版 114 个）的 `createContentPage` 薄组件与头部中文注释。
- 该脚本不会改动 23 个手写页面（它们没有 `dataModule`，其中苏教版 13 个）。
- 不要用它修改行为代码或内容树数据。

### 3.4 新增内容树页面

1. 按英文 slug 创建 `src/content/pages/<kind>/page-NNN.ts`（`ContentPageDefinition`）与 `src/content/behaviors/<kind>/page-NNN-N.ts`（如有交互）；苏教版文件名用目录 slug：`src/content/pages/sujiao/<slug>.ts` 与 `src/content/behaviors/sujiao/<slug>-N.ts`，`id` 为 `sujiao/<slug>`、`sourcePath` 为 `sujiao/<slug>.html`。
2. 在 `src/generated/page-manifest.json` 增加/更新条目：`id`、`kind`、`sourcePath`、`outputPath`（英文 slug）、`title`、`description`、`componentModule`（`src/pages/<kind>/page-NNN.tsx` 或 `src/pages/sujiao/<slug>.tsx`）、`dataModule`。
3. 生成薄组件：运行 `node scripts/build-content-pages.mjs` 自动按 `dataModule` 写出薄组件与头部注释（等价模板如下）：
   ```tsx
   import { createContentPage } from "../../components/content/createContentPage";
   import { page } from "../../content/pages/<kind>/page-NNN";
   import { run as runBehavior0 } from "../../content/behaviors/<kind>/page-NNN-0";
   export default createContentPage(page, [runBehavior0]);
   ```
4. 人教版页面需同时更新 `src/data/catalog.json`（侧栏与首页自动读取）；苏教版页面更新 `src/data/catalog-sujiao.json`（只写苏教版自身字段，不写 `sourceId` / `headline` 映射）；拔高/游戏页面更新对应大厅行为模块与陪练键。同步更新 `verify_*` 与测试计数（310/285/345/349 等硬约束）。

### 3.5 重命名 / 移动页面

- 见根 `AGENTS.md` 5.1 与 6.4/6.5；本目录侧需同步：`page.sourcePath`、`content` 内链、薄壳 import 路径（如文件名变了）、清单 `sourcePath`/`outputPath`/`dataModule`。批量替换后务必搜索残留旧文件名并跑全量 `npm run check`。

## 4. 校验

### 4.1 快速校验

```bash
export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$PATH"
npm run typecheck
node --test tests/lessons/content-pages.test.mjs
npm run test:content
```

### 4.2 全量校验

```bash
npm run check
```

包含：依赖锁定 → 类型检查 → 50 条 React 测试 → 93 页 279 题内容回归 → 93 页直接操作契约 → 16 组游戏断言 → 生产构建 → `dist/` 产物校验（目录/英文 URL/ASCII 路径/资源引用）。

### 4.3 测试如何读取本目录

- `scripts/lib/page-source.mjs`：
  - `readPageSource(sourcePath)`：按清单查找 `dataModule`，
  - `serializeContentNodes(content)`：把内容树还原为 HTML（供答案顺序、`requiredTopics`、`data-direct-manipulation` 标记匹配）；
  - `readInlineBehaviorSource(pageId, index)`：从行为模块提取标记之间的原始脚本代码（供 `inlineScripts()`、游戏 ported 测试与 `new Function` 语法校验）；
  - `resolvePageAsset(sourcePath, reference)`：按页面相对路径检查资源存在；`catalog.html` 特判映射到 `src/catalog-entry.html`。
- 因此内容树的属性顺序、`class`/`data-answer` 等属性名、链接路径和脚本 marker 都是契约的一部分。

## 5. 已知特例

### 5.1 多行为模块页面

- 人教版共有 26 个页面有 2 个内联脚本，对应 `-0.ts`、`-1.ts` 两个行为模块：`page-007`、`008`、`029`、`031`、`034`、`035`、`039`、`040`、`041`、`043`、`044`、`045`、`047`、`048`、`049`、`050`、`057`、`060`、`061`、`064`、`065`、`073`、`077`、`078`、`079`、`082`；拔高区 `boost/page-063` 也有 2 个。苏教版 114 个内容树页中有 34 页有 2 个行为模块（共 148 个，命名 `sujiao/<slug>-0.ts`、`sujiao/<slug>-1.ts`）。
- 薄壳 import 顺序按 `index` 升序；`page.scripts` 中共享脚本插入位置决定执行顺序（例如人教版为 inline → `assets/renjiao-lesson.js` → inline；课程侧栏由 `ContentLessonPage` 统一挂载 React `CourseSidebar`，不在 `scripts` 中），不要随意合并或重排。

### 5.2 无行为模块 / 仅共享脚本

- `games/page-008`（`games/folding-nets.html`）只有 `{ kind: "shared", src: "fold-game.bundle.js?v=7", shared: "games/fold-game.bundle.js?v=7" }`，薄壳为 `createContentPage(page)`，没有行为模块。
- 共享脚本共有 6 个合法值（人教版 `assets/renjiao-lesson.js`、`assets/renjiao-cube-observer.js`；苏教版 `assets/sujiao-lesson.js`、`assets/sujiao-cube-observer.js`；`assets/boost-practice-coach.js`、`games/fold-game.bundle.js`，可带 `?v=` 查询串）；新增共享脚本须同时更新 `src/components/content/shared-scripts.ts` 与 `tests/lessons/content-pages.test.mjs` 的 `ALLOWED_SHARED`。

### 5.3 文件名耦合

- `src/static/site/assets/boost-practice-coach.js` 的 `clues` 以 `boost/<slug>.html` 文件名为键，重命名拔高页面 URL 必须同步该文件 76 个键。
- 拔高大厅主题链接映射在 `src/content/behaviors/boost/page-001-0.ts`；游戏大厅链接映射在 `src/content/behaviors/games/page-003-0.ts`。
- 人教版目录只在 `src/data/catalog.json` 维护；9 个手写页与 84 个内容树页的课程侧栏都复用 React `CourseSidebar`（内容树页由 `ContentLessonPage` 按 `renjiao/<id>.html` 自动挂载），不再有独立的侧栏脚本或重复目录数据。

### 5.4 图片路径模板

- `boost/counting-segments-and-shapes.html` 的 `behaviors/boost/page-062-0.ts` 动态生成 `assets/counting-segments-and-shapes/counting-segments-and-shapes-p190.jpg`～`p196.jpg` 共 7 张图，位于 `src/static/site/boost/assets/counting-segments-and-shapes/`（目前仅保留这 1 个目录 7 张图）；改 slug/图片前缀时同步该模板与目录。

### 5.5 手写页面边界

- 以下 23 页没有 `dataModule`，**不在本目录内**，不要用本目录流程修改：
  - 人教版：`page-001`、`page-002`、`page-003`、`page-004`、`page-005`、`page-006`、`page-018`、`page-030`、`page-051`
  - 拔高区：`page-026`（和差问题）
  - 苏教版（13 页）：`sj-num-1to5`、`sj-num-6to10`、`sj-num-6to10-2`、`sj-carry-add`、`sj-num-11to20`、`sj-carry-add-2`、`sj-sub-borrow`、`sj-num-100`、`sj-num-100-2`、`sj-addsub-100`、`sj-addsub-100-2`、`sj-addsub-100b`、`sj-frac-intro`
- 人教版与拔高手写页的模型/Hook/实验台在 `src/features/**`，苏教版手写页在 `src/features/sujiao/**`；测试在 `tests/lessons/*.test.mjs`，人教版直接操作契约在 `scripts/verify_direct_manipulation.mjs` 的 `reactSources`。

## 6. 相关文件

- 根协作指南：[`../../AGENTS.md`](../../AGENTS.md)
- 项目说明：[`../../README.md`](../../README.md)
- 类型定义：`src/types/content.ts`
- 公共运行时：`src/components/content/{ContentLessonPage.tsx,ContentNodes.tsx,props.ts,createContentPage.tsx,shared-scripts.ts,content-page.css}`
- 清单与读取工具：`src/generated/page-manifest.json`、`scripts/lib/page-source.mjs`
- 批量迁移脚本：`scripts/build-content-pages.mjs`
- 测试：`tests/lessons/content-pages.test.mjs`、`tests/games/verify_*.mjs`
