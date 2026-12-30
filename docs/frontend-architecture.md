# 前端工程与静态页面生成架构

## 目标

最终产物是一组可直接托管的静态文件。浏览器只下载 HTML、CSS、JavaScript 和图片，不依赖 Node 服务、数据库、接口服务或运行时 CDN。

Node.js 只用于开发、类型检查、测试和构建，不进入部署环境。`dist/` 可以放在域名根目录、GitHub Pages 子路径、对象存储或任意静态文件服务器中。

## 技术栈

| 层 | 技术 | 职责 |
| --- | --- | --- |
| 界面 | React 19 + Ant Design 6 | 应用外壳、导航、课程目录、检索、学习入口、实验台控件 |
| 二维数据可视化 | ECharts 6 | 统计图实验、响应式重绘、后续统计图课程 |
| 三维可视化 | Three.js | 可旋转模型、几何体和空间关系实验 |
| 构建 | webpack 5 + TypeScript | 模块打包、样式抽取、静态资源复制、页面外壳生成和体积控制 |
| 测试 | Node.js 原生断言 | 数学契约、直接操作契约、依赖锁定和静态产物检查 |

## 工具链与版本锁定

- `package.json` 的 `dependencies`、`devDependencies` 和 `optionalDependencies` 只写精确 SemVer，不使用 `^`、`~`、`>=`、`x` 或 `latest`。
- `package-lock.json`（lockfile v3）记录全部直接与间接依赖的解析版本、下载地址和完整性摘要。`npm ci` 只按锁定结果安装，并拒绝与 `package.json` 不一致的 lockfile。
- `engines.node` 与 `.nvmrc` 均精确为 `24.22.1`，`packageManager` 精确为 `npm@11.19.1`；GitHub Actions 使用同一个 `.nvmrc` 并安装同一版本的 npm。
- `.npmrc` 固定启用 `save-exact=true`、`engine-strict=true`、`package-lock=true`，后续执行 `npm install <包名>` 也不会写入兼容范围。
- `npm run check:deps` 会同时核对声明版本、lockfile 根节点、lockfile 解析版本、已安装的顶层模块、Node/npm 版本和 `.npmrc`，并已接入 `npm run check`。

## 目录约定

```text
src/
  assets/                 会被 webpack 处理的少量应用资源
  components/             React 外壳与可视化组件
    content/              结构化内容树运行时（ContentNodes / ContentLessonPage / 属性映射 / 共享脚本 / 页面工厂）
    lesson/               共享课程组件：页面骨架、课程侧栏、实验台、三关答题、题目模型小图
  features/               手写原生 React 课程实验（模型 + Hook + 组件 + 样式）
    counting/             1～5、6～10 的认识（五格阵 / 十格阵）
    place-value/          100以内数的认识、11～20、100以内加减法（数位积木 / 竖式 / 小棒与百数表）
    ten-strategy/         凑十法、破十法（十格圆片移入 / 拿走）
    fractions/            分数是什么（分数条）
    algebra/              和差问题（条形模型）
  content/
    pages/
      ordinary/           84 个结构化内容树模块（另有 9 页手写原生页面）
      boost/              76 个结构化内容树模块（另有 1 页手写原生页面）
      games/              11 个结构化内容树模块
    behaviors/            197 个页面行为模块（原内联脚本原样包进 run()，按页拆分）
  data/                   新应用使用的课程目录数据
  generated/              构建使用的 181 页清单（page-manifest.json）
  hooks/                  hash 路由等浏览器封装
  pages/
    ordinary/             93 个普通区 React 页面组件
    boost/                77 个拔高区 React 页面组件
    games/                11 个游戏区 React 页面组件
  static/site/            随站点发布的静态资源：assets/（公共样式与共享脚本）、boost/assets/（7 张原页校对图）、games/
  styles/                 新界面样式和响应式规则
  types/                  TypeScript 与静态资源类型
  page-runtime.tsx      按 data-page-id 懒加载页面的 React 运行时入口
  main.tsx                新应用入口

webpack.config.cjs        开发与生产构建配置
tests/games/              16 组游戏数学断言
scripts/                  依赖、内容与 Pages 产物校验脚本
dist/                     生产构建结果，不提交到 Git
.npmrc / .nvmrc           精确依赖与工具链约束
```

### 英文目录、文件名与 URL

源码目录、文件名、页面 URL 与静态资源路径只使用英文 slug（小写字母、数字、连字符）：

| 内容 | 源码位置 / 输出 URL | 示例 |
| --- | --- | --- |
| 普通区 93 页 | `ordinary/<catalog-id>.html` | `dist/ordinary/frac-intro.html` |
| 拔高区 77 页 | `boost/<english-topic-slug>.html` | `dist/boost/sum-difference-problems.html` |
| 游戏区 11 页 | `games/<english-game-slug>.html` | `dist/games/pattern.html` |
| 总目录入口 | `dist/catalog.html`（跳转到新首页） | `catalog.html` |
| 公共样式 / 共享脚本 | `src/static/site/assets/` → `dist/assets/` | `ordinary-lesson.css` |
| 拔高区原页图片 | `src/static/site/boost/assets/<slug>/<slug>-pNNN.jpg` | `boost/assets/counting-segments-and-shapes/…-p190.jpg` |
| 游戏区静态资源 | `src/static/site/games/` | `games/sokoban-game.css` |

`src/generated/page-manifest.json` 的 `sourcePath` 与 `outputPath` 均为上述英文路径；`src/data/catalog.json` 的 `href` 指向 `ordinary/<id>.html`；原 `小学/`、`拔高区/`、`游戏/`、`目录.html` 与中文图片名已全部移除，校验脚本会拒绝任何非 ASCII 的产物路径。

## 页面生成链路

181 个页面由 webpack 的 `PageManifestPlugin` 生成独立 HTML 外壳（`#root[data-page-id]` + 相对路径 `page-runtime`）；`page-runtime` 按页面 ID 懒加载 `src/pages/<kind>/page-xxx.tsx`。页面组件分两类：

1. **手写页面（10 页）**：`src/pages/<kind>/page-xxx.tsx` 直接组合 `src/features/` 下的模型、Hook 与实验组件。
2. **结构化内容树页面（171 页）**：`page-xxx.tsx` 只调用 `createContentPage(page, [行为模块...])`，内容来自 `src/content/pages/<kind>/page-xxx.ts` 的 `ContentPageDefinition`（元信息、样式引用、内容树、脚本顺序），交互行为来自 `src/content/behaviors/<kind>/page-xxx-N.ts`。

运行时，`ContentLessonPage` 渲染样式与 `ContentNodes`，并在挂载后按原顺序执行共享脚本（`shared-scripts.ts` 通过 `?raw` 从 `src/static/site/` 导入源码）与页面行为模块。页面 URL 与资源路径全部为英文 slug，清单、内容树链接、侧边栏、大厅脚本与拔高陪练脚本中的路径保持一致。

## 自动构建工作流

| 命令 | 用途 | 是否写盘 |
| --- | --- | --- |
| `npm start` | webpack 开发服务器与热更新，适合交互调试 | 是；开发构建同步写入 `dist/` |
| `npm run watch` | 生产模式持续监听源码，每次修改后自动生成可发布的 `dist/` | 是；只写入最新静态产物 |
| `npm run build` | 单次生产构建 | 是；输出到 `dist/` |
| `npm run check` | 依赖锁定、类型检查、内容断言、游戏断言、生产构建、Pages 产物校验 | 是；生成最终 `dist/` |

`npm run watch` 由 webpack 依赖图驱动。修改 React/TypeScript、`src/content/pages/`、`src/static/site/` 或样式都会触发重建。修改 `webpack.config.cjs`、`.npmrc`、依赖版本或 Node 工具链后，需要重启监听进程并重新安装锁定依赖。

## GitHub Pages 静态发布

- 路由使用 URL hash，例如 `#/` 和 `#/lab`，不需要服务端 history fallback。
- `output.publicPath` 为空字符串；运行时再按页面所在目录计算站点根，所有入口、页面块和资源都使用相对地址，因此同一份产物可在域名根目录或 `/xiaoxue-math-viz/` 子路径运行。
- `PageManifestPlugin` 为 181 个页面生成外层 HTML，webpack 同时生成 181 个按页懒加载的 `assets/chunks/page-*.js` 代码块。
- `CopyWebpackPlugin` 仅从 `src/static/site/` 复制 CSS、图片与共享脚本，并把 `src/catalog-entry.html` 复制为 `catalog.html`；`src/.nojekyll` 被显式复制为 `.nojekyll`。
- 构建结果顶层直接包含 `index.html`、`catalog.html`、`.nojekyll`、`favicon.svg`、`assets/`、`ordinary/`、`boost/` 和 `games/`，不把仓库根目录或工程文档一起发布。
- `.github/workflows/pages.yml` 在推送到 `main` 时执行 `npm ci` 与 `npm run check`，然后只上传 `dist/` 到 GitHub Pages。
- `npm run verify:pages` 会检查 181 个源码页面及其 React 组件、相对资源在 `/xiaoxue-math-viz/` 子路径下的可解析性、181 个页面代码块、`.nojekyll`、英文 slug URL 与全 ASCII 产物路径，并断言根目录没有残留任何旧源副本。

首次启用时，在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。之后推送 `main` 即自动发布，不需要手工提交 `dist/`。

## 响应式约束

- 所有文档声明响应式 viewport，布局宽度使用 `min(可用宽度, 上限)`，不依赖固定桌面宽度。
- 主要断点为 `1400px`、`1080px`、`900px`、`780px`、`600px` 和 `480px`：
  - `≥1400px` 桌面：课程侧栏（普通区）停靠为左侧栏，实验台保持“左控制 + 右舞台”双列；
  - `<1400px` 平板/窄桌面：课程侧栏改为抽屉，目录按钮固定在右上角（不再与左上角“返回目录”或课头重叠）；
  - `≤1080px`（iPad 竖屏与 1024 横屏）：普通区 `.lab-grid` 实验台改为单列，模型舞台获得完整可用宽度；
  - `≤900px`：普通区课头、三关卡片折为单列，顶部导航收进抽屉；
  - `≤780px`：手机布局（标题、页脚、分数/数位等模型进一步压缩）；
  - 推箱子关卡标签在 `601–1180px` 折成两行，避免横向滚动截断；拔高专题的手写装饰批注 `.scribble` 在 `≤1200px` 收起。
- 标题与间距使用 `clamp()`，网格使用 `minmax(0, 1fr)` 与 `min-width: 0`，图表和 Three.js 容器监听自身尺寸重绘；首页 `.topic-grid` 在 `≤1080px` 使用 `auto-fit`，单个课时的卡片自动铺满内容列。
- 宽内容只在自身容器内滚动或裁切，不给整页添加 `overflow-x: hidden` 来掩盖溢出；`.multiplication-workbench`、`.big-digit-strip`、`percent-grid` 等模型改为容器内自适应宽度。
- Three.js 画布脱离文档流并铺满具有明确最小高度的舞台，避免 canvas 的固有宽高比在窄屏或单栏布局中反向撑高容器。
- 桌面宽度但视口较矮（高度不超过 `820px`）时，课程侧栏取消 sticky，避免底部项目被视口截断。
- 响应式验收矩阵覆盖手机（`320×568`、`390×844`）、主流 iPad 竖屏/横屏（`768×1024`、`810×1080`、`820×1180`、`834×1194`、`1024×768`、`1024×1366`、`1080×810`、`1133×744`、`1180×820`、`1194×834`、`1366×1024`）与桌面（`1440×900`）；181 页 + 首页 + 实验台逐页审计页面横向溢出、内部滚动容器和侧栏按钮遮挡，结果均为 0 溢出、0 遮挡。

## 页面 React 化架构（181 / 181 页完成）

整站 181 页已全部成为 React 组件，按复杂度分两条路线，但共享同一套目录、页面清单、样式与校验工具：

### 1. 手写原生 React 实验（10 页）

普通区 `page-001`～`page-006`、`page-018`（凑十法）、`page-030`（分数是什么）、`page-051`（破十法）与拔高区 `page-026`（和差问题）。每页采用四层结构：

1. `src/features/<domain>/<name>-model.ts`：纯函数模型、随机出题器、三关题目数据（含 `QuizVisual` 描述的小图）。
2. `src/features/<domain>/use<Name>.ts`：状态与事件收敛成 Hook。
3. `src/features/<domain>/<Name>Lab.tsx`：只用共享组件拼装的实验台。
4. `src/pages/<kind>/page-xxx.tsx`：声明课头、学习章节与三关，使用 `CourseLessonLayout`、`LessonSection`、`QuizDeck`。

共享组件位于 `src/components/lesson/`：`LessonLayout`、`LabWorkbench`（8 个实验台 + `FractionStripLab` 复用）、`QuizDeck` + `QuizVisual`、`RangeControl`、`CourseSidebar`（全部 93 个普通区页面共用）。

### 2. 结构化内容树页面（171 页）

内容树最初由旧页面迁移转换生成，现在由 `scripts/build-content-pages.mjs` 按内容树刷新薄组件与注释；生成物分三层：

1. `src/content/pages/<kind>/page-xxx.ts`：`ContentPageDefinition` 纯数据模块，包含页面元信息、`styleLinks`（原 `<link>` 样式表引用）、`inlineStyles`（原 `<style>` 文本）、内容树 `content`（`ContentNode` 元组：`[标签, 属性表, 子节点]`，文本为字符串）与脚本顺序 `scripts`。
2. `src/content/behaviors/<kind>/page-xxx-N.ts`：每个原始内联脚本一个行为模块，原代码原样放在导出的 `run()` 中（`// @ts-nocheck`，文件内 `PAGE_BEHAVIOR_START` / `PAGE_BEHAVIOR_END` 标记用于测试还原源码）。
3. `src/pages/<kind>/page-xxx.tsx`：1～6 行薄壳，只做 `export default createContentPage(page, [行为模块...])`。

共享运行时位于 `src/components/content/`：

- `ContentLessonPage.tsx`：在组件内渲染样式表引用与内联样式，用 `ContentNodes` 渲染内容树，并在挂载时按原顺序执行共享脚本（`shared-scripts.ts`，做查询串归一化）与页面行为模块；`ordinary/*` 页面统一复用 React `CourseSidebar` 渲染课程侧栏（与手写页一致，目录数据只来自 `src/data/catalog.json`）。
- `ContentNodes.tsx` + `props.ts`：把内容树递归渲染为 React 元素；统一处理 `class/for/tabindex/inputmode` 等属性映射、布尔属性、SVG 驼峰属性、内联 `style` 字符串、表单 `defaultValue/defaultChecked`，并过滤表格结构标签里的空白文本节点。
- `createContentPage.tsx`：页面组件工厂，避免 171 个页面重复写外壳。

### 3. 校验与回归

- `scripts/lib/page-source.mjs` 的 `readPageSource()`、`renderPageHtml()` 会从内容树还原 HTML、从行为模块还原原始内联脚本，因此 `verify_ordinary_refactor.mjs` 仍对全部 93 个普通区页面校验 279 道题的答案顺序与 `requiredTopics`，`verify_direct_manipulation.mjs` 仍对 93 个普通区页面校验操作标记与交互契约，`tests/games/` 的 16 组断言仍读取页面真实脚本源码。
- `tests/lessons/content-pages.test.mjs` 守卫工程完整性：181 页全部登记在 `page-manifest.json` 且无迁移期字段（`headHtml`、`contentModule`、`migration`）、171 个结构化数据模块、197 个行为模块、10 个手写页面、不再存在 `LegacyPage`、`dangerouslySetInnerHTML`、`bodyHtml` 字段，并校验图标与样式无外部网络引用。
- 全部 209 个 `.tsx` 组件文件头部都必须有中文注释块（说明主要功能或学习内容），内容树页面的注释由 `scripts/build-content-pages.mjs` 按“区域 · 课名 / 学习内容 / 页面章节 / 组件职责”生成，并由同一测试守卫。
- 页面清单 `src/generated/page-manifest.json` 只包含 `id`、`kind`、`sourcePath`、`outputPath`、`title`、`description`、`componentModule` 与可选的 `dataModule`；`npm run verify:pages` 同时核对组件、数据模块与 181 个按页代码块。
- 文档只保留 `README.md`、`AGENTS.md`、`src/content/AGENTS.md` 与本架构文档；旧版 HTML 迁移脚本、历史审计与旧设计文档已清理。

新增或调整页面时：先在 `src/content/AGENTS.md` 对应流程中更新内容树/行为模块，或在 `src/features/` 编写手写实验组件；编辑 `page-manifest.json` 后运行 `node scripts/build-content-pages.mjs` 刷新内容树页面的薄组件与注释；最后运行 `npm run check` 并做浏览器回归。
