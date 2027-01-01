# AGENTS.md — math-viz 工程协作指南

## 1. 文件定位与阅读顺序

### 1.1 适用范围

本文件面向所有在本仓库工作的 AI 编程代理与人类协作者，约束范围覆盖根目录全部源码、脚本、测试、静态资源与文档。开始任何改动前先读完本文件；修改 `src/content/**` 前还必须阅读 [`src/content/AGENTS.md`](src/content/AGENTS.md)。

### 1.2 推荐阅读顺序

1. 本文件（工程约束与修改流程）
2. [`README.md`](README.md)（项目定位、内容体系、最新状态）
3. [`src/content/AGENTS.md`](src/content/AGENTS.md)（内容树与行为模块专项规则）
4. [`docs/frontend-architecture.md`](docs/frontend-architecture.md)（目录约定、URL 方案、生成链路、响应式约束）
5. 涉及具体页面时：对应 `src/pages/**`、`src/content/**` 或 `src/features/**` 源码

### 1.3 核心事实速览（2027-01-01）

| 项目 | 现状 |
| --- | --- |
| 页面总数 | 1006（人教版课程 94、苏教版课程 128、北京版 1–6 年级 110、沪教版 1–5 年级 72、北师大版 1–6 年级 110、青岛版 1–6 年级 111、青岛版（五四制）1–5 年级 94、西南大学版 1–6 年级 90、冀教版 1–6 年级 82、独立目录页 9、在线试卷页 9、知识点思维导图页 9、拔高区 77=大厅+76 专题、游戏区 11） |
| React 化 | 1006 / 1006，全部是 `src/pages/**` 下的 React 组件 |
| 手写原生 React 页 | 721 页：人教版 `renjiao/page-001`～`006`、`018`、`030`、`051`、`094`；苏教版 `sujiao/` 14 页；北京版 1–6 年级 `beijing/*.tsx` 110 页 + 沪教版 1–5 年级 `shanghai/*.tsx` 72 页 + 北师大版 1–6 年级 `beishida/*.tsx` 110 页 + 青岛版 1–6 年级 `qingdao/*.tsx` 111 页 + 青岛版（五四制）1–5 年级 `qingdao54/*.tsx` 94 页（`createPilotLessonPage` 薄壳）；`boost/page-026`；独立目录页 `catalog/{renjiao,sujiao,beijing,shanghai,beishida,qingdao}`（`kind: catalog`）；在线试卷页 `exam/{renjiao,sujiao,beijing,shanghai,beishida,qingdao}`（`kind: exam`）；知识点思维导图页 `mindmap/{renjiao,sujiao,beijing,shanghai,beishida,qingdao}`（`kind: mindmap`，薄壳挂载共享 `MindMapPage`） |
| 结构化内容树页 | 285 页：人教版 84、苏教版 114、拔高 76（含大厅）、游戏 11 |
| 内容 / 行为模块 | 285 个 `ContentPageDefinition` 数据模块、345 个行为模块（`run()`）：renjiao 84/110、sujiao 114/148、boost 76/77、games 11/10 |
| 教材版本 | 人教版（`catalog.json`，94）/ 苏教版 2024 审定版（`catalog-sujiao.json`，128）/ 北京版 2024 新教材 1–6 年级（`catalog-beijing.json`，110）/ 沪教版五四制 2024 新教材 1–5 年级（`catalog-shanghai.json`，72）/ 北师大版 110 / 青岛版 111 / 青岛版（五四制）94 / 西南大学版 90 / 冀教版 82；首页 `#/`、`#/sujiao`、`#/beijing`、`#/shanghai`、`#/beishida`、`#/qingdao`、`#/qingdao54`、`#/xinan`、`#/jijiao`；独立目录页 `<edition>/catalog.html` 各 1 个；沪教版小学按五四制只做 1–5 年级 10 册，不设六年级 |
| 主题 | dark / light 双主题，**默认 dark**；首页导航条右上角开关，`src/theme.ts` + `ThemeProvider.tsx` 管理，存储键 `math-viz:theme` + Cookie `math-viz-theme`（localStorage 失效时首屏回退）；仅作用于首页应用（目录页与实验台） |
| 电视遥控器 | `src/tv-remote.ts` / `tv-remote.css`，由 `main.tsx` 与 `page-runtime.tsx` 各自调用 `initTvRemote()`；TV 模式（`?tv=1` / TV UA / 遥控器键码）下启用方向键空间导航、屏幕数字键盘与滑杆调节；未启用时不影响桌面键盘行为 |
| 三维引擎 / 模型资产 | 运行时 `ice3@0.2.5`（实验台 `SpatialCube` 程序化几何）；需要制作 3D 模型资产时使用自研 [ICE3 Studio](https://github.com/ice-3d/ice3-studio) 建模并导出 Prepared GLB / Runtime Tileset |
| 公共运行时 | `src/components/content/`（`ContentNodes`、`ContentLessonPage`、`createContentPage`、`props.ts`、`shared-scripts.ts`、`content-page.css`） |
| 客户端状态与全站搜索 | `src/storage/client-store.ts`（IndexedDB `math-viz-client`：activity / searchHistory / searchEntries / searchPostings / meta；localStorage 镜像；Cookie `math-viz-theme` 与 `math-viz-edition`）；`src/data/search-engine.ts`（分词 + 倒排 + 排序）；构建脚本 `scripts/build-search-index.mjs` 生成 979 条 `search-index.json`；首页 `CatalogPage` 全站搜索面板 + 最近搜索/最近看过；`rememberLesson` 写入 activity 与最近版本 Cookie |
| 单元综合练习 | 891 个课程详情页/试点课程页每页 6 屏 × 6 题 = 36 题（基础巩固 3 屏 / 变式提升 2 屏 / 综合应用 1 屏，九版合计 32,076 题）排在数学小史之后；组件 `UnitPracticeSection` + `src/data/practice/`（`specs.ts` 891 个单元配方、`generators-*.ts` 40 类生成器、`index.ts` 确定性生成与缓存），单元测试 `tests/lessons/unit-practice.test.mjs` |
| 期中 / 期末在线试卷 | 9 页（`<edition>/exam.html`）承载九版共 104 册 840 套试卷：期中/期末 208 套（人教/苏教/北师大版/青岛版/西南大学版/冀教版各 12 册、北京版 1–6 年级 12 册、沪教版 1–5 年级 10 册；每册期中、期末各 1 套，六大题 32 小题 100 分、60/80/90 分钟）+ 单元测试卷 632 套（青岛版 12 册 108 个单元 + 北师大版 12 册 107 个单元 + 北京版 12 册 96 个单元 + 沪教版 10 册 69 个单元 + 西南大学版 12 册 88 个单元 + 冀教版 12 册 74 个单元各 1 套，四大题 20 小题每题 5 分 100 分、40/45/50 分钟，ID `<edition>-g<1-6>-<shang|xia>-u<单元序号>`，`exams.ts` 的 `buildUnitExam` 优先本单元练习配方、不足时从本册已学单元补充）；组件 `ExamPaperPage` + `src/data/practice/exam-scopes.ts` / `exams.ts` / `exam-grade.ts`；支持在线作答、计时、自动阅卷、逐题解析、重做与 `localStorage` 最好成绩（`math-viz:exam-best`）；入口在首页学习入口卡片与各版目录页每册标题行（`.cd-volume-head` 内紧随 `.cd-volume-map`「本册思维导图」之后的 `.cd-exam-vol`：期中/期末 `.cd-exam-link`，青岛版/北师大版/北京版/沪教版另有 `.cd-unit-links` 单元测试胶囊），原独立 `.cd-exams` 区块已移除；测试 `tests/lessons/exam-papers.test.mjs` + 浏览器 `suite_exams.py` / `suite_pilot.py`；**各地区真题库**（`regional-papers.ts`，100 套 2025—2026/2026—2027 学年 2024 新教材地区卷，含地区/年份/原卷标题/来源链接）在每版试卷页底部由 `RegionalPaperBank` 展示，可按年份/地市/年级/期中期末筛选，点击生成同范围 32 题仿真训练卷（`getRegionalExamPaper`） |
| 多版本试点课程 | 669 页（冀教版 82 + 西南大学版 90 + 青岛版 111 + 青岛版（五四制）94 + 北师大版 110 + 北京版 1–6 年级 110 + 沪教版 1–5 年级 72，手写 React 页 `createPilotLessonPage` 薄壳 + `PilotLessonPage` / `PilotLabs` / `PilotLabsAdvanced` 共享组件与 `PilotLessonPage.css`）；数据 `src/data/pilot-lessons.ts`（`PILOT_LESSONS_BASE` 北京版一年级 16 + 沪教版一年级 13）、`src/data/pilot-lessons-beijing.ts`（94 页）、`src/data/pilot-lessons-shanghai.ts`（59 页）与 `src/data/pilot-lessons-beishida.ts`（北师大版 1–6 年级 12 册 110 页），含课头/实验小节/三关题源/页脚记忆语；`PilotLabs` 9 类基础舞台 + `PilotLabsAdvanced` 13 类高级舞台（新增 `algebra letter/balance`、`ratio split`、`solid cylinder/cone`）；每页 3 张 `.challenge-card` + `UnitPracticeSection` 3 屏 + `CoursePager`；目录页 `beishida/catalog.html`、`beijing/catalog.html`、`shanghai/catalog.html`；测试 `tests/lessons/pilot-editions.test.mjs` + 浏览器 `suite_pilot.py` |
| URL 方案 | 全英文 slug：`renjiao/<catalog-id>.html`、`sujiao/<slug>.html`、`beijing/<slug>.html`、`shanghai/<slug>.html`、`boost/<english-topic>.html`、`games/<english-game>.html`、`<edition>/catalog.html`、`<edition>/exam.html`（`?paper=<edition>-g<1-6>-<shang\|xia>-<mid\|final>`；北京版/沪教版另有 `-u<单元序号>` 单元测试卷直链）、`catalog.html`、`index.html` |
| 配色系统 | 「晨光纸墨」浅色（纸底 `#f6f2e9` / 墨蓝 `#1d3245` / 海蓝 `#2e63c4` / 陶土橙 `#b34823`）+「夜墨」深色（画布 `#121821` / 表面 `#1a222e` / 墨白 `#e9eef6` / 低饱和强调 `#8aabf5`·`#f69176`·`#5fd0aa`）；令牌集中在 `app.css`、`course-dark.css`、`CourseCatalogPage.css`、`ExamPaperPage.css`、`renjiao/sujiao-lesson.css`、`LessonLayout.css` / `SujiaoLessonLayout.css`，`theme.ts` / `theme-boot.js` / `webpack.config.cjs` 同步 `theme-color`；守卫 `tests/lessons/palette.test.mjs`（令牌一致 + WCAG AA/AAA），浏览器 `suite_audits.py` 深/浅双主题对比度门禁 |
| 知识点思维导图 | 9 页（`<edition>/mindmap.html`）：`src/data/mindmap.ts` 按九版目录生成 104 册 / 891 个知识点（每叶 `{id,title,action,desc,href}`），`layoutMindMap()` 确定性布局（奇右偶左、贝塞尔连线、折叠重排）、`wrapMindMapText()` 两行均衡折行；页面 `MindMapPage.tsx/.css` 支持 `?book=g<1-6>-<shang\|xia>`、单元折叠（点击 / Enter / Space）、折叠/展开全部、导图视图与目录大纲视图（≤1023px 默认大纲）、打印；入口在首页学习入口卡片（`.desk-map-link`）、目录页每个年级标题栏的 `.cd-grade-map` 胶囊（「X年级思维导图 →」，指向该年级上册导图，页内可切换上/下册）与每册标题行的 `.cd-volume-map` 胶囊（「本册思维导图」，指向该册；旧全站快捷入口 `.cd-map-shortcut` 已移除）；守卫 `tests/lessons/mindmap.test.mjs` + `suite_mindmap.py` |
| 全站设计基础层 | `src/styles/design-base.css`（`main.tsx` / `page-runtime.tsx` 入口引入）：`--focus-ring` 焦点环变量、`:focus-visible` 3px 实色轮廓、`overflow-x: clip` 兜底、标题折行平衡、数字等宽与 `prefers-reduced-motion` 全局兜底；样式改动须保持深浅主题对比度与 360 视口 0 越界 |
| 统计 | Google Analytics 4（测量 ID `G-JKXQ80HN01`）：`webpack.config.cjs` 定义 `GA_MEASUREMENT_ID`，首页模板通过 `HtmlWebpackPlugin` 参数注入，其余 1006 个生成页由 `PageManifestPlugin` 统一在 `<head>` 注入 `gtag/js` + `config`；旧 404 的 `GTM-NFJ6X8L2` 已移除，`verify-pages-build.mjs` 与 `content-pages.test.mjs` 白名单仅放行 GA4 脚本 |
| 校验入口 | `npm run check`（61 条 React 测试 + 93 页/279 题 + 93 页直接操作契约 + 16 组游戏断言 + 构建 + 产物校验）；浏览器全量回归 9 组 31,435 条断言 |

## 2. 工具链与命令

### 2.1 版本锁定与 shell 注意

- Node.js 必须为 `24.22.1`，npm 必须为 `11.19.1`（`.nvmrc`、`.npmrc`、`package-lock.json`、`package.json#engines`、`packageManager` 已锁定）。
- 依赖只能用精确版本（`save-exact=true`），不要写 `^`、`~`、`latest`。
- 若当前 shell 的 `node -v` 不是 `v24.22.1`（常见为代理环境自带的 v22），执行命令前先切换：

```bash
export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$PATH"
node -v && npm -v   # v24.22.1 / 11.19.1
```

- 锁定检查失败时先核对版本，不要绕过 `check:deps` 或改 `.npmrc`。

### 2.2 命令清单

| 命令 | 用途 | 何时必须运行 |
| --- | --- | --- |
| `npm ci` | 按 lockfile 安装依赖 | 首次或依赖/Node 变更后 |
| `npm start` | 开发服务器（热更新，写 `dist/`，`:4173`） | 交互调试 |
| `npm run watch` | 持续生产构建写 `dist/` | 生成可发布产物 |
| `npm run build` | 单次生产构建（自动执行 `prebuild` → `build:dark`） | 检查构建/产物前 |
| `npm run build:dark` | 生成课程页共享深色样式与共享变量表 | 改共享课程 CSS 后 |
| `npm run version:bump -- <patch\|minor\|major\|x.y.z>` | 按 SemVer 更新 `package.json` 并同步 `package-lock.json`（可加 `--dry-run`） | 发布/里程碑节点 |
| `npm run typecheck` | `tsc --noEmit` | 任何 TS/TSX 改动 |
| `npm run test:react` | `tests/lessons/*.test.mjs`（14 文件 61 条） | 模型/内容/路径/版本/练习配方/试卷/配色令牌/试点版/思维导图改动 |
| `npm run test:content` | 93 页 279 题内容回归 + 93 页直接操作契约 | 页面/内容/行为/校验脚本改动 |
| `npm run test:games` | 16 组游戏断言 | 游戏行为/游戏断言改动 |
| `npm run verify:pages` | 校验 `dist/` 结构、URL、资源、ASCII 路径 | 构建后或改路径/静态资源后 |
| `npm run check` | 以上全部串联 | **提交前必须全绿** |
| `npm run check:deps` | 依赖与版本锁定检查 | 改依赖或 `package.json` 后 |

### 2.3 完成定义（DoD）

1. `npm run check` 全绿；不得跳过任何子项或用修改校验脚本的方式掩盖失败。
2. 改动了页面渲染/样式/响应式时：另做浏览器检查（桌面 + iPad 竖/横屏 + 390 手机），无控制台错误、无页面横向溢出、无侧栏按钮遮挡。
3. 改动了内容/题目/顺序时：`test:react`、`test:content`（及涉及游戏时的 `test:games`）同步通过。
4. 改动了文档所述事实（页面数、测试数、断点、URL）时：同步更新 `README.md`、`AGENTS.md`、`docs/frontend-architecture.md`。

## 3. 目录与职责地图

### 3.1 顶层

- `src/`：全部源码；`dist/` 是 webpack 生成物，**禁止手工编辑**。
- `scripts/`：依赖检查、内容/直接操作/产物断言、迁移与测试运行脚本。
- `tests/lessons/`：React 课程模型与迁移守卫测试；`tests/games/`：16 组游戏数学断言。
- `docs/`：前端架构文档 `docs/frontend-architecture.md`；`AGENTS.md`、`README.md`：协作入口与项目说明。

### 3.2 `src/` 结构

```text
src/
  App.tsx / main.tsx           新应用（首页落地页 + #/lab 实验台）
  page-runtime.tsx           1006 页按 #root[data-page-id] 懒加载的 React 入口
  components/
    content/                   内容树运行时（ContentNodes / ContentLessonPage / createContentPage / props / shared-scripts / content-page.css）
    lesson/                    共享课程组件（LessonLayout / SujiaoLessonLayout / CourseCatalogPage / CoursePager / ExamPaperPage / MindMapPage / LabWorkbench / QuizDeck / QuizVisual / RangeControl + CSS）
    AppHeader / CatalogPage / LabPage / InteractiveBarChart / SpatialCube
  features/                    人教版手写实验：counting、place-value、ten-strategy、fractions、algebra
  features/sujiao/             苏教版独立手写特性库副本：counting、place-value、ten-strategy、fractions
  content/
    AGENTS.md                  本目录专项规则
    pages/{renjiao,boost,games}/  171 个 ContentPageDefinition 数据模块（page-NNN.ts）
    pages/sujiao/                 114 个苏教版独立内容树数据模块（<slug>.ts）
    behaviors/{renjiao,boost,games}/ 197 个行为模块（page-NNN-N.ts，导出 run()）
    behaviors/sujiao/             148 个苏教版独立行为模块（<slug>-N.ts，导出 run()）
  data/catalog.json            93 个人教版知识点目录（顺序即学习顺序）
  generated/page-manifest.json  1006 页构建清单
  pages/{renjiao,boost,games}/ 181 个人教版/拔高/游戏页面（93+77+11；171 薄壳 + 10 手写）
  pages/sujiao/              127 个苏教版独立页面（114 个内容树薄壳 + 13 个手写页）
  pages/beishida/            110 个北师大版试点课程页（createPilotLessonPage 薄壳）
  pages/mindmap/             5 个知识点思维导图薄壳（renjiao / sujiao / beijing / shanghai / beishida）
  static/site/
    assets/                    人教版 renjiao-* 与苏教版 sujiao-* 两套独立 CSS/共享脚本，以及 boost-practice-coach.js 等
    boost/assets/<slug>/      7 张英文命名原页校对图（1 个主题目录）
    games/                     游戏脚本、样式与贴图（fold-game.bundle.js、sokoban-game.css 等）
  styles/app.css               新应用样式与响应式断点
  types/                       content.ts / assets.d.ts
```

### 3.3 页面 URL 与产物

| 类型 | URL / 位置 | 备注 |
| --- | --- | --- |
| 首页 | `dist/index.html` | `CatalogPage` + `LabPage`（hash `#/lab`） |
| 总目录入口 | `dist/catalog.html` | 由 `src/catalog-entry.html` 复制，默认跳转 `sujiao/catalog.html`（保留 `?q=` 查询串） |
| 人教版 | `dist/renjiao/<catalog-id>.html` | id 与 `src/data/catalog.json` 一一对应 |
| 拔高区 | `dist/boost/<english-slug>.html` | 大厅 `boost/hub.html` |
| 游戏区 | `dist/games/<english-slug>.html` | 大厅 `games/hub.html` |
| 静态资源 | `dist/assets/`、`dist/boost/assets/`、`dist/games/` | 英文路径，全部 ASCII |

## 4. 架构约束

### 4.1 两条页面路线

1. **手写原生 React 页（23 页）**：`src/features/<domain>/`（人教版）与 `src/features/sujiao/<domain>/`（苏教版）中“纯函数模型 + Hook + 实验台组件”，页面组件组合 `CourseLessonLayout`（人教版）或 `SujiaoCourseLessonLayout`（苏教版）、`LessonSection`、`QuizDeck`、`LabWorkbench` 等共享组件。
2. **结构化内容树页（285 页）**：数据模块（`ContentPageDefinition`）+ 行为模块（`run()`）+ `createContentPage(page, [run...])` 薄壳。内容树由 `ContentNodes` 递归渲染成 React 元素，不拼接 HTML 字符串。
3. **版本独立原则**：苏教版 128 页全部独立编写（`pages/sujiao`、`content/pages/sujiao`、`content/behaviors/sujiao`、`features/sujiao`、`assets/sujiao-*`、`SujiaoLessonLayout`），不得引用 `renjiao` 的页面、内容、行为、特性或样式，也不得使用版本映射上下文；`content-pages.test.mjs` 会拦截跨版本引用。

### 4.2 内容树运行时关键行为

- `ContentLessonPage` 渲染 `styleLinks`（`<link rel="stylesheet">`）与 `inlineStyles`（`<style>` 文本），挂载时用 `useLayoutEffect` 按 `page.scripts` 顺序执行共享脚本与页面行为函数（同一页面只执行一次；`page-runtime` 不使用 `StrictMode`）。
- `shared-scripts.ts` 通过 `?raw` 内联 6 个共享脚本（人教版 `assets/renjiao-lesson.js`、`assets/renjiao-cube-observer.js`；苏教版 `assets/sujiao-lesson.js`、`assets/sujiao-cube-observer.js`；`assets/boost-practice-coach.js`、`games/fold-game.bundle.js`），key 查找会去掉查询串（如 `games/fold-game.bundle.js?v=7` → `games/fold-game.bundle.js`）。
- `props.ts` 把旧 HTML 属性映射为 React props：`class/for/tabindex/inputmode` 等；SVG 驼峰属性；内联 `style` 字符串转 style 对象；表单 `value/checked` 转 `defaultValue/defaultChecked`；表格结构标签间的空白文本节点会被过滤。
- 苏教版交互增强：`assets/sujiao-lesson.js` 的 `SujiaoLesson.enableDragPlace()` 为既有点击流程增加拖拽投放（Pointer Events，点击仍可用），页面行为模块只追加绑定调用、不改页面数据与章节顺序；`sujiao-lesson.css` 提供拖影/落点高亮/成功弹跳与 `touch-action:none`。
- 物品与砝码插画（苏教/人教各自独立副本）：`SujiaoLesson.objectIcon()` / `RenjiaoLesson.objectIcon()` 提供 apple / milk / rice / watermelon / coin / child 六类 SVG，页面标签与插画必须一一对应（不再用 🍚/🥛 等易混 emoji）；砝码为带提钮 SVG + `.weight-label`；`sj-gram-kg-0/-1.ts` 分别负责重量估计卡片与天平物品/砝码渲染。砝码标签 `.weight-label` 固定为深墨字 + 奶油色标签牌（颜色写在标签内联 style，避免被深色编译器翻成浅色），砝码样式统一在 `measurement.css` 末尾维护，禁止再引入会被深色编译成深色底/浅色字的旧圆形砝码规则；真实天平 SVG 秤盘半径 78、悬挂点 86/514（杠杆臂 214），`.balance-pan` 用 `flex-wrap:wrap-reverse` 从盘底起排、盘内砝码 38/37/35px 且 `margin-top:-12px` 让换行行贴合叠放，禁止把未换行的大砝码向上顶到链条/横梁区域；奶瓶用奶滴图形、不用微缩文字，米袋“米”字字号 ≥14。行为模块生成的 SVG 文字遵循同一原则：落在固定浅色插画/节点上的文字用内联 style 固定深墨色（`clock.html`/`time-second` 钟面、路径树、一笔画、展开图）；落在随主题变色舞台上的文字用 class 配合 `color + fill: currentColor`，交给深色编译器生成覆盖（图形的组合与分割、周期问题、正反比例问题）。
- 苏教版三上富媒体交互：ICE3 三维观察器位于 `src/features/sujiao/cube-observer/cube-observer-ice3.ts`（`sj-observe-2` 行为模块 `try/catch` 回退到 `sujiao-cube-observer.js`）；动态 SVG 导引层（`.motion-guide`、`.time-dial`）与 Canvas 条形统计图（`.tally-chart`）均由行为模块追加并在样式文件里使用主题变量。保持页面数据/题目/顺序不变。
- 新增共享能力（而非逐页重复代码）优先放到 `src/components/content/`、`src/components/lesson/` 或 `content-page.css`。例如：独立课程目录页复用 `CourseCatalogPage`，详情页底部导航复用 `CoursePager`；手写实验台与分数条实验台共用 `LabWorkbench` 系列组件；三关、小图、滑杆、凑十/破十展示部件都已抽成公共组件。

### 4.3 页面生成链路

1. `src/generated/page-manifest.json` 是 1006 页唯一清单，记录 `id`、`kind`（`renjiao`/`sujiao`/`beijing`/`shanghai`/`beishida`/`boost`/`games`/`catalog`/`exam`/`mindmap`）、`sourcePath`、`outputPath`、`title`、`description`、`componentModule`，内容树页另有 `dataModule`；苏教版内容树条目直接指向 `src/content/pages/sujiao/<slug>.ts`，13 个苏教版手写页没有 `dataModule`。
2. `webpack.config.cjs` 的 `PageManifestPlugin` 为每页生成 HTML 外壳（`#root[data-page-id]` + 相对路径 `page-runtime`）；`CopyWebpackPlugin` 复制 `src/static/site/` 并把 `src/catalog-entry.html` 复制为 `catalog.html`。
3. `page-runtime.tsx` 按页面 ID 懒加载 `src/pages/<kind>/page-xxx.tsx`（苏教版为 `src/pages/sujiao/<slug>.tsx`，目录页为 `src/pages/catalog/<edition>.tsx`，试卷页为 `src/pages/exam/<edition>.tsx`，思维导图页为 `src/pages/mindmap/<edition>.tsx`），每页一个异步 chunk（共 1006 个）。

### 4.4 三维渲染与 3D 模型资产（ICE3 / ICE3 Studio）

- 页面三维渲染统一使用自研 **ICE3 引擎**（npm 包 `ice3`，当前精确版本 `0.2.5`，WebGL2 运行时）；现有实验台 `src/components/SpatialCube.tsx` 用 `ICEIndexedGeometry` + `ICEBasicMaterial` + `ICENode.setLocalMatrix` 程序化拼出六面彩色正方体，不依赖外部模型文件。运行时加载已有 GLB / Tileset 使用 `ice3` 的 `ICEAssetLoader` / `ICETilesetLoader`，API 以 `ice3` 包 README 与 [ice3-engine](https://github.com/ice-3d/ice3-engine#readme) 为准。
- **如果某些内容需要制作 3D 模型资产**（参数化几何难以表达的模型、带贴图/材质的实体、较大场景等），使用我们自己的 **[ICE3 Studio](https://github.com/ice-3d/ice3-studio)**：本地优先的 AI Native 工业 3D 建模工具（Node.js 24 / npm 11 / Rust 1.9x；`npm run dev` 启动 Viewer，`npm run verify` 跑全量门禁），流程是「意图 → Agent 查询/提案 → ChangeSet → 人审阅 + 微调 → 人工批准 → 新 revision」，AI 只提交建模提案，不能跳过校验或自行提交。
- 资产接入链路：在 Studio 中建模或导入源资产（glTF/GLB、OBJ/MTL、FBX、USD、STEP、IFC、JT 等）→ `validate` 校验 → 用 `studio-cli` 的 `export tileset` / `partition` 导出 Prepared GLB 或带 LOD 的 Runtime Tileset（含 `bindings.json`，`--asset-id` 必须与消费方一致）→ 把导出的资产放进 `src/static/site/assets/models/<name>/` 这类英文 ASCII 目录，由 `ice3` 运行时加载。不要只拷贝旧 GLB 或旧贴图；重新生成工程后必须重新执行 `export tileset`。
- 约束：3D 资产必须纯静态（产物与运行时无外部网络请求），路径遵循 5.1 的英文 ASCII 约定；新增三维内容后要对 dark / light 主题、鼠标 / 触控（含双指缩放）与电视遥控器交互做回归；Studio 的完整能力清单与 CLI 参数以 Studio 仓库 `docs/reference/` 为准。

## 5. 编码规范

### 5.1 英文路径与 slug

- 目录、文件名、URL、静态资源名只允许英文小写字母、数字、连字符/下划线/点；禁止中文路径与拼音式 URL（新增页面用语义英文 slug）。
- 新增/重命名页面必须同步：`page-manifest.json`、`src/data/catalog.json`（人教版，首页与侧栏共用）、`src/content/pages` 的 `sourcePath` 与链接、大厅脚本、`boost-practice-coach.js` 键、`verify_renjiao_refactor.mjs` / `verify_direct_manipulation.mjs` 的 `file` 路径、`tests/games` 的 `readPageSource` 路径等。
- `tests/lessons/content-pages.test.mjs` 与 `verify:pages` 会拒绝非英文 slug / 非 ASCII 产物路径。

### 5.2 React 组件与注释

- 所有 `.tsx` 文件头部**必须**有中文注释块 `/** ... */`，写明主要功能或学习内容；共 349 个文件由测试守卫（数量变化需同步更新测试断言）。
- **主题（dark / light）**：默认 `dark`，由 `src/theme.ts`（`DEFAULT_THEME`、`THEME_COLORS` 深色 `#121821` / 浅色 `#1d3245`、键 `math-viz:theme`、`applyTheme`）与 `src/components/ThemeProvider.tsx` 管理；首页应用与 1006 个页面（含目录页、在线试卷页、思维导图页与试点课程页）共享同一主题偏好与「晨光纸墨 / 夜墨」令牌（`course-dark.css` 为深色人工调校层，`theme-boot.js` / `index.html` / `webpack.config.cjs` 同步 `theme-color`）。`src/styles/app.css` 中新增颜色必须走 CSS 变量或同时提供 `:root[data-theme="dark"]` 覆盖；深色下主按钮/选中菜单项文字由 AntD `colorTextLightSolid` 保证对比度；画布组件（ECharts / ICE3）需读取 `useTheme()` 按模式取色。`src/index.html` 头部内联脚本负责首屏绘制前写入 `<html data-theme>`，不要在别处再建主题存储键。
- **电视遥控器增强**：`src/tv-remote.ts`（随 `src/tv-remote.css`）在 1006 个页面与首页应用都通过 `initTvRemote()` 接入，样式由脚本自带，且只在 `html[data-tv-mode="1"]` 时生效。仅在 TV 模式（`?tv=1`、`MiTV / Xiaomi TV / Android TV` UA、或遥控器专用键码 4 / 19–22 / 23）接管方向键、OK 与返回键；桌面端不启用时 `onKeyDown` 直接返回，不得改变原有 Enter 答题、方向键翻屏与原生输入行为。新增页面若使用 `input[type="range"]` 或常见 `<input>` / `<button>` / `<a>` 会自动获得遥控器支持；画布类自定义组件（如推箱子 `games/page-009`、立体观察）的方向键保留给组件自身；电视端暂不支持中文/字母文本答案、拖拽与坐标点选类交互。
- 苏教版页面（内容树数据、行为模块、13 个手写页）与其他人教版页面一样是独立源码：改苏教版内容只改 `sujiao` 目录下的文件；`src/data/catalog-sujiao.json` 不再保存 `sourceId` / `headline` 映射字段。内容树薄壳统一运行 `node scripts/build-content-pages.mjs` 刷新。
- 内容树页面的头部注释由 `scripts/build-content-pages.mjs` 的 `buildPageComment()` 生成，格式含“区域 · 课名 / 学习内容 / 页面章节 / 组件职责”；重跑脚本刷新薄组件时不要覆盖掉。
- 组件遵循函数组件 + Hooks；实验台拆成 `model.ts`（纯函数）+ `use*.ts`（状态）+ `*Lab.tsx`（展示）+ 页面组合；公共实验台/三关/小图/布局组件放 `src/components/lesson/`。

### 5.3 禁止项

- 禁止引入 `LegacyPage`、`dangerouslySetInnerHTML`、`bodyHtml`/`headHtml` 字符串数据、`<script>` 注入或 `document.write` 渲染页面。
- 禁止在内容树/行为模块顶层访问 DOM；行为代码只在 `run()` 内执行。
- 禁止绕过 `npm run check`、弱化断言或删除必要校验来让检查变绿（确需调整契约时说明理由并保持等价覆盖）。
- 禁止手工修改 `dist/`、`package-lock.json` 之外的依赖版本范围、以及 `.workbuddy/` 之外的记忆文件。
- 禁止为课程页逐页手写深色样式或在页面里硬编码主题色：深色主题由 `src/dark-css/compile-dark-css.ts` 统一编译（共享 CSS 构建时生成 `course-dark.generated.css`，页面内联样式运行时编译），人工调校只写在 `src/styles/course-dark.css`；改共享 CSS 后必须重新生成（`npm run build:dark`，测试会校验生成物最新）。
- 禁止在组件、页面或文档里硬编码应用版本号：唯一来源是 `package.json` 的 `version`，用 `npm run version:bump -- patch|minor|major|<x.y.z>` 更新（同时同步 `package-lock.json`），页面徽标读取 webpack `DefinePlugin` 注入的 `__APP_VERSION__`（`src/app-version.ts`）。SemVer 规则：major = 教材版本/技术栈/引擎替换或 URL/数据结构不兼容；minor = 成批新页面/专题或新交互能力；patch = 修复、样式、文案、响应式微调。

### 5.4 样式与响应式

- 新应用样式在 `src/styles/app.css`；课程共享样式在 `src/components/lesson/*.css`；人教版公共样式在 `src/static/site/assets/*.css`（随站点发布，页面通过 `styleLinks` 引用，注意顺序 `renjiao-lesson.css` 在前）。
- 首页 `index.html` 已精简为单屏落地页（`CatalogPage` 只渲染 `.catalog-hero`：搜索框 + 其正下方【开始学习】按钮 + 右侧学习入口卡片；旧「按年级找课」`.catalog-workspace`/`.grade-rail`/`.grade-collapse`/`.topic-link` 的 DOM 与全部样式已删除，不要恢复）。【开始学习】是 `<a class="hero-start">`，`href` 为当前版本目录页，输入关键词时带 `?q=<关键词>`；`CourseCatalogPage` 的 `initialQuery()` 读取 `?q=` 预填搜索框。`page-snap.ts` 的 home 分支只挂 `[.catalog-hero]` 并把 `.site-footer` 作为 attached。
- 三关区「一屏一卡」：`page-snap.ts` 的 `splitQuizSection()` 在课程页挂载时把尾章三关（`section.lesson-section` + `.challenge-grid` 的 3 张 `.challenge-card`）拆成 3 个 `.quiz-screen`（DOM 移动，不修改内容树数据/`QuizDeck` 源码）：首屏用原 `.section-heading`，后两屏克隆标题并去 `id` + `aria-hidden`，三屏的 `.section-number` 改写为 `原编号-1/2/3`（03→3-1、3-2、3-3，去前导 0；徽标宽度自适应防裁切），`.score-bar` 移入末屏；题卡/标题/得分条 `width:100%` 与 01/02 章节实验台同宽（不要再加 880px 上限），题卡内 `.mini-*` 模型小图 `max-width: min(100%, 320px)` 居中防止随宽度变高；每屏 `.challenge-grid.challenge-grid-single.quiz-step-N` 负责还原 ② ③ 关卡色（浅色用 `--green`/`--accent`，深色在 `src/styles/course-dark.css` 用与深色编译表一致的 `#2f523c`/`#662914` 覆盖，避免白字对比度 1.91 不达标）。`page-snap.css` 中 `.snap-screen.quiz-screen` 负责整屏居中，标题/题卡/得分条占满内容宽度；知识卡片区（`.knowledge-card`）不拆。改动三关结构或 `QuizDeck` 渲染时保持 `.challenge-card` 仍在 `[data-quiz]` section 内且共 3 张，且 `quiz-step-N` 与克隆标题规则不被破坏。
- 第一屏描述 `.lesson-lead` 统一多行短句：内容树页在 lead 字符串里写 `\n`（JSON 字符串内为转义 `\n`），手写页写 JSX 表达式字符串；`renjiao-lesson.css` / `sujiao-lesson.css` 的 `.lesson-lead` 设 `white-space: pre-line` 保留换行。每条描述 2–5 行、每行尽量 ≤24 字。混合运算/四则运算类页固定三行规则：「1、有括号时，先算括号里的内容；2、没有括号时，先算乘法、除法，再算加法、减法；3、只有同一级运算时，从左往右依次计算。」；新增/改写页面描述须核对与本页 h1/章节一致，禁止跨页复用跑题描述（`suite_pages.py` 断言全站 ≥2 行 + `pre-line`，`suite_lessons.py` 抽查关键规则页）。
- 数学小史整屏 `.history-section`（可多屏）：数据在 `src/data/math-history.ts`（`ENTRIES` 32 主题 / 48 屏，每个 `MathHistoryEntry.screens[]` 含 1–2 屏；`PAGE_TOPICS` 每个主题唯一映射 1 个页面（共 32 页，同一内容全站只出现一次）），组件 `MathHistorySection.tsx` + `MathHistorySection.css`；历史图片来自维基共享资源并本地化到 `src/static/site/assets/history/<key>.jpg`（构建后 `dist/assets/history/`，页面用 `../assets/history/<key>.jpg` 相对路径，禁止改回外链；图片 `max-height: min(40vh,320px)` 防止竖图撑破整屏），每条必须保留作者/许可署名 `credit`（公有领域 / CC0 / CC BY 2.0 / CC BY-SA 3.0/4.0）与 `source` 维基百科条目名；`screens[]` 每屏含 `title/paragraphs/image(src,alt,credit)/caption/source`，多屏时每屏渲染为独立 `<section>`（均参与整屏吸附，最后一屏挂页脚/底部导航，标签旁显示“第 i / N 屏”）。内容页由 `ContentLessonPage` 的 `withEndMatter()` 在 `<main>` 末注入 `["math-history", {"data-page": slug}, []]` 与紧随其后的 `["unit-practice", {"data-practice": key}, []]`（`ContentNodes` 特判渲染），手写页由 `RenjiaoLessonLayout`/`SujiaoLessonLayout` 的 `pageId` 渲染；无条目返回 null。
- 单元综合练习：`UnitPracticeSection.tsx`（+ `UnitPracticeSection.css`，全部使用主题变量，≤1100px 紧凑排版、≤760px 单列）挂在数学小史之后，每页 6 个 `.practice-section` 整屏 × 6 题（基础巩固 3 屏 / 变式提升 2 屏 / 综合应用 1 屏，共 36 题）；数据由 `src/data/practice/index.ts` 的 `getUnitPractice(key)`（key 为 `renjiao/<id>` 或 `sujiao/<slug>`）按 `specs.ts` 配方调用 `generators-*.ts` 确定性生成并缓存，任何题面/解析不得含占位符；练习不改页面内容树数据模块与原有教学顺序。`tests/lessons/unit-practice.test.mjs` 校验 222 个 key 全覆盖与题量、答案格式；`suite_pages` 逐页校验 3 屏 × 6 题且排在数学小史之后；`suite_lessons` 校验作答/计分/重做与手机端。每屏 `paragraphs` 固定拆成 4–5 段面向小朋友的短段落（每段一两句、≤50 字；`suite_pages` 全站校验），依据维基百科条目简化改写并保留 `source` 标注；新增页面需同时加 `PAGE_TOPICS` 映射并在 `tests/browser/suite_lessons.py` 抽查。
- 全站版本切换统一为下拉：共享组件 `src/components/lesson/EditionDropdown.tsx` + `EditionDropdown.css`，目录页（`prefix=cd-edition`）、试卷页（`prefix=exam-edition`）、思维导图页（`prefix=mm-edition`）共用同一套交互（按钮显示当前版本，展开菜单 9 项、当前项勾选 + 当前标记，点击外部 / Esc 收起，ArrowDown 展开，展开后焦点落当前项）与结构样式；各页通过 `--edition-*` CSS 变量注入自有深浅主题色。目录页 / 试卷页沿用固定高对比黄色触发按钮（`#ffc93c` 渐变 + `#c18500` 边框，标签 `#4a3600`、当前版本 `#1c2434`），思维导图页用中性 `--mm-surface` 触发按钮；改色必须保证按钮与菜单各项在深/浅主题下对比度均 ≥4.5（`suite_lessons.py` / `suite_exams.py` / `suite_mindmap.py` / `suite_pilot.py` 有断言）。
- 独立目录页 `CourseCatalogPage.css` 的 `.cd-cards` 固定两列 `repeat(2, minmax(0, 1fr))`（`>760px`，宽屏单卡约 584px、页面自然纵向滚动，`≤760px` 在媒体查询里折为单列）；不要再改回 `auto-fill/minmax(248px, 1fr)` 的四列自适应。
- 课程详情页不再挂载左侧目录侧栏（`CourseSidebar` 及其 CSS 已移除）；课程目录由独立目录页 `renjiao/catalog.html`、`sujiao/catalog.html` 承担（共享组件 `CourseCatalogPage` + `CourseCatalogPage.css`），详情页统一用 `<a class="back-link" href="catalog.html">` 返回目录，并在底部由共享组件 `CoursePager` 提供上一课/下一课/查看完整目录；目录数据只在 `src/data/catalog.json` 与 `src/data/catalog-sujiao.json` 维护。
- 课程详情页【返回目录】在整屏滚动下固定浮动于视口左上角：`page-snap.css` 中 `html[data-page-snap="lesson"] .lesson-shell > .back-link` 为 `position: fixed; top: 8px; left: max(20px, calc((100% - 1120px) / 2))`（≤780px 为 14px；`pointer: coarse` 下热区 44px 且 `top: 2px`，底边仍 ≤46px），章节屏 `.snap-screen.lesson-section` 顶部预留 `clamp(50px, 5.8vh, 60px)`、底部 0 以免按钮压住章节标题；该预留不要随意加大——`fitScreen` 在三关屏会优先轻缩 `.challenge-grid`（下限 0.86）而不是整屏 `transform` 缩放，1024×768 触屏页必须保持 `scaled=0`。拔高大厅的 `.back-link` 有意保持随首屏滚走，不要一并改成 fixed。
- 响应式断点：`1023px`（顶栏版本按钮带当前版本徽标后提前收起桌面导航进抽屉；`1024px` 起保持完整桌面导航）、`1080px`（`.lab-grid` 单列）、`900px` 或视口高度 `≤520px`（课头/三关单列；`page-snap.ts` 的 `fitScreen` 在该条件下关闭整屏缩放与舞台内层 zoom，改用内容自然高度的 `page-snap-soft`，覆盖手机竖屏与横屏）、`760px`（独立目录页卡片由 2 列折为单列）、`600px` / `520px` / `480px`（手机细化）、`340px`（极小屏课头与差和条字号下限）。
- 触屏增强写在 `page-snap.css` 的 `@media (pointer: coarse)`：课程/拔高页主要按钮与返回链接 ≥44px 热区、`range` 高度 44px、非 range 输入框 `font-size: 16px`（防 iOS 聚焦缩放）；规则只作用于 `html[data-page-snap="lesson"|"boost"|"boost-hub"]`，不要外溢到桌面。
- 游戏页（`html[data-page-snap="game"]`）的窄屏修正集中在 `page-snap.css` 文末：肯肯 `.board` 宽度收进容器；推箱子 `.sokoban-app .levels` 按页内内联样式恢复为可换行胶囊按钮（旧 `sokoban-game.css` 的 6 列栅格/62px 星空上限会挤断名称并溢出 12 颗星，必须用更高特异性的 `html[data-page-snap="game"] .sokoban-app ...` 覆盖）；≤600px 推箱子 `--cell` 用 `calc((100vw - 80px - (var(--cols)-1)*2px)/var(--cols))`（卡片内宽是 `100vw - 80px`，不是旧公式的 `100vw - 48px`）。
- 不要用 `overflow-x: hidden` 掩盖页面溢出；宽模型应在自身容器内自适应或滚动。iPad 主流视口 `768/820/1024/1180/1366` 与主流大屏手机 `360–430` 需保持页面横向溢出 0、无侧栏按钮遮挡、无非预期内部滚动、无文字裁切。改完任一断点必须三端（手机/平板/桌面）全站回归，禁止只测一端。
- 内容树页面的平板补丁写进 `src/components/content/content-page.css`，不要逐页改 `inlineStyles`（示例：`.scribble` 在 `≤1200px` 隐藏；`img` 自适应）。

### 5.4.1 主题系统（首页 + 1006 页面）

- 唯一偏好键 `math-viz:theme`（默认 `dark`），`src/theme.ts` 负责读写与 `applyTheme`；首页开关在 `AppHeader`，`ThemeProvider` 与课程页的 `initThemeSync()` 都监听 `storage` 事件，实现多标签实时同步。
- 每个页面 HTML 由 `webpack.config.cjs` 注入 `src/theme-boot.js`（与首页模板同一份，首屏绘制前设置 `data-theme` 与 `color-scheme`），禁止再手写第二份内联脚本。
- 课程页深色样式 = 构建期编译的 `src/styles/course-dark.generated.css`（23 个全局共享样式合并 + 3 个单页样式加 `:where([data-page-id=...])` 作用域）+ 运行时编译的页面内联样式 + 之后加载的人工调校层 `src/styles/course-dark.css`。
- 修改共享课程 CSS 后运行 `npm run build:dark`（`prebuild` 会自动执行）；修改 `ContentLessonPage` / 编译器 / 共享变量表后必须跑 `tests/lessons/dark-course.test.mjs` 与全站深色对比度检查。
- 需要单页作用域的 CSS 文件必须放进 `scripts/build-course-dark-css.mjs` 的 `SCOPED_SOURCES`；内容节点内联 `style` 的极少量颜色用带浅色回退的 CSS 变量（如 `var(--course-note, #93a8ac)`）并在 `course-dark.css` 提供深色值。

### 5.5 数据与链接约定

- 人教版顺序唯一来源是 `src/data/catalog.json`；`href` 为 `renjiao/<id>.html`。首页 `CatalogPage`、独立目录页 `CourseCatalogPage` 与底部导航 `CoursePager` 都从该文件取数据，目录页/导航内部把链接转成同目录 basename。
- 页面内链使用相对路径（同级页面 `hub.html`、`sum-multiple-problems.html`；首页 `../index.html`）；资源路径相对页面目录（`../assets/...`、`assets/<slug>/...`）。
- `boost-practice-coach.js` 的 `clues` 以**页面文件名**为键（76 个），与 `boost/<slug>.html` 一一对应；改名必须同步。
- 拔高大厅与游戏大厅的链接映射分别在 `src/content/behaviors/boost/page-001-0.ts`、`src/content/behaviors/games/page-003-0.ts`；改名必须同步。
- 学习进度统一由 `src/data/learning-progress.ts` 负责（localStorage 键 `math-viz:last-lesson`，旧键 `math-viz:last-react-lesson` 仅读取兼容）：内容树页面由 `ContentLessonPage` 的 `useEffect` 记录，手写普通页由 `CourseLessonLayout` 记录，手写拔高页 `page-026` 自行调用 `rememberLesson`；新增页面必须接入同一套记录，不要另建存储键。

### 5.6 图标与第三方资源

- **图标来源**：页面 UI 图标统一使用 npm 精确依赖 `@ant-design/icons@6.3.4`（已在 `dependencies` 与 `package-lock.json` 中）；禁止使用网络 CDN、远程图标字体（Font Awesome CDN、iconfont、Google Fonts 等）或在线 SVG。
- **换库规则**：如确需 Font Awesome 等其它开源图标库，只能通过 npm 精确版本安装（如 `@fortawesome/free-solid-svg-icons`，由 `save-exact=true` 写入 `package.json` 并更新 `package-lock.json`），通过 `from "@fortawesome/..."` 在组件中 import；不得在 HTML/CSS 中引入远程字体链接。
- **组件用法**：从 `@ant-design/icons` 按需 import 图标组件；纯装饰图标加 `aria-hidden="true"`，可点击按钮必须保留文字或 `aria-label`。图标尺寸随 CSS 字体大小或 `.anticon` 规则控制，避免用 emoji/Unicode 符号充当新 UI 图标（教学文案中原有 emoji 属课程内容，不在此限）。
- **当前覆盖**：`AppHeader`、`CatalogPage`（搜索框、【开始学习】箭头）、`LabPage`、`CourseCatalogPage`/`CoursePager`（目录页与底部导航）、`QuizDeck` 星级、`LessonLayout` 页脚；`src/data/catalog.ts` 的 `mascot` emoji 字段已移除。
- **守卫**：`tests/lessons/content-pages.test.mjs` 的“图标与样式只使用 npm 模块”测试会校验 `@ant-design/icons` 精确版本与 lockfile 一致，并扫描 `src/` 禁止 `http(s)://` 资源引用或远程字体/CDN 地址。

## 6. 任务操作手册

### 6.1 修改手写实验页（23 页）

1. 人教版改 `src/features/<domain>/` 与 `src/pages/renjiao/page-xxx.tsx`；苏教版改 `src/features/sujiao/<domain>/` 与 `src/pages/sujiao/<slug>.tsx`。
2. 若改了抽题/答案/直接操作，更新 `tests/lessons/{react-lessons,number-sense-lessons,ten-strategy-lessons}.test.mjs` 与 `scripts/verify_direct_manipulation.mjs` 的 `reactSources` 契约。
3. 运行 `npm run typecheck && npm run test:react && npm run test:content && npm run build`，浏览器验证 iPad 与手机。

### 6.2 修改内容树页的文案/结构/交互

1. 只改对应 `src/content/pages/<kind>/page-xxx.ts`（结构/链接/文案）或 `src/content/behaviors/<kind>/page-xxx-N.ts` 标记之间的代码（交互），细则见 `src/content/AGENTS.md`。
2. 不要改 `id`、`sourcePath`、文件名，除非按 6.4 做全链路重命名。
3. 运行 `npm run test:react && npm run test:content`（游戏页再加 `npm run test:games`），涉及布局时浏览器检查。

### 6.3 修改共享组件/样式/响应式

1. 优先改共享层，不复制到各页。
2. 人教版公共样式改 `src/static/site/assets/renjiao-*.css` 后，检查受影响的 93 页；苏教版公共样式是 `sujiao-*.css` 独立副本，两边互不影响；独立目录页改动只改 `CourseCatalogPage.tsx`/`CourseCatalogPage.css`，底部导航改动只改 `CoursePager.tsx`/`CoursePager.css`（全站共用）。
3. 运行 `npm run typecheck && npm run test:react && npm run build`，按 7.3 做 iPad/手机多视口审计与截图复核。

### 6.4 修改目录顺序 / 导航 / 独立目录页

1. 人教版顺序改 `src/data/catalog.json`（唯一数据源，首页 `CatalogPage`、独立目录页 `CourseCatalogPage` 与底部导航 `CoursePager` 共用）。
2. 检查 `CatalogPage`、`CourseCatalogPage`、`CoursePager`、`catalog-entry.html` 的链接与高亮逻辑。
3. 运行 `npm run test:react && npm run build && npm run verify:pages`，浏览器验证上一课/下一课与搜索。

### 6.5 新增、重命名或迁移页面

1. **刷新内容页薄组件与注释**：修改内容树或标题/简介后运行 `node scripts/build-content-pages.mjs`，它会按 `page-manifest.json` 的 `dataModule` 重新生成 285 个内容树页面（含苏教版 114 个）的 `createContentPage` 薄组件与头部中文注释（不改内容树、行为模块与手写页）。
2. **新增内容树页**：按 `src/content/AGENTS.md` 3.4 创建 `src/content/pages/<kind>/page-NNN.ts` 与 `src/content/behaviors/<kind>/page-NNN-N.ts`，在 `page-manifest.json` 增加 `{ id, kind, sourcePath, outputPath, title, description, componentModule, dataModule }` 条目，运行 `node scripts/build-content-pages.mjs` 生成薄组件与注释；人教版页面同时更新 `src/data/catalog.json`。
3. **新增手写原生页**：新建 `features/<domain>/`（人教版）或 `features/sujiao/<domain>/`（苏教版）与页面组件，在 `page-manifest.json` 登记条目（不含 `dataModule`），人教版同步更新 `verify_direct_manipulation.mjs` 的 `reactSources` 与测试。
4. **新增/修改苏教版页面**：只改 `sujiao` 目录下的内容树数据、行为模块、手写特性库、`SujiaoLessonLayout` 样式或 `sujiao-*` 资源；不得引用 `renjiao` 页面、内容、行为、特性或样式，也不得为苏教版新增 `sourceId` 之类的映射字段。
5. **重命名/改 URL**：按 5.1 一次性更新清单、目录、侧栏、大厅脚本、陪练键、内容树链接、静态资源目录、校验脚本与测试；`verify:pages` 与 `content-pages.test.mjs` 会检查残留。
6. **页面数量变化**：同步更新 `verify_*` 中的计数、测试断言（1057 个 `.tsx`、285/345、731 等）与 README/docs 中的统计；新增或调整课程页时必须同步 `src/data/practice/specs.ts`（每页 6 屏 × 6 题，当前覆盖 891 个单元/试点页）；新增或调整教材版本元数据（名称 / 路由 / 首课 / 出版社说明 / 目录页导语 / 年级数）时只改 `src/data/edition-meta.ts`（其余位置均从此派生）；新增或调整教材目录/册次时需要同步 `src/data/catalog-<edition>.json`、`page-manifest.json`、`src/data/practice/exam-scopes.ts`（以及试点版的 `pilot-lessons.ts` / `pilot-lessons-beijing.ts` / `pilot-lessons-shanghai.ts` / `pilot-lessons-beishida.ts`）并重跑 `pilot-editions.test.mjs`、`unit-practice.test.mjs`、`exam-papers.test.mjs`、`mindmap.test.mjs`；思维导图叶节点 `href` 必须与 `page-manifest.json` 的 `outputPath` 对应；改配色必须五套令牌同步（app.css / course-dark.css / 目录页 / 试卷页 / 课程页浅色）并重跑 `tests/lessons/palette.test.mjs`、`npm run build:dark` 与 `suite_audits.py`。

### 6.6 共享脚本与图片资源

- 共享脚本由 `src/components/content/shared-scripts.ts` 用 `?raw` 导入并内联执行；新增共享脚本需同时加入该映射，并在内容树 `scripts` 中引用（`kind: "shared"`，保留原 `src`/`shared` 字段）。
- 拔高图片仅保留 `src/static/site/boost/assets/counting-segments-and-shapes/` 下 7 张（`p190`～`p196`）；`boost/counting-segments-and-shapes.html`（`behaviors/boost/page-062-0.ts`）动态引用这 7 张图，改 slug 时需同步目录、文件名与模板。
- 不保留未引用的静态资源；新增脚本、样式或图片必须有实际页面引用，并保持 `src/static/site/` 下全部为英文 ASCII 路径。

## 7. 测试与验收地图

### 7.1 自动校验矩阵

| 校验 | 覆盖 | 脚本/文件 |
| --- | --- | --- |
| 依赖锁定 | 19 个直接依赖、Node/npm 版本、`.npmrc` | `scripts/check-dependencies.mjs` |
| 类型检查 | 全部 TS/TSX | `tsc --noEmit` |
| React 课程测试 | 模型、随机、三关、迁移守卫、注释、英文路径、苏教版覆盖与独立性、主题默认值、课程页深色编译、版本号一致性、配色令牌与 WCAG 对比度、单元综合练习、840 套在线试卷（208 套期中期末 + 632 套单元测试卷）与阅卷、北师大版/北京版/沪教版 669 页试点数据、9 版 104 册 891 知识点思维导图 | `tests/lessons/*.test.mjs`（14 文件 61 条） |
| 人教版内容回归 | 93 页、279 题答案顺序、`requiredTopics`、资源与脚本语法 | `scripts/verify_renjiao_refactor.mjs` |
| 直接操作契约 | 93 页操作标记、交互契约、防答案泄露 | `scripts/verify_direct_manipulation.mjs` |
| 游戏断言 | 16 组出题器/ported 逻辑/内容一致性 | `tests/games/verify_*.mjs` |
| 产物校验 | 目录、HTML 数（renjiao 97 / sujiao 131 / beijing 113 / shanghai 75 / beishida 113 / qingdao 114）、731 chunks、英文 URL、ASCII 路径、相对引用、`.nojekyll` | `scripts/verify-pages-build.mjs` |

### 7.2 数量硬约束（改动时需同步）

- 1006 页（kind：renjiao 94 / sujiao 128 / beijing 110 / shanghai 72 / beishida 110 / boost 77 / games 11 / catalog 5 / exam 5 / mindmap 5）；285 个内容树模块（renjiao 84 / sujiao 114 / boost 76 / games 11）；345 个行为模块（renjiao 110 / sujiao 148 / boost 77 / games 10）；25 个手写课程页（renjiao 10 / sujiao 14 / boost 1）+ 669 个试点课程页（北师大版 110 / 北京版 110 / 沪教版 72）+ 目录页 5 + 试卷页 5 + 思维导图页 5；1057 个 `.tsx` 组件文件。
- 人教版 93 页 × 3 题 = 279 道挑战题；891 个课程页/试点页的单元综合练习 6 屏 × 6 题 = 32,076 题（`src/data/practice/specs.ts`，`tests/lessons/unit-practice.test.mjs` 覆盖）；208 套期中/期末试卷（104 册 × 2，每套 32 题 100 分）+ 632 套单元测试卷（北师大版 107 + 北京版 96 + 沪教版 69，每套四大题 20 题 100 分，`src/data/practice/exams.ts` 的 `buildUnitExam`，`tests/lessons/exam-papers.test.mjs` 覆盖 840 套）；16 组游戏断言；当前 61 条 React 测试。
- `verify:pages` 期望产物目录 `assets/`、`renjiao/`、`sujiao/`、`beijing/`、`shanghai/`、`beishida/`、`qingdao/`、`boost/`、`games/` 及 1006 个 `assets/chunks/page-*.js`（生产构建将跨页共享依赖拆为同目录其他 chunk 与 `assets/css/` 异步样式，不计入按页块）。

### 7.3 浏览器与 iPad 验收

- 推荐在 `npm run build` 后用无头 Chromium（Playwright）加载 `dist/` 静态服务；至少覆盖视口：`768×1024`、`820×1180`、`1024×768`、`1024×1366`、`1180×820`、`1366×1024`、`1440×900`，外加 `390×844` 手机回归。
- **端到端浏览器回归套件**：`tests/browser/`（Python Playwright，零新增 npm 依赖；说明见 `tests/browser/README.md`）。运行：`/Users/felix/.workbuddy/binaries/python/envs/default/bin/python3 tests/browser/run_regression.py`（支持 `--list` / `--only pages,home_lab,lessons,games,theme,audits,exams,mindmap,pilot` / `--base-url`）。用例集：`pages`（1009 URL 冒烟+死链+标题/主题/三关卡片/试卷页/思维导图页/试点页）、`home_lab`、`lessons`、`games`、`theme`、`audits`（1009 页深色对比度 + 浅色主题对比度 + 11 视口×1009 页布局矩阵 + 电视遥控器与目录页版本下拉）、`exams`（期中/期末入口、24 套试卷选择、在线作答与自动阅卷、重做与最好成绩、主题与手机端）、`mindmap`（9 版导图入口、书册切换、折叠/大纲、键盘、移动端与主题）、`pilot`（北师大版/北京版/沪教版试点首页与目录、互动实验、三关、综合练习、试卷与移动端）。改动样式/主题/交互后至少跑 `pages,theme,audits`，发布前跑全量；最近一次全绿：9 组全绿、31,435 条断言通过。
- 每页检查：HTTP 200、无 console error / pageerror、页面横向溢出 `documentElement.scrollWidth - innerWidth ≤ 1`、无侧栏按钮遮挡课头/返回链接、无非预期内部滚动容器。
- 重点页人工截图复核：`index.html`（目录卡片）、`index.html#/lab`、人教版手写页与内容树页各一、拔高大厅与专题、游戏大厅与代表游戏；参考 2026-12-30 的 iPad 审计结论（0 溢出、0 遮挡）。

### 7.4 常见失败与修复

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `check:deps` 报 Node 版本不符 | shell 默认不是 24.22.1 | `export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$PATH"` |
| `content-pages.test.mjs` 报注释缺失/过短 | 新 `.tsx` 未写头部中文注释 | 在文件首行加 `/** ... */` 中文说明；同步组件数量断言 |
| 报非英文路径/URL | 新增文件或链接含中文/非 slug | 改英文 slug 并更新清单、目录、链接与测试 |
| 人教版断言缺资源/缺主题 | 改文案删了 `requiredTopics` 或链接 | 对照 `verify_renjiao_refactor.mjs` 的页面表恢复内容/资源 |
| 直接操作契约失败 | 行为/页面改动后未同步契约 | 手写页更新 `reactSources`；内容树页检查标记与脚本原文 |
| 页面横向溢出/遮挡 | 新增宽模型或改侧栏样式 | 修共享 CSS（`renjiao-lesson.css` / `app.css` / `content-page.css`），iPad 视口复测 |
| 游戏页空白 | 共享脚本 key 未命中 | 检查 `shared-scripts.ts` 的 key 是否去掉查询串 |

## 8. 文档与沟通

### 8.1 文档同步规则

- 改架构/URL/命令/断点/数量后，同步更新：`README.md`（带编号章节）、本文件、`src/content/AGENTS.md`（若涉及内容目录）、`docs/frontend-architecture.md`。
- 当前只保留这四份协作/架构文档；历史审计、旧设计方案与旧规范文档已清理，不要恢复过时内容。
- 文档章节一律使用编号（`## 1.`、`### 1.1`、`#### 1.1.1`），新增章节顺延编号，不插入无编号标题。

### 8.2 提交与交付建议

- 一次提交只做一类改动（如“响应式修复”或“文档修订”），提交信息用简洁中/英文说明范围与原因。
- 交付说明必须写明：改了哪些文件、跑了哪些校验、是否做浏览器验收、是否有未解决问题。
- **不要**声称未实际运行的检查已通过；没有跑浏览器就明确说明未做。

### 8.3 当前已知特例备忘

- 手写 23 页（含苏教版 13 页）没有 `dataModule`，不要放进 `src/content/pages/` 覆盖。
- 内容树页 `scripts` 中可能含多个 `kind: "page"` 条目（如 `renjiao/page-007` 有 2 个），顺序必须与 `page.scripts` 的 index 一致。
- `boost/page-026`（和差问题）是手写页，页内链接为 `hub.html` 与 `sum-multiple-problems.html`。
- `games/page-008`（折叠游戏）只有共享脚本 `fold-game.bundle.js?v=7`，无页面行为模块。
- 拔高校对图保持精简：目前只有 `boost/counting-segments-and-shapes.html` 使用 7 张（`src/static/site/boost/assets/counting-segments-and-shapes/`）；未引用图片已清理，不要恢复。
