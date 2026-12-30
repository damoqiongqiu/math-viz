# AGENTS.md — xiaoxue-math-viz 工程协作指南

## 1. 文件定位与阅读顺序

### 1.1 适用范围

本文件面向所有在本仓库工作的 AI 编程代理与人类协作者，约束范围覆盖根目录全部源码、脚本、测试、静态资源与文档。开始任何改动前先读完本文件；修改 `src/content/**` 前还必须阅读 [`src/content/AGENTS.md`](src/content/AGENTS.md)。

### 1.2 推荐阅读顺序

1. 本文件（工程约束与修改流程）
2. [`README.md`](README.md)（项目定位、内容体系、最新状态）
3. [`src/content/AGENTS.md`](src/content/AGENTS.md)（内容树与行为模块专项规则）
4. [`docs/frontend-architecture.md`](docs/frontend-architecture.md)（目录约定、URL 方案、生成链路、响应式约束）
5. 涉及具体页面时：对应 `src/pages/**`、`src/content/**` 或 `src/features/**` 源码

### 1.3 核心事实速览（2026-12-30）

| 项目 | 现状 |
| --- | --- |
| 页面总数 | 181（普通区 93、拔高区 77=大厅+76 专题、游戏区 11） |
| React 化 | 181 / 181，全部是 `src/pages/**` 下的 React 组件 |
| 手写原生 React 页 | 10 页：`ordinary/page-001`～`006`、`018`、`030`、`051`；`boost/page-026` |
| 结构化内容树页 | 171 页：普通 84、拔高 76（含大厅）、游戏 11 |
| 内容 / 行为模块 | 171 个 `ContentPageDefinition` 数据模块、197 个行为模块（`run()`） |
| 公共运行时 | `src/components/content/`（`ContentNodes`、`ContentLessonPage`、`createContentPage`、`props.ts`、`shared-scripts.ts`、`content-page.css`） |
| URL 方案 | 全英文 slug：`ordinary/<catalog-id>.html`、`boost/<english-topic>.html`、`games/<english-game>.html`、`catalog.html`、`index.html` |
| 校验入口 | `npm run check`（27 条 React 测试 + 93 页/279 题 + 93 页直接操作契约 + 16 组游戏断言 + 构建 + 产物校验） |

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
| `npm run build` | 单次生产构建 | 检查构建/产物前 |
| `npm run typecheck` | `tsc --noEmit` | 任何 TS/TSX 改动 |
| `npm run test:react` | `tests/lessons/*.test.mjs`（5 文件 27 条） | 模型/内容/路径改动 |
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
  App.tsx / main.tsx           新应用（首页目录 + #/lab 实验台）
  page-runtime.tsx           181 页按 #root[data-page-id] 懒加载的 React 入口
  components/
    content/                   内容树运行时（ContentNodes / ContentLessonPage / createContentPage / props / shared-scripts / content-page.css）
    lesson/                    共享课程组件（LessonLayout / CourseSidebar / LabWorkbench / QuizDeck / QuizVisual / RangeControl + CSS）
    AppHeader / CatalogPage / LabPage / InteractiveBarChart / SpatialCube
  features/                    10 个手写实验：counting、place-value、ten-strategy、fractions、algebra
  content/
    AGENTS.md                  本目录专项规则
    pages/{ordinary,boost,games}/  171 个 ContentPageDefinition 数据模块（page-NNN.ts）
    behaviors/{ordinary,boost,games}/ 197 个行为模块（page-NNN-N.ts，导出 run()）
  data/catalog.json            93 个普通区知识点目录（顺序即学习顺序）
  generated/page-manifest.json  181 页构建清单
  pages/{ordinary,boost,games}/ 181 个按页懒加载页面组件（171 薄壳 + 10 手写）
  static/site/
    assets/                    普通区公共 CSS 与共享脚本（ordinary-*.css、ordinary-lesson.js、boost-practice-coach.js 等）
    boost/assets/<slug>/      7 张英文命名原页校对图（1 个主题目录）
    games/                     游戏脚本、样式与贴图（fold-game.bundle.js、sokoban-game.css 等）
  styles/app.css               新应用样式与响应式断点
  types/                       content.ts / assets.d.ts
```

### 3.3 页面 URL 与产物

| 类型 | URL / 位置 | 备注 |
| --- | --- | --- |
| 首页 | `dist/index.html` | `CatalogPage` + `LabPage`（hash `#/lab`） |
| 总目录入口 | `dist/catalog.html` | 由 `src/catalog-entry.html` 复制，跳转 `index.html` |
| 普通区 | `dist/ordinary/<catalog-id>.html` | id 与 `src/data/catalog.json` 一一对应 |
| 拔高区 | `dist/boost/<english-slug>.html` | 大厅 `boost/hub.html` |
| 游戏区 | `dist/games/<english-slug>.html` | 大厅 `games/hub.html` |
| 静态资源 | `dist/assets/`、`dist/boost/assets/`、`dist/games/` | 英文路径，全部 ASCII |

## 4. 架构约束

### 4.1 两条页面路线

1. **手写原生 React 页（10 页）**：`src/features/<domain>/` 中“纯函数模型 + Hook + 实验台组件”，页面组件组合 `CourseLessonLayout` / `LessonSection` / `QuizDeck` / `LabWorkbench` 等共享组件。
2. **结构化内容树页（171 页）**：数据模块（`ContentPageDefinition`）+ 行为模块（`run()`）+ `createContentPage(page, [run...])` 薄壳。内容树由 `ContentNodes` 递归渲染成 React 元素，不拼接 HTML 字符串。

### 4.2 内容树运行时关键行为

- `ContentLessonPage` 渲染 `styleLinks`（`<link rel="stylesheet">`）与 `inlineStyles`（`<style>` 文本），挂载时用 `useLayoutEffect` 按 `page.scripts` 顺序执行共享脚本与页面行为函数（同一页面只执行一次；`page-runtime` 不使用 `StrictMode`）。
- `shared-scripts.ts` 通过 `?raw` 内联 4 个共享脚本（`assets/ordinary-lesson.js`、`assets/ordinary-cube-observer.js`、`assets/boost-practice-coach.js`、`games/fold-game.bundle.js`），key 查找会去掉查询串（如 `games/fold-game.bundle.js?v=7` → `games/fold-game.bundle.js`）。
- `props.ts` 把旧 HTML 属性映射为 React props：`class/for/tabindex/inputmode` 等；SVG 驼峰属性；内联 `style` 字符串转 style 对象；表单 `value/checked` 转 `defaultValue/defaultChecked`；表格结构标签间的空白文本节点会被过滤。
- 新增共享能力（而非逐页重复代码）优先放到 `src/components/content/`、`src/components/lesson/` 或 `content-page.css`。例如：全部普通区页面的课程侧栏统一复用 `CourseSidebar`；8 个手写实验台与分数条实验台共用 `LabWorkbench` 系列组件；三关、小图、滑杆、凑十/破十展示部件都已抽成公共组件。

### 4.3 页面生成链路

1. `src/generated/page-manifest.json` 是 181 页唯一清单，记录 `id`、`kind`、`sourcePath`、`outputPath`、`title`、`description`、`componentModule`，内容树页另有 `dataModule`。
2. `webpack.config.cjs` 的 `PageManifestPlugin` 为每页生成 HTML 外壳（`#root[data-page-id]` + 相对路径 `page-runtime`）；`CopyWebpackPlugin` 复制 `src/static/site/` 并把 `src/catalog-entry.html` 复制为 `catalog.html`。
3. `page-runtime.tsx` 按页面 ID 懒加载 `src/pages/<kind>/page-xxx.tsx`，每页一个异步 chunk（共 181 个）。

## 5. 编码规范

### 5.1 英文路径与 slug

- 目录、文件名、URL、静态资源名只允许英文小写字母、数字、连字符/下划线/点；禁止中文路径与拼音式 URL（新增页面用语义英文 slug）。
- 新增/重命名页面必须同步：`page-manifest.json`、`src/data/catalog.json`（普通区，首页与侧栏共用）、`src/content/pages` 的 `sourcePath` 与链接、大厅脚本、`boost-practice-coach.js` 键、`verify_ordinary_refactor.mjs` / `verify_direct_manipulation.mjs` 的 `file` 路径、`tests/games` 的 `readPageSource` 路径等。
- `tests/lessons/content-pages.test.mjs` 与 `verify:pages` 会拒绝非英文 slug / 非 ASCII 产物路径。

### 5.2 React 组件与注释

- 所有 `.tsx` 文件头部**必须**有中文注释块 `/** ... */`，写明主要功能或学习内容；共 209 个文件由测试守卫（数量变化需同步更新测试断言）。
- 内容树页面的头部注释由 `scripts/build-content-pages.mjs` 的 `buildPageComment()` 生成，格式含“区域 · 课名 / 学习内容 / 页面章节 / 组件职责”；重跑脚本刷新薄组件时不要覆盖掉。
- 组件遵循函数组件 + Hooks；实验台拆成 `model.ts`（纯函数）+ `use*.ts`（状态）+ `*Lab.tsx`（展示）+ 页面组合；公共实验台/三关/小图/布局组件放 `src/components/lesson/`。

### 5.3 禁止项

- 禁止引入 `LegacyPage`、`dangerouslySetInnerHTML`、`bodyHtml`/`headHtml` 字符串数据、`<script>` 注入或 `document.write` 渲染页面。
- 禁止在内容树/行为模块顶层访问 DOM；行为代码只在 `run()` 内执行。
- 禁止绕过 `npm run check`、弱化断言或删除必要校验来让检查变绿（确需调整契约时说明理由并保持等价覆盖）。
- 禁止手工修改 `dist/`、`package-lock.json` 之外的依赖版本范围、以及 `.workbuddy/` 之外的记忆文件。

### 5.4 样式与响应式

- 新应用样式在 `src/styles/app.css`；课程共享样式在 `src/components/lesson/*.css`；普通区公共样式在 `src/static/site/assets/*.css`（随站点发布，页面通过 `styleLinks` 引用，注意顺序 `ordinary-lesson.css` 在前）。
- 普通区课程侧栏统一由共享 React 组件 `CourseSidebar` 渲染（9 个手写页直接使用，84 个内容树页由 `ContentLessonPage` 在 `ordinary/*` 页面自动挂载）；样式只在 `src/components/lesson/CourseSidebar.css` 一处维护，目录数据只在 `src/data/catalog.json` 一处维护。
- 响应式断点：`1400px`（侧栏停靠/抽屉切换；`<1400px` 目录按钮固定右上角）、`1080px`（`.lab-grid` 单列、首页 `.topic-grid` auto-fit）、`900px`（课头/三关单列、顶栏抽屉）、`780px` / `600px` / `480px`（手机细化）。
- 不要用 `overflow-x: hidden` 掩盖页面溢出；宽模型应在自身容器内自适应或滚动。iPad 主流视口 `768/820/1024/1180/1366` 需保持页面横向溢出 0、无侧栏按钮遮挡、无非预期内部滚动。
- 内容树页面的平板补丁写进 `src/components/content/content-page.css`，不要逐页改 `inlineStyles`（示例：`.scribble` 在 `≤1200px` 隐藏；`img` 自适应）。

### 5.5 数据与链接约定

- 普通区顺序唯一来源是 `src/data/catalog.json`；`href` 为 `ordinary/<id>.html`。首页 `CatalogPage` 与课程侧栏 `CourseSidebar` 都从该文件取数据，`CourseSidebar` 内部把链接转成同目录 basename。
- 页面内链使用相对路径（同级页面 `hub.html`、`sum-multiple-problems.html`；总目录 `../catalog.html`）；资源路径相对页面目录（`../assets/...`、`assets/<slug>/...`）。
- `boost-practice-coach.js` 的 `clues` 以**页面文件名**为键（76 个），与 `boost/<slug>.html` 一一对应；改名必须同步。
- 拔高大厅与游戏大厅的链接映射分别在 `src/content/behaviors/boost/page-001-0.ts`、`src/content/behaviors/games/page-003-0.ts`；改名必须同步。
- 学习进度统一由 `src/data/learning-progress.ts` 负责（localStorage 键 `math-viz:last-lesson`，旧键 `math-viz:last-react-lesson` 仅读取兼容）：内容树页面由 `ContentLessonPage` 的 `useEffect` 记录，手写普通页由 `CourseLessonLayout` 记录，手写拔高页 `page-026` 自行调用 `rememberLesson`；新增页面必须接入同一套记录，不要另建存储键。

### 5.6 图标与第三方资源

- **图标来源**：页面 UI 图标统一使用 npm 精确依赖 `@ant-design/icons@6.3.4`（已在 `dependencies` 与 `package-lock.json` 中）；禁止使用网络 CDN、远程图标字体（Font Awesome CDN、iconfont、Google Fonts 等）或在线 SVG。
- **换库规则**：如确需 Font Awesome 等其它开源图标库，只能通过 npm 精确版本安装（如 `@fortawesome/free-solid-svg-icons`，由 `save-exact=true` 写入 `package.json` 并更新 `package-lock.json`），通过 `from "@fortawesome/..."` 在组件中 import；不得在 HTML/CSS 中引入远程字体链接。
- **组件用法**：从 `@ant-design/icons` 按需 import 图标组件；纯装饰图标加 `aria-hidden="true"`，可点击按钮必须保留文字或 `aria-label`。图标尺寸随 CSS 字体大小或 `.anticon` 规则控制，避免用 emoji/Unicode 符号充当新 UI 图标（教学文案中原有 emoji 属课程内容，不在此限）。
- **当前覆盖**：`AppHeader`、`CatalogPage`（年级图标映射 `GRADE_ICONS`）、`LabPage`、`CourseSidebar` 开关、`QuizDeck` 星级、`LessonLayout` 页脚；`src/data/catalog.ts` 的 `mascot` emoji 字段已移除。
- **守卫**：`tests/lessons/content-pages.test.mjs` 的“图标与样式只使用 npm 模块”测试会校验 `@ant-design/icons` 精确版本与 lockfile 一致，并扫描 `src/` 禁止 `http(s)://` 资源引用或远程字体/CDN 地址。

## 6. 任务操作手册

### 6.1 修改手写实验页（10 页）

1. 改 `src/features/<domain>/` 的模型、Hook、实验台或 `src/pages/<kind>/page-xxx.tsx`。
2. 若改了抽题/答案/直接操作，更新 `tests/lessons/{react-lessons,number-sense-lessons,ten-strategy-lessons}.test.mjs` 与 `scripts/verify_direct_manipulation.mjs` 的 `reactSources` 契约。
3. 运行 `npm run typecheck && npm run test:react && npm run test:content && npm run build`，浏览器验证 iPad 与手机。

### 6.2 修改内容树页的文案/结构/交互

1. 只改对应 `src/content/pages/<kind>/page-xxx.ts`（结构/链接/文案）或 `src/content/behaviors/<kind>/page-xxx-N.ts` 标记之间的代码（交互），细则见 `src/content/AGENTS.md`。
2. 不要改 `id`、`sourcePath`、文件名，除非按 6.4 做全链路重命名。
3. 运行 `npm run test:react && npm run test:content`（游戏页再加 `npm run test:games`），涉及布局时浏览器检查。

### 6.3 修改共享组件/样式/响应式

1. 优先改共享层，不复制到各页。
2. 普通区公共样式改 `src/static/site/assets/ordinary-*.css` 后，检查受影响的 93 页；侧栏改动只改 `CourseSidebar.css`/`CourseSidebar.tsx`（全站普通区共用）。
3. 运行 `npm run typecheck && npm run test:react && npm run build`，按 7.3 做 iPad/手机多视口审计与截图复核。

### 6.4 修改目录顺序 / 导航 / 侧栏

1. 普通区顺序改 `src/data/catalog.json`（唯一数据源，首页 `CatalogPage` 与侧栏 `CourseSidebar` 共用）。
2. 检查 `CatalogPage`、`CourseSidebar`、`catalog-entry.html` 的链接与高亮逻辑。
3. 运行 `npm run test:react && npm run build && npm run verify:pages`，浏览器验证上一课/下一课与搜索。

### 6.5 新增、重命名或迁移页面

1. **刷新内容页薄组件与注释**：修改内容树或标题/简介后运行 `node scripts/build-content-pages.mjs`，它会按 `page-manifest.json` 的 `dataModule` 重新生成 171 个内容树页面的 `createContentPage` 薄组件与头部中文注释（不改内容树、行为模块与手写页）。
2. **新增内容树页**：按 `src/content/AGENTS.md` 3.4 创建 `src/content/pages/<kind>/page-NNN.ts` 与 `src/content/behaviors/<kind>/page-NNN-N.ts`，在 `page-manifest.json` 增加 `{ id, kind, sourcePath, outputPath, title, description, componentModule, dataModule }` 条目，运行 `node scripts/build-content-pages.mjs` 生成薄组件与注释；普通区页面同时更新 `src/data/catalog.json`。
3. **新增手写原生页**：新建 `features/<domain>/` 与页面组件，在 `page-manifest.json` 登记条目（不含 `dataModule`），更新 `verify_direct_manipulation.mjs` 的 `reactSources` 与测试。
4. **重命名/改 URL**：按 5.1 一次性更新清单、目录、侧栏、大厅脚本、陪练键、内容树链接、静态资源目录、校验脚本与测试；`verify:pages` 与 `content-pages.test.mjs` 会检查残留。
5. **页面数量变化**：同步更新 `verify_*` 中的计数、测试断言（209 个 `.tsx`、171/197、181 等）与 README/docs 中的统计。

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
| React 课程测试 | 模型、随机、三关、迁移守卫、注释、英文路径 | `tests/lessons/*.test.mjs`（5 文件 27 条） |
| 普通区内容回归 | 93 页、279 题答案顺序、`requiredTopics`、资源与脚本语法 | `scripts/verify_ordinary_refactor.mjs` |
| 直接操作契约 | 93 页操作标记、交互契约、防答案泄露 | `scripts/verify_direct_manipulation.mjs` |
| 游戏断言 | 16 组出题器/ported 逻辑/内容一致性 | `tests/games/verify_*.mjs` |
| 产物校验 | 目录、HTML 数、181 chunks、英文 URL、ASCII 路径、相对引用、`.nojekyll` | `scripts/verify-pages-build.mjs` |

### 7.2 数量硬约束（改动时需同步）

- 181 页（ordinary 93 / boost 77 / games 11）；171 个内容树模块；197 个行为模块；10 个手写页；209 个 `.tsx` 组件文件。
- 普通区 93 页 × 3 题 = 279 道挑战题；16 组游戏断言；当前 27 条 React 测试。
- `verify:pages` 期望产物目录 `assets/`、`ordinary/`、`boost/`、`games/` 及 181 个 `assets/chunks/*.js`。

### 7.3 浏览器与 iPad 验收

- 推荐在 `npm run build` 后用无头 Chromium（Playwright）加载 `dist/` 静态服务；至少覆盖视口：`768×1024`、`820×1180`、`1024×768`、`1024×1366`、`1180×820`、`1366×1024`、`1440×900`，外加 `390×844` 手机回归。
- 每页检查：HTTP 200、无 console error / pageerror、页面横向溢出 `documentElement.scrollWidth - innerWidth ≤ 1`、无侧栏按钮遮挡课头/返回链接、无非预期内部滚动容器。
- 重点页人工截图复核：`index.html`（目录卡片）、`index.html#/lab`、普通区手写页与内容树页各一、拔高大厅与专题、游戏大厅与代表游戏；参考 2026-12-30 的 iPad 审计结论（0 溢出、0 遮挡）。

### 7.4 常见失败与修复

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `check:deps` 报 Node 版本不符 | shell 默认不是 24.22.1 | `export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$PATH"` |
| `content-pages.test.mjs` 报注释缺失/过短 | 新 `.tsx` 未写头部中文注释 | 在文件首行加 `/** ... */` 中文说明；同步组件数量断言 |
| 报非英文路径/URL | 新增文件或链接含中文/非 slug | 改英文 slug 并更新清单、目录、链接与测试 |
| 普通区断言缺资源/缺主题 | 改文案删了 `requiredTopics` 或链接 | 对照 `verify_ordinary_refactor.mjs` 的页面表恢复内容/资源 |
| 直接操作契约失败 | 行为/页面改动后未同步契约 | 手写页更新 `reactSources`；内容树页检查标记与脚本原文 |
| 页面横向溢出/遮挡 | 新增宽模型或改侧栏样式 | 修共享 CSS（`ordinary-lesson.css` / `app.css` / `content-page.css`），iPad 视口复测 |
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

- 手写 10 页没有 `dataModule`，不要放进 `src/content/pages/` 覆盖。
- 内容树页 `scripts` 中可能含多个 `kind: "page"` 条目（如 `ordinary/page-007` 有 2 个），顺序必须与 `page.scripts` 的 index 一致。
- `boost/page-026`（和差问题）是手写页，页内链接为 `hub.html` 与 `sum-multiple-problems.html`。
- `games/page-008`（折叠游戏）只有共享脚本 `fold-game.bundle.js?v=7`，无页面行为模块。
- 拔高校对图保持精简：目前只有 `boost/counting-segments-and-shapes.html` 使用 7 张（`src/static/site/boost/assets/counting-segments-and-shapes/`）；未引用图片已清理，不要恢复。
