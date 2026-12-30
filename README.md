# 看得见的数学 · 小学数学可视化

**🔗 在线访问**：<https://damoqiongqiu.github.io/xiaoxue-math-viz/>

> **【特别声明】**
> 本项目 fork 自开源工程 [userheyy/xiaoxue-math-viz](https://github.com/userheyy/xiaoxue-math-viz)（原作者 [userheyy](https://github.com/userheyy)，原版在线地址：<https://userheyy.github.io/xiaoxue-math-viz/>）。
> 课程的选题体系、教学文案、交互设计与美术风格均来自原作者；当前仓库（<https://github.com/damoqiongqiu/xiaoxue-math-viz>）在此基础上完成了全站 React 化、英文工程路径、共享组件抽取、自动化校验与 iPad 响应式适配等重构，重构部分由本仓库维护者负责。
> 如果你只想体验原版，或对原始内容有建议，请直接前往原工程。

把人教版**小学 1–6 年级 12 册、93 个课内知识点**做成能点击、能拖动、能亲眼验证的交互画面，另配 **76 个拔高专题**与 **10 个思维训练游戏**。不追求覆盖所有题型，只把每个概念做透、做到能上手用。

---

## 1. 项目概览

### 1.1 项目定位

- **纯静态站点**：产物只有 HTML、CSS、JS、JSON 与图片，无后端、无数据库、无运行时 CDN，断网可用。
- **全站 React 19**：181 个页面全部是 React 组件（10 个手写实验页 + 171 个结构化内容树页）；首页目录、检索、可视化实验台使用 Ant Design 6 + ECharts 6 + Three.js。
- **讲义 + 直接操作 + 三关练习**：普通区每页包含概念讲解、可操作模型与三道递进挑战题（共 279 题）；拔高区每个专题包含讲解、可操作实验与合作探究；游戏区各游戏分难度档、自动出题、可无限刷。
- **顺序跟随人教版**：普通区顺序由 `src/data/catalog.json` 维护（年级 → 册次 → 单元）；拔高区与游戏区的顺序由页面清单与各自大厅行为模块维护。
- **用断言守正确性**：模型逻辑、题目答案顺序、页面直接操作契约、产物路径与组件注释均有自动化校验，全部挂入 `npm run check`。

### 1.2 内容规模

| 区域 | 页面数 | 组成 | 说明 |
| --- | --- | --- | --- |
| 普通区 `ordinary` | 93 | 84 个内容树页 + 9 个手写 React 页 | 1–6 年级 12 册，每页 3 道挑战题（共 279 题） |
| 拔高区 `boost` | 77 | 76 个内容树页（大厅 + 75 个专题）+ 1 个手写专题页（和差问题） | 大厅 `boost/hub.html` + 76 个专题 |
| 思维训练营 `games` | 11 | 11 个内容树页 | 大厅 `games/hub.html` + 10 个游戏 |
| **合计** | **181** | **171 个内容树页 + 10 个手写页** | 197 个页面行为模块、209 个 `.tsx` 组件文件 |

### 1.3 学习产品原则

1. **动手看懂**：改动一个关键条件，画面立即响应，并把变化说成一句数学话。
2. **闯关练会**：三关按「看懂画面 → 套用方法 → 换情境迁移」递进，即时判断、按需提示。
3. **模型即操作台**：控制栏只负责换题与快捷预设，核心步骤尽量在模型中通过点击、拖拽、摆放、涂色或逐步计算完成。
4. **不编造课程**：内容与顺序对照人教版教材和原版页面逐页保真，新增或调整必须走校验。

---

## 2. 当前状态

### 2.1 全站 React 化（181 / 181）

- 所有页面均由 `src/` 构建输出，仓库根目录不再保留静态 HTML 副本；`LegacyPage`、`dangerouslySetInnerHTML`、`bodyHtml` 字段及旧类型文件已全部移除。
- **10 个手写原生 React 实验页**：`src/features/` 内按「纯函数模型 + Hook + 实验组件」组织，覆盖 1～5、6～10、11～20、100 以内数的认识、凑十法、破十法、100 以内加减法（一/二）、分数是什么、和差问题。
- **171 个结构化内容树页面**：`ContentPageDefinition` 数据模块 + 生成的行为模块 + 共享 `ContentLessonPage` 运行时；页面组件是由 `createContentPage` 生成的薄壳。
- **197 个页面行为模块**：把原页面内联脚本收敛为 `run()` 函数，由 React 挂载生命周期按原顺序调用，保留起止标记供测试还原源码。

### 2.2 英文工程路径

- 目录、文件名、页面 URL 与资源路径全部为英文 slug（小写字母、数字、连字符）。
- 页面 URL：`ordinary/<catalog-id>.html`、`boost/<english-topic>.html`、`games/<english-game>.html`；首页为 `index.html`（站内「返回目录」直接链接 `../index.html`，不再经过跳转页）；`catalog.html` 仅作为兼容入口保留并跳转首页。
- 源码与静态资源不含任何非 ASCII 路径；`tests/lessons/content-pages.test.mjs` 与 `npm run verify:pages` 会拦截新增的非英文路径。

### 2.3 组件复用与统一交互

- **课程侧栏**：93 个普通区页面统一复用 React 组件 `CourseSidebar`。手写页由 `CourseLessonLayout` 挂载，内容树页由 `ContentLessonPage` 对 `ordinary/*` 自动挂载；目录数据只维护 `src/data/catalog.json` 一份，旧的侧栏注入脚本已删除。
- **实验台骨架**：10 个手写实验中有 9 个复用 `LabWorkbench` / `LabControls` / `LabStage` / `StatStrip` / `OptionButtons` / `ControlAction`；仅和差问题 `SumDifferenceLab` 因主题化布局保留自定义结构。
- **其他共享件**：`QuizDeck`（三关答题器）、`QuizVisual`（竖式、数位表、百数表、小棒、五格阵、十格阵、凑十圆点等小图）、`RangeControl`（滑杆）。
- **图标全部来自 npm**：统一使用 `@ant-design/icons@6.3.4`，随 webpack 打包进本地页面块，不引用任何远程字体、CDN 或在线图标服务。

### 2.4 首页与顶部导航

- 首页 `index.html`（`CatalogPage`）：
  - 主视觉标题为「**看得见的数学**」，配搜索框（按标题、年级、单元、动作、描述检索）；
  - 右侧「学习入口」卡片：有学习记录时展示「继续上次学习」，否则引导至「分数是什么」；下方提供「拔高专题 76」「思维训练营 10」两个入口；
  - 年级筛选栏（全部 / 一～六年级，每年级一套主题色与图标）+ 按册次、单元折叠的课程列表。
- 顶部一级导航（桌面端与抽屉端顺序一致）：
  1. 「小学数学全部」→ `#/`（当前页高亮）
  2. 「拔高专题」→ `boost/hub.html`
  3. 「思维训练营」→ `games/hub.html`
  4. 「可视化实验台」→ `#/lab`（位于最右侧）
- 窄屏下顶部导航收进右侧抽屉；首页与实验台之间使用 hash 路由（`#/`、`#/lab`）。

### 2.5 学习进度持久化

- 进入任意课程页（普通区 / 拔高区 / 游戏区）时，写入浏览器 `localStorage`：
  - 键：`math-viz:last-lesson`
  - 值：JSON `{ id, kind, title, href, subtitle, grade?, visitedAt }`
- 写入入口统一在 `src/data/learning-progress.ts`：
  - 内容树页面：`ContentLessonPage` 的 `useEffect` 记录；
  - 手写普通区页面：`CourseLessonLayout` 按 `currentId` 匹配目录后记录；
  - 手写拔高页 `boost/page-026.tsx`：自行调用 `rememberLesson`；
  - 首页点击课程卡片时也会立即更新，列表中返回首页即可看到「继续上次学习」。
- 兼容旧键 `math-viz:last-react-lesson`（仅存 catalog id），读取时会映射回目录条目；存储不可用（隐私模式、配额满）时静默降级，不影响页面渲染。

### 2.6 响应式与 iPad 适配

已按主流 iPad 竖屏 / 横屏视口逐页审计 181 页 + 首页 + 实验台：页面级横向溢出 0、侧栏按钮遮挡 0、非预期内部滚动 0（仅「几和第几」页设计上可横向滑动的队列条在 1024px 下保留 9px 内部滚动）。

- 目录侧栏在 `≥1400px` 桌面停靠；`<1400px` 平板改为抽屉，目录开关固定在右上角；
- `≤1080px` 普通区 `.lab-grid` 单列铺开，舞台获得完整宽度；首页目录卡片自适应列数；
- `≤900px` 普通区课头、三关卡片单列；顶部导航收进抽屉；
- `≤1200px` 拔高页手写批注 `.scribble` 收起；`≤1150px` 大数数位条收缩；
- 推箱子关卡标签在 `601–1180px` 折成 6×2 两行；拔高原页图片 `max-width: 100%`，乘法工坊、百分格等模型随容器自适应。

### 2.7 最近一次全量验收

`npm run check` 全部通过：

| 检查项 | 结果 |
| --- | --- |
| 依赖锁定检查 | 19 个直接依赖精确锁定，Node `24.22.1` / npm `11.19.1` |
| TypeScript 类型检查 | 通过（`tsc --noEmit`） |
| React 课程与守卫测试 | 5 个文件、27 条测试全部通过 |
| 普通区内容回归 | 93 页、279 道挑战题、`requiredTopics` 全部通过 |
| 直接操作契约 | 93 页操作标记与交互契约全部通过 |
| 游戏数学断言 | 16 组测试套件全部通过 |
| 生产构建 | webpack 5 编译成功，181 个按页代码块 |
| Pages 产物校验 | 4 个产物目录（`assets`/`ordinary`/`boost`/`games`）、英文 URL、全 ASCII 路径、`.nojekyll` 全部通过 |

---

## 3. 内容体系

### 3.1 普通区（93 页）

- 按 `src/data/catalog.json` 的 93 条记录排列：年级（一～六）→ 册次（上/下）→ 单元，保持教材学习顺序。
- 每页结构：紧凑课头（年级/单元、核心问题、印章）→ 第 1 个学习章节（直接操作实验台或主模型）→ 第 2 个章节（补充模型或三关练习）→ 「一句话记住」页脚。
- 93 页各保留 3 道挑战题，共 **279 题**；答案、顺序、提示与 `requiredTopics` 由 `scripts/verify_ordinary_refactor.mjs` 断言。
- 9 个手写页：`page-001`～`page-006`（数感与 20/100 以内加减法）、`page-018`（凑十法）、`page-030`（分数是什么）、`page-051`（破十法）；其余 84 页为内容树页。

### 3.2 拔高区（77 页）

- 1 个大厅 `boost/hub.html`（按能力分类、进度与筛选由行为模块生成）+ 76 个专题页，例如 `boost/sum-difference-problems.html`、`boost/proportional-allocation.html`、`boost/counting-segments-and-shapes.html`。
- 76 个专题覆盖：和差 / 和倍 / 差倍、工程与行程（相遇、追及、流水行船、列车过桥）、鸡兔同笼、盈亏、年龄、数阵、周期、计数与几何、浓度、比例、圆柱圆锥等。
- 手写页仅 `boost/page-026.tsx`（和差问题）；其余 76 页为内容树页（大厅 + 75 个专题），其中 31 个内容树专题加载拔高陪练脚本 `assets/boost-practice-coach.js`（提示文本按英文页面文件名匹配）。
- 保留 7 张原页校对图（`src/static/site/boost/assets/counting-segments-and-shapes/counting-segments-and-shapes-p190.jpg`～`p196.jpg`），由 `boost/counting-segments-and-shapes.html` 的 `details.source-pack` 动态引用。

### 3.3 思维训练营（11 页）

不绑定课本单元，每个游戏分 5 个难度档、自动出题、可无限刷：

| 游戏 | 页面 |
| --- | --- |
| 逻辑推理（排除法表格） | `games/logic-reasoning.html` |
| 找规律（20 种规律家族 + 11 个检测器） | `games/pattern.html` |
| 凑 24 点 | `games/make-24.html` |
| 数独 | `games/sudoku.html` |
| KenKen 数学数独 | `games/kenken.html` |
| 方块计数 | `games/block-counting.html` |
| 展开图推演 | `games/folding-nets.html` |
| 推箱子 | `games/sokoban.html` |
| 一笔画 | `games/euler-path.html` |
| 猜数字 | `games/guess-number.html` |
| 大厅 | `games/hub.html` |

游戏逻辑的 16 组断言位于 `tests/games/`，含「ported」对照测试：从行为模块还原页面真实脚本源码，抽取核心函数后与独立模型跑同一批断言。

### 3.4 可视化实验台

- 入口 `index.html#/lab`（`LabPage`）：Ant Design 控件联动 ECharts 柱状图与 Three.js 可旋转立方体，演示「看得见的数学」的交互方式。
- 状态区标注 181 页已完成 React 化。

---

## 4. 技术架构

### 4.1 技术栈

| 层 | 技术 | 职责 |
| --- | --- | --- |
| 界面 | React 19.3 + Ant Design 6.7 | 应用外壳、首页目录、检索、课程页外壳、共享课程组件 |
| 图标 | `@ant-design/icons` 6.3.4 | 全站 UI 图标（本地打包） |
| 二维可视化 | ECharts 6.1 | 实验台统计图与动态柱状图 |
| 三维可视化 | Three.js 0.188 | 实验台可旋转立方体与空间模型 |
| 构建 | webpack 5 + TypeScript 7 | 模块打包、页面外壳生成、按页懒加载、静态资源复制 |
| 测试 | Node.js 原生断言 | 数学契约、内容回归、直接操作契约、依赖与产物校验 |
| 工具链 | Node.js `24.22.1` + npm `11.19.1` | `.nvmrc` / `.npmrc` / `package-lock.json` 锁定 |

### 4.2 手写原生 React 实验（10 页）

每个实验按四层组织：

1. `src/features/<domain>/<name>-model.ts`：纯函数模型、随机出题器、三关题目数据（含 `QuizVisual` 小图描述）。
2. `src/features/<domain>/use<Name>.ts`：把状态与事件收敛成 Hook。
3. `src/features/<domain>/<Name>Lab.tsx`：用共享实验台组件拼装舞台与控件。
4. `src/pages/<kind>/page-xxx.tsx`：声明课头、学习章节与三关，组合 `CourseLessonLayout`、`LessonSection`、`QuizDeck`。

现有 domain：

- `counting/`：`FiveFrameLab`（1～5）、`TenFrameLab`（6～10）
- `place-value/`：`LooseSticksLab`（11～20）、`SticksAndHundredLab`（100 以内数的认识）、`PlaceValueBlocksLab`（100 以内加减法一）、`VerticalColumnsLab`（100 以内加减法二）
- `ten-strategy/`：`MakeTenLab`（凑十法）、`BreakTenLab`（破十法）、`TenStrategyParts`
- `fractions/`：`FractionStripLab`（分数是什么）
- `algebra/`：`SumDifferenceLab`（和差问题）

### 4.3 结构化内容树页面（171 页）

1. **数据模块** `src/content/pages/<kind>/page-xxx.ts`：`// @ts-nocheck` + `export const page: ContentPageDefinition = {...}`，包含 `id`、`sourcePath`、`title`、`description`、`styleLinks`、`inlineStyles`、`content`（`ContentNode` 元组 `[标签, 属性表, 子节点]`，文本为字符串）、`scripts`（共享脚本与页面行为顺序）。
2. **行为模块** `src/content/behaviors/<kind>/page-xxx-N.ts`：每个原内联脚本一个模块，代码原样放在 `export function run()` 内，带 `// <<<PAGE_BEHAVIOR_START>>>` / `// <<<PAGE_BEHAVIOR_END>>>` 标记，供 `scripts/lib/page-source.mjs` 还原源码给测试使用。
3. **页面组件** `src/pages/<kind>/page-xxx.tsx`：1～6 行薄壳，`export default createContentPage(page, [行为模块...])`，头部中文注释由 `scripts/build-content-pages.mjs` 生成。

共享运行时 `src/components/content/`：

- `ContentLessonPage.tsx`：渲染样式表引用与内联样式，用 `ContentNodes` 渲染内容树；`useLayoutEffect` 按 `page.scripts` 顺序执行共享脚本（`shared-scripts.ts`，key 会去掉 `?v=7` 之类查询串）与页面行为；`useEffect` 记录最近学习；对 `ordinary/*` 挂载 `CourseSidebar`。
- `ContentNodes.tsx` + `props.ts`：递归渲染内容树；处理 `class/for/tabindex/inputmode` 属性映射、布尔属性、SVG 驼峰属性、内联 `style`、表单 `defaultValue/defaultChecked`，并过滤表格结构标签中的空白文本节点。
- `createContentPage.tsx`：页面组件工厂，避免 171 个页面重复写外壳。
- `content-page.css`：内容树页面公共响应式补丁（`.scribble` 平板收起、图片自适应）。

### 4.4 共享组件与样式

- `src/components/lesson/`：`LessonLayout`（`LessonHero` / `LessonSection` / `OrdinaryLessonLayout` / `CourseLessonLayout`）、`CourseSidebar`（课程侧栏，停靠断点 1400px）、`LabWorkbench`（控件区 / 舞台 / 统计条 / 切换 / 预设按钮）、`QuizDeck`（三关答题器）、`QuizVisual`、`RangeControl`。
- `src/components/`：`App`、`AppHeader`、`CatalogPage`、`LabPage`、`InteractiveBarChart`、`SpatialCube`。
- `src/data/`：`catalog.json`（93 条课程目录）、`catalog.ts`（目录分组与年级主题）、`learning-progress.ts`（最近学习读写）。
- 公共样式：`src/styles/app.css`（应用外壳与响应式）、`src/components/lesson/*.css`、`src/components/content/content-page.css`、`src/static/site/assets/*.css`（普通区公共样式，随站点发布）。

### 4.5 页面生成链路

1. `src/generated/page-manifest.json` 是 181 页唯一清单：`id`、`kind`、`sourcePath`、`outputPath`、`title`、`description`、`componentModule`；内容树页面额外记录 `dataModule`。
2. webpack 的 `PageManifestPlugin` 为每页生成独立 HTML 外壳：`#root[data-page-id]`、相对路径的 `page-runtime` 脚本；样式由 React 组件运行时渲染。
3. `src/page-runtime.tsx` 按 `data-page-id` 懒加载 `src/pages/<kind>/page-xxx.tsx` 并挂载，每页一个异步 chunk（共 181 个）；首页 `index.html` 使用 `src/main.tsx` 入口。
4. `CopyWebpackPlugin` 把 `src/static/site/` 整体复制到 `dist/`，把 `src/catalog-entry.html` 复制为 `catalog.html`，并把 `src/.nojekyll` 复制为 `.nojekyll`。

### 4.6 URL 与资源路径约定

| 内容 | 源码位置 / 输出 URL | 说明 |
| --- | --- | --- |
| 首页 | `dist/index.html` | React 应用外壳（目录 + 实验台 hash 路由 `#/lab`） |
| 总目录入口 | `dist/catalog.html` | 跳转到 `./index.html` |
| 普通区 93 页 | `dist/ordinary/<catalog-id>.html` | id 取自 `src/data/catalog.json`，如 `ordinary/frac-intro.html` |
| 拔高区 77 页 | `dist/boost/<english-slug>.html` | 大厅 `boost/hub.html` + 76 个英文专题 slug |
| 游戏区 11 页 | `dist/games/<english-slug>.html` | 大厅 `games/hub.html` + 10 个游戏 |
| 页面组件 | `src/pages/{ordinary,boost,games}/page-NNN.tsx` | 171 个薄壳 + 10 个手写页 |
| 内容树 / 行为模块 | `src/content/pages/<kind>/page-NNN.ts`、`src/content/behaviors/<kind>/page-NNN-N.ts` | 171 个内容模块、197 个行为模块 |
| 公共脚本与样式 | `src/static/site/assets/` → `dist/assets/` | `ordinary-*.css`、`ordinary-lesson.js`、`boost-practice-coach.js` 等 |
| 拔高图片 | `src/static/site/boost/assets/counting-segments-and-shapes/…-p190.jpg`～`p196.jpg` | 7 张，全部英文名 |
| 游戏静态资源 | `src/static/site/games/` | `fold-game.bundle.js`、`sokoban-game.css`、`pattern-game.css`、`assets/sokoban/*.png` |

### 4.7 图标与外部资源约束

- 全站图标使用精确依赖 `@ant-design/icons@6.3.4`，涵盖：`AppHeader`（导航）、`CatalogPage`（年级、搜索、箭头）、`LabPage`（实验台与播放控制）、`CourseSidebar`（目录抽屉开关）、`QuizDeck`（得分星星与答对动效）、`LessonLayout`（「一句话记住」灯泡）。
- 如后续需要其他开源图标，必须通过 npm 精确版本安装（如 `@fortawesome/free-solid-svg-icons`）并同步 `package-lock.json`；禁止 `<link>` / `@import` 远程图标字体或 CDN。
- 守卫：`tests/lessons/content-pages.test.mjs` 校验 `@ant-design/icons` 依赖与 lockfile 版本一致，并扫描 `src/` 禁止 `http(s)://` 资源引用与远程字体地址；教学文案中的 emoji / 符号属于课程内容，改动需同步教学断言。

---

## 5. 目录结构

```text
.
├─ AGENTS.md                         给 AI/协作者的工程约束（编号章节）
├─ README.md                         本文件
├─ docs/
│  └─ frontend-architecture.md       前端架构说明
├─ scripts/
│  ├─ check-dependencies.mjs         依赖精确锁定与工具链检查
│  ├─ verify_ordinary_refactor.mjs   93 页 / 279 题 / 必保主题断言
│  ├─ verify_direct_manipulation.mjs 93 页直接操作契约断言
│  ├─ verify-pages-build.mjs         产物、英文 URL 与全 ASCII 路径校验
│  ├─ run-game-tests.mjs             依次运行 tests/games/verify_*.mjs
│  ├─ build-content-pages.mjs        刷新 171 个薄页面组件与中文注释
│  └─ lib/page-source.mjs            从内容树与行为模块还原 HTML/脚本（测试复用）
├─ tests/
│  ├─ lessons/                       27 条 React 课程模型、进度与迁移守卫测试
│  └─ games/                         16 组游戏数学断言
├─ src/
│  ├─ App.tsx / main.tsx             应用外壳与首页入口
│  ├─ page-runtime.tsx               181 页按 data-page-id 懒加载的入口
│  ├─ components/
│  │  ├─ content/                    内容树运行时（ContentNodes / ContentLessonPage / 工厂 / 共享脚本 / 属性映射 / CSS）
│  │  ├─ lesson/                     共享课程组件（布局 / 侧栏 / 实验台 / 三关 / 小图 / 滑杆）
│  │  └─ 应用外壳与可视化组件（AppHeader / CatalogPage / LabPage / InteractiveBarChart / SpatialCube）
│  ├─ features/                      10 个手写实验的模型 + Hook + 实验台 + 样式
│  ├─ content/
│  │  ├─ AGENTS.md                   内容树与行为模块目录专项约束（编号章节）
│  │  ├─ pages/{ordinary,boost,games}/     171 个 ContentPageDefinition 数据模块
│  │  └─ behaviors/{ordinary,boost,games}/ 197 个行为模块（run()）
│  ├─ data/
│  │  ├─ catalog.json                93 个普通区知识点目录（年级/册次/单元/英文 URL）
│  │  ├─ catalog.ts                  目录分组与年级主题
│  │  └─ learning-progress.ts        最近学习记录（localStorage）
│  ├─ generated/page-manifest.json   181 页构建清单
│  ├─ hooks/useHashRoute.ts          hash 路由
│  ├─ pages/{ordinary,boost,games}/  181 个按页懒加载 React 页面组件
│  ├─ static/site/
│  │  ├─ assets/                     普通区公共样式、共享脚本
│  │  ├─ boost/assets/               7 张英文命名原页校对图
│  │  └─ games/                      游戏脚本、样式与贴图
│  ├─ styles/app.css                 应用样式与响应式断点
│  └─ types/                         TypeScript 类型与静态资源声明
├─ package.json / package-lock.json / .nvmrc / .npmrc / tsconfig.json / webpack.config.cjs
├─ .github/workflows/pages.yml       GitHub Pages 构建与发布
└─ dist/                             webpack 产物（不提交，部署只用它）
```

---

## 6. 本地开发

### 6.1 环境与版本锁定

- Node.js 精确锁定 `24.22.1`（`.nvmrc`、`package.json#engines`），npm 精确锁定 `11.19.1`（`packageManager`）。
- `.npmrc` 启用 `engine-strict=true`、`save-exact=true`、`package-lock=true`；依赖声明不允许 `^` / `~`。
- 若本机默认 Node 不是 `24.22.1`，先切换：

```bash
export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$PATH"
node -v   # v24.22.1
npm -v    # 11.19.1
```

### 6.2 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm ci` | 按 `package-lock.json` 干净安装全部精确依赖 |
| `npm start` | webpack 开发服务器（热更新，`http://localhost:4173/`，同步写 `dist/`） |
| `npm run watch` | 持续生产构建，监听 `src/` 变化自动写出可发布的 `dist/` |
| `npm run build` | 单次生产构建，输出 `dist/` |
| `npm run check` | 全量验收：依赖 + 类型 + React 测试 + 内容回归 + 直接操作 + 游戏断言 + 构建 + 产物校验 |
| `npm run check:deps` | 依赖版本声明、lockfile、已安装模块、Node/npm 版本检查 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:react` | `node --test tests/lessons/*.test.mjs`（5 文件 27 条） |
| `npm run test:content` | 普通区 93 页 / 279 题内容回归 + 93 页直接操作契约 |
| `npm run test:games` | 运行 16 组游戏断言（`tests/games/verify_*.mjs`） |
| `npm run verify:pages` | 校验 `dist/` 的目录结构、英文 URL、ASCII 路径、资源引用、`.nojekyll` 与 181 个按页代码块 |

### 6.3 开发与监听说明

- `npm start` 用于交互调试；`npm run watch` 用于持续生成可部署产物，二者都会写 `dist/`。
- 修改 `src/` 下的 React/TS、内容树、行为模块、样式或静态资源会触发重建；修改 `webpack.config.cjs`、依赖或 Node 版本后需重启监听并重新 `npm ci`。
- `dist/` 是生成物，**不要手工修改**。

### 6.4 单项校验顺序

```bash
npm run check:deps
npm run typecheck
npm run test:react
npm run test:content
npm run test:games
npm run build && npm run verify:pages
```

---

## 7. 质量保障

### 7.1 `npm run check` 执行顺序

1. `check:deps`：依赖声明与 lockfile 精确一致、Node/npm 版本符合、`.npmrc` 三项开关启用。
2. `typecheck`：全仓库 TS/TSX 类型检查。
3. `test:react`：5 个测试文件、27 条测试。
4. `test:content`：`verify_ordinary_refactor.mjs`（93 页 / 279 题）+ `verify_direct_manipulation.mjs`（93 页直接操作契约）。
5. `test:games`：16 组游戏数学断言。
6. `build`：webpack 生产构建（181 个按页代码块）。
7. `verify:pages`：产物结构、URL、资源、ASCII 路径与 `.nojekyll`。

### 7.2 React 课程与守卫测试（27 条）

| 文件 | 条数 | 覆盖内容 |
| --- | --- | --- |
| `tests/lessons/content-pages.test.mjs` | 6 | 181 页全为 React、无 LegacyPage / HTML 字符串；171 个内容树 + 197 个行为模块可还原；209 个 `.tsx` 文件头部中文注释；英文 slug 与全 ASCII 路径；图标 / 样式只来自 npm 本地模块；普通区复用共享 `CourseSidebar` |
| `tests/lessons/react-lessons.test.mjs` | 6 | 分数条与和差问题模型、随机范围、三关答案与顺序 |
| `tests/lessons/number-sense-lessons.test.mjs` | 9 | 6 个手写数感页的模型、随机出题、三关顺序、直接操作状态转换 |
| `tests/lessons/ten-strategy-lessons.test.mjs` | 4 | 凑十法 / 破十法模型状态机、随机题约束、三关顺序 |
| `tests/lessons/learning-progress.test.mjs` | 2 | 最近学习记录读写、旧键兼容、非法存储过滤、标题清理 |

### 7.3 内容与直接操作回归

- `scripts/lib/page-source.mjs` 的 `readPageSource()` 与 `renderPageHtml()` 能从内容树还原 HTML、从行为模块还原原始内联脚本，因此内容保真、直接操作与游戏逻辑断言都直接针对页面真实数据与脚本运行。
- `verify_ordinary_refactor.mjs` 检查：每页 1 个 `h1`、≥2 个核心章节、3 张挑战卡、答案顺序、`requiredTopics`、本地资源存在、内联脚本语法正确、无重复 `id`。
- `verify_direct_manipulation.mjs` 检查 93 个普通区页面：手写页在 `reactSources` 中核对操作标记与交互契约；内容树页在还原后的 HTML 中核对 `data-direct-manipulation` 标记、契约字符串与禁止泄露项。

### 7.4 游戏数学断言（16 组）

- 16 组套件位于 `tests/games/verify_*.mjs`，覆盖各游戏出题器的唯一解 / 可解性、线索一致性与「ported」逻辑对照。
- 「ported」测试直接从 `src/content/behaviors/games/page-xxx-N.ts` 还原原脚本源码，抽取核心函数后跑同一批断言，证明页面逻辑与独立模型一致。

### 7.5 响应式验收

- 断点：`1400px`（侧栏停靠 / 抽屉）、`1080px`（实验台单列、目录卡片自适应）、`900px`（课头 / 三关单列、导航抽屉）、`780px`、`600px`、`480px`。
- 已审计视口：`320×568`、`390×844`、`768×1024`、`810×1080`、`820×1180`、`834×1194`、`1024×768`、`1024×1366`、`1080×810`、`1133×744`、`1180×820`、`1194×834`、`1366×1024`、`1440×900`。
- 结论：181 页 + 首页 + 实验台在 `768/820/1024/1180/1366` 等 iPad 视口下页面级横向溢出 0、侧栏按钮遮挡 0、非预期内部滚动 0；`390` 手机回归通过。

### 7.6 静态产物校验（`verify:pages`）

- 检查 `dist/` 必须含 `index.html`、`catalog.html`、`.nojekyll`、`favicon.svg` 与 4 个目录 `assets/`、`ordinary/`、`boost/`、`games/`；
- 检查 `ordinary` 93 个、`boost` 77 个、`games` 11 个 HTML，以及 181 个 `assets/chunks/*.js` 页面块；
- 检查所有页面 URL 匹配 `^(ordinary|boost|games)/[a-z0-9-]+\.html$`，递归检查 `dist/` 无任何非 ASCII 路径；
- 检查每页资源相对引用在 GitHub Pages 子路径 `/xiaoxue-math-viz/` 下可解析；
- 检查项目根目录没有残留旧源目录 / 入口。

---

## 8. 构建与部署

### 8.1 GitHub Pages 工作流

- `.github/workflows/pages.yml` 在推送到 `main` 时：`actions/checkout` → `setup-node`（`.nvmrc`）→ 安装 `npm@11.19.1` → `npm ci` → `npm run check` → 上传 `dist/` → 部署 Pages。
- 任何断言、类型或产物检查不通过都不会发布。
- **注意**：本地 `git commit` 本身不会自动构建 `dist/`，仓库也不提交 `dist/`；只有 `git push` 到 `main` 才会触发 Actions 构建并部署。本地要看最新构建需手动 `npm run build`（或 `npm run watch`）。

### 8.2 `dist/` 产物结构

```text
dist/
├─ index.html          新首页（React 目录 + 实验台）
├─ catalog.html        总目录入口（跳转 index.html）
├─ .nojekyll
├─ favicon.svg
├─ assets/             app/page-runtime 脚本与样式、chunks/page-*.js（181 个）、公共 CSS/JS
├─ ordinary/           93 个普通区页面
├─ boost/              77 个拔高页面 + assets/<slug>/ 图片
└─ games/              11 个游戏页面 + fold-game.bundle.js / 游戏 CSS / assets/sokoban/
```

### 8.3 子路径部署

- `output.publicPath` 为空，所有资源用相对路径；`page-runtime.tsx` 运行时把异步 chunk 的公共路径指向站点根 `assets/`，因此在域名根目录或 `/xiaoxue-math-viz/` 子路径下都可运行。
- 首页使用 URL hash 路由（`#/`、`#/lab`），无需服务端 history fallback。

### 8.4 首次启用

在 GitHub 仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**；之后推送 `main` 自动构建发布，无需提交 `dist/`。`dist/` 也可直接交给任意静态服务器或对象存储。

---

## 9. 文档与协作

### 9.1 文档索引

| 文件 | 内容 |
| --- | --- |
| [`AGENTS.md`](AGENTS.md) | 工程总约束：命令、架构、编码规范、修改流程、校验地图（编号章节） |
| [`src/content/AGENTS.md`](src/content/AGENTS.md) | 内容树与行为模块目录专项约束（编号章节） |
| [`docs/frontend-architecture.md`](docs/frontend-architecture.md) | 工具链锁定、目录约定、英文 URL 方案、页面生成链路、React 化架构、响应式约束 |

### 9.2 协作约定摘要

- 所有 `.tsx` 组件文件头部必须有中文注释块，说明主要功能或学习内容；内容树页面注释由生成脚本自动维护。
- 不引入 `LegacyPage`、`dangerouslySetInnerHTML`、HTML 字符串数据模块或中文路径。
- 不手工重排生成的 `src/content/pages/**` 与 `src/content/behaviors/**`；行为模块保留起止标记，测试依赖它还原源码。
- 学习进度只允许通过 `src/data/learning-progress.ts` 读写，新增页面必须接入同一套记录，不要另建存储键。
- 改完代码至少运行 `npm run check`；改动页面渲染 / 样式后，再按 7.5 的 iPad / 手机视口做浏览器检查。

### 9.3 常见修改入口速查

| 任务 | 主要改动位置 | 需要跑的校验 |
| --- | --- | --- |
| 修改手写实验课（10 页） | `src/features/<domain>/` + `src/pages/<kind>/page-xxx.tsx` | `typecheck`、`test:react`、`test:content`、`build`、浏览器 |
| 修改内容树页的文案 / 结构 | `src/content/pages/<kind>/page-xxx.ts` | `test:content`、`test:react`、浏览器 |
| 修改内容树页的交互 | `src/content/behaviors/<kind>/page-xxx-N.ts`（保留标记） | 对应 `test:content` / `test:games`、浏览器 |
| 修改共享组件 / 样式 | `src/components/**`、`src/styles/app.css`、`src/static/site/assets/*.css` | `typecheck`、`test:react`、`build`、iPad / 手机浏览器 |
| 修改目录顺序 / 链接 | `src/data/catalog.json`、`src/components/lesson/CourseSidebar.tsx`、`src/components/CatalogPage.tsx` | `test:react`（英文路径、注释）、`verify:pages` |
| 新增或重命名页面 | 更新 `page-manifest.json`、目录、内容 / 行为模块、页面组件、`verify_*` 与测试计数 | `node scripts/build-content-pages.mjs`（内容树页）+ 全量 `npm run check` + 浏览器导航回归 |

---

## 10. 许可与致谢

- 本项目沿用 [MIT](LICENSE) 许可。
- 原始课程与设计版权归原作者 [userheyy](https://github.com/userheyy) 及 [xiaoxue-math-viz](https://github.com/userheyy/xiaoxue-math-viz) 贡献者所有，详见文件头部的【特别声明】。
