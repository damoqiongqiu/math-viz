# AGENTS.md — math-viz 工程协作指南

## 1. 文件定位与阅读顺序

### 1.1 适用范围

本文件面向所有在本仓库工作的 AI 编程代理与人类协作者，约束范围覆盖根目录全部源码、脚本、测试、静态资源与文档。开始任何改动前先读完本文件；修改 `src/content/**` 前还必须阅读 [`src/content/AGENTS.md`](src/content/AGENTS.md)。

### 1.2 推荐阅读顺序

1. 本文件（工程约束与修改流程）
2. [`README.md`](README.md)（项目定位、特色、内容与题库规模）
3. [`src/content/AGENTS.md`](src/content/AGENTS.md)（内容树与行为模块专项规则）
4. [`docs/frontend-architecture.md`](docs/frontend-architecture.md)（目录约定、URL 方案、生成链路、响应式约束）
5. 涉及具体页面时：对应 `src/pages/**`、`src/content/**`、`src/features/**` 或 `src/data/**` 源码

### 1.3 核心事实速览

| 项目 | 现状 |
| --- | --- |
| 页面总数 | 1006：人教版课程 94、苏教版课程 128、北京版 1–6 年级 110、沪教版 1–5 年级 72、北师大版 1–6 年级 110、青岛版 1–6 年级 111、青岛版（五四制）1–5 年级 94、西南大学版 1–6 年级 90、冀教版 1–6 年级 82、独立目录页 9、在线试卷页 9、知识点思维导图页 9、拔高区 77（大厅 + 76 专题）、游戏区 11（大厅 + 10 游戏） |
| 教材覆盖 | 9 套小学数学教材，104 册，891 个课内知识点；全部页面为 `src/pages/**` 下 React 组件（1006 / 1006） |
| 页面路线 | 结构化内容树页 285（人教 84、苏教 114、拔高 76、游戏 11）；手写原生 React 实验页 25（人教 10、苏教 14、拔高 1）；试点互动课程页 669（7 个版本）；共享功能页 27（目录/试卷/导图各 9）；`src/pages/**` 合计 1006 个页面组件、`.tsx` 文件 1057 个 |
| 内容 / 行为模块 | 285 个 `ContentPageDefinition` 数据模块（renjiao 84 / sujiao 114 / boost 76 / games 11）；345 个行为模块（`run()`：renjiao 110 / sujiao 148 / boost 77 / games 10） |
| 教材版本 | 人教版（`catalog.json`，94）/ 苏教版 2024 审定版（`catalog-sujiao.json`，128）/ 北京版 2024 新教材（`catalog-beijing.json`，110）/ 沪教版五四制 2024 新教材（`catalog-shanghai.json`，72）/ 北师大版（`catalog-beishida.json`，110）/ 青岛版六三制（`catalog-qingdao.json`，111）/ 青岛版五四制（`catalog-qingdao54.json`，94）/ 西南大学版（`catalog-xinan.json`，90）/ 冀教版（`catalog-jijiao.json`，82）；首页路由 `#/`、`#/sujiao`、`#/beijing`、`#/shanghai`、`#/beishida`、`#/qingdao`、`#/qingdao54`、`#/xinan`、`#/jijiao`；元数据唯一来源 `src/data/edition-meta.ts` |
| 题库 | 三关挑战 891 页 × 3 = 2,673 题；单元综合练习 891 页 × 6 屏 × 6 题 = 32,076 题（基础巩固 3 屏 / 变式提升 2 屏 / 综合应用 1 屏；40 类生成器 `generators-*.ts`，891 条 `specs.ts` 配方）；在线检测卷 1,051 套（期中/期末 208 套 × 32 题 + 单元测试卷 843 套 × 20 题 = 23,516 题）；各地区真题库 394 套（2024—2025 / 2025—2026 / 2026—2027 学年，点击生成 32 题仿真训练卷）；10 个游戏 5 档自动出题 |
| 在线检测卷 | 9 页 `<edition>/exam.html`：104 册中/期末共 208 套（每册期中、期末各 1 套，六大题 32 小题 100 分，60/80/90 分钟）+ 九版单元测试卷 843 套（人教 94、苏教 117、北京 96、沪教 69、北师大 107、青岛 108、青岛五四 90、西南大学 88、冀教 74；四大题 20 小题每题 5 分 100 分，40/45/50 分钟；ID `<edition>-g<1-6>-<shang|xia>-u<单元序号>`）。组件 `ExamPaperPage`、`RegionalPaperBank`；数据 `exam-scopes.ts`（范围、轻量统计 helper）、`exams.ts`（出题/缓存/`getRegionalExamPaper`）、`exam-grade.ts`（阅卷）、`regional-papers.ts`；支持在线作答、计时、进度、自动阅卷、逐题解析、重做与 `localStorage` 最好成绩 `math-viz:exam-best`；目录页每册「期中/期末检测卷」`.cd-exam-link` 指向 `exam.html?select=<期中/期末标准卷 id>` 选试卷页（标准检测卷 + 同册同阶段地区真题卷），选择具体试卷后再进入 `?paper=` 作答 |
| 试点课程 | 669 页（冀教 82、西南大学 90、青岛 111、青岛五四 94、北师大 110、北京 110、沪教 72）：页面为 `createPilotLessonPage(key)` 薄壳 + 共享 `PilotLessonPage` / `PilotLabs`（9 类基础舞台）/ `PilotLabsAdvanced`（13 类高级舞台，含用字母表示、等量代换、按比分配、解比例、长方体/圆柱/圆锥等）；数据由 `pilot-lessons-factory.ts` 的 `S`、`createPilotLessonFactory` / `createPilotLessonFactoryWithKicker` 生成，分布在 `pilot-lessons.ts`（北京一年级 16 + 上海一年级 13）与 `pilot-lessons-{beijing,shanghai,beishida,qingdao,qingdao54,xinan,jijiao}.ts`；每页 3 张挑战卡 + 6 屏单元综合练习 + `CoursePager` |
| 思维导图 | 9 页 `<edition>/mindmap.html`；`src/data/mindmap.ts` 从九版目录生成 104 册 / 891 个知识点；`layoutMindMap()` 确定性布局、`wrapMindMapText()` 两行折行；`MindMapPage.tsx/.css` 支持 `?book=g<1-6>-<shang|xia>`、单元折叠（点击 / Enter / Space）、折叠/展开全部、导图/大纲视图（≤1023px 默认大纲）、打印；入口在首页学习入口卡片、目录页年级标题栏 `.cd-grade-map`「X年级思维导图 →」、每册标题行 `.cd-volume-map`「本册思维导图」 |
| 数学小史 | 32 个主题 / 48 屏，每个主题唯一挂在 1 个课程页（共 32 页）；数据 `src/data/math-history.ts`，图片位于 `src/static/site/assets/history/`，每屏含短段落、图片、图注、作者/许可与维基来源 |
| 主题与电视遥控器 | dark / light 双主题，默认 dark；`src/theme.ts` + `ThemeProvider.tsx` 管理 `math-viz:theme`（localStorage）+ Cookie `math-viz-theme` 回退；首页提供开关，其他 1006 页通过 `storage` 事件与首屏引导脚本跟随；`src/tv-remote.ts` / `.css` 在 `main.tsx` 与 `page-runtime.tsx` 调用 `initTvRemote()`，TV 模式（`?tv=1` / TV UA / 遥控器键码）启用方向键空间导航、屏幕数字键盘与滑杆调节 |
| 客户端状态与搜索 | `src/storage/client-store.ts`：IndexedDB `math-viz-client` v1（activity / searchHistory / searchEntries / searchPostings / meta）、localStorage 镜像、Cookie `math-viz-theme` 与 `math-viz-edition`；`src/data/search-engine.ts` 分词 + 倒排 + 加权排序；`scripts/build-search-index.mjs` 生成 979 条搜索语料（891 课程 + 77 拔高 + 11 游戏），首页 `CatalogPage` 搜索面板 + 最近搜索/最近看过 |
| 三维渲染 | 运行时 `ice3@0.2.5`（WebGL2）；实验台 `SpatialCube`、苏教版 `cube-observer-ice3.ts` 等使用程序化几何；3D 模型资产使用自研 [ICE3 Studio](https://github.com/ice-3d/ice3-studio) 导出 Prepared GLB / Runtime Tileset 后放入 `src/static/site/assets/models/<name>/` |
| 生产构建 | webpack 5.114 + TypeScript 7.1；`splitChunks` 仅拆分异步页面块（React / AntD / 图表引擎 / practice / pilot 数据 / lesson / content / features / app / styles），共享 chunk 与按页 chunk 都输出到 `assets/chunks/`（按页块 `page-*.js` 1006 个，共享块数字命名），异步样式输出到 `assets/css/`；`LabPage` 懒加载；`dist/` 约 25MB，首页 `app.js` 约 1.0MB（gzip 约 315KB）；每页 HTML 首屏内联关键样式 + `#page-boot` 骨架屏；每页输出唯一 TDK（title/description/keywords）、canonical、OG/Twitter 与 JSON-LD，构建产出 `sitemap.xml`/`robots.txt` 与自包含的自定义 `404.html`（无相对资源引用、九版目录入口、主题引导脚本、`noindex`）；GA4 测量 ID `G-JKXQ80HN01` 注入首页与全部生成页；首页页脚 GitHub 图标链接（`__GITHUB_URL__`） |
| 校验入口 | `npm run check`（依赖锁定 + 类型检查 + 14 文件 61 条 React 测试 + 93 页/279 题内容回归 + 93 页直接操作契约 + 16 组游戏断言 + 生产构建 + 产物校验）；浏览器全量回归 9 组 31,533 条断言 |

## 2. 工具链与命令

### 2.1 版本锁定与 shell 注意

- Node.js 必须为 `24.22.1`，npm 必须为 `11.19.1`（`.nvmrc`、`.npmrc`、`package-lock.json`、`package.json#engines`、`packageManager` 已锁定）。
- 依赖为 18 个精确版本（6 个运行时依赖 + 12 个开发依赖），只能写精确版本（`save-exact=true`），不要写 `^`、`~`、`latest`。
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
| `npm run build` | 单次生产构建（自动执行 `prebuild` → `build:dark` + `build:search-index`） | 检查构建/产物前 |
| `npm run build:dark` | 生成课程页共享深色样式与共享变量表 | 改共享课程 CSS 后 |
| `npm run build:search-index` | 生成 `src/generated/search-index.json` | 课程/拔高/游戏页面或目录变动后（pre 脚本会自动执行） |
| `npm run version:bump -- <patch\|minor\|major\|x.y.z>` | 按 SemVer 更新 `package.json` 并同步 `package-lock.json`（支持 `--dry-run`） | 发布/里程碑节点 |
| `npm run typecheck` | `tsc --noEmit` | 任何 TS/TSX 改动 |
| `npm run test:react` | `tests/lessons/*.test.mjs`（14 文件 61 条） | 数据、模型、内容、路径、版本、练习/试卷、配色、导图、搜索、主题改动 |
| `npm run test:content` | 93 页 279 题内容回归 + 93 页直接操作契约 | 内容树页面/行为/校验脚本改动 |
| `npm run test:games` | 16 组游戏断言 | 游戏行为/游戏断言改动 |
| `npm run verify:pages` | 校验 `dist/` 结构、HTML 数、按页与共享 chunk、URL、相对资源、ASCII 路径 | 构建后或改路径/静态资源后 |
| `npm run check` | 以上全部串联 | **提交前必须全绿** |
| `npm run check:deps` | 依赖版本声明、lockfile 与 Node/npm 锁定检查 | 改依赖或 `package.json` 后 |

### 2.3 完成定义（DoD）

1. `npm run check` 全绿；不得跳过任何子项或用修改校验脚本的方式掩盖失败。
2. 改动页面渲染/样式/响应式时：按 7.3 执行浏览器回归（至少 `pages,theme,audits`，发布前全量 9 组），无控制台错误、无页面横向溢出、无文字裁切。
3. 改动了内容/题目/顺序/数据时：`test:react`、`test:content`（及涉及游戏时的 `test:games`）同步通过。
4. 改动了文档所述事实（页面数、版本数、题库规模、测试数、断点、URL、构建体积）时：同步更新 `README.md`、本文件与 `docs/frontend-architecture.md`；README 只描述当前真实状态，不写 changelog/日期流水账。

## 3. 目录与职责地图

### 3.1 顶层

- `src/`：全部源码；`dist/` 是 webpack 生成物，**禁止手工编辑**。
- `scripts/`：依赖检查、内容/直接操作/产物断言、深色样式与搜索索引生成、版本递增。
- `tests/lessons/`：14 个文件 61 条课程模型与守卫测试；`tests/games/`：16 组游戏数学断言；`tests/browser/`：9 组 Playwright 端到端回归。
- `docs/`：架构文档 `docs/frontend-architecture.md` 与首页截图 `docs/screenshot-home.png`；`AGENTS.md`、`README.md`：协作入口与项目说明。

### 3.2 `src/` 结构

```text
src/
  App.tsx / main.tsx            首页应用（CatalogPage + 懒加载 LabPage + #/lab 路由）
  page-runtime.tsx              1006 页按 #root[data-page-id] 懒加载的 React 入口
  components/
    content/                    内容树运行时（ContentNodes / ContentLessonPage / createContentPage / props / shared-scripts / content-page.css）
    lesson/                     共享课程组件（LessonLayout / SujiaoLessonLayout / CourseCatalogPage / CoursePager / ExamPaperPage / RegionalPaperBank / MindMapPage / PilotLessonPage / PilotLabs / PilotLabsAdvanced / EditionDropdown / LabWorkbench / QuizDeck / QuizVisual / RangeControl / UnitPracticeSection 等）
    AppHeader / CatalogPage / LabPage / InteractiveBarChart / SpatialCube
  features/                     人教版手写实验特性库：counting、place-value、ten-strategy、fractions、algebra
  features/sujiao/              苏教版独立手写特性库（含 cube-observer 等）
  content/
    AGENTS.md                   内容树与行为模块目录专项规则
    pages/renjiao/              84 个内容树数据模块
    pages/sujiao/               114 个苏教版独立内容树数据模块
    pages/boost/                76 个数据模块（大厅 + 75 专题）
    pages/games/                11 个数据模块（大厅 + 10 游戏）
    behaviors/{renjiao,boost,games,sujiao}/  345 个行为模块（110 / 77 / 10 / 148）
  data/
    edition-meta.ts             9 版元数据唯一来源（EDITION_IDS / EDITIONS / getEditionMeta / EDITION_IDS_PATTERN）
    catalog.ts / catalog*.json  九版目录（renjiao 94、sujiao 128、beijing 110、shanghai 72、beishida 110、qingdao 111、qingdao54 94、xinan 90、jijiao 82）
    pilot-lessons*.ts           试点课程数据（工厂 + 7 个版本文件，合计 669 页）
    mindmap.ts / math-history.ts / learning-progress.ts / search-engine.ts
    practice/                   specs.ts、generators*.ts、index.ts、exams.ts、exam-scopes.ts、exam-grade.ts、regional-papers.ts、answer.ts、rng.ts
  storage/client-store.ts       IndexedDB / localStorage 镜像 / Cookie 工具
  pages/
    {renjiao,sujiao,beijing,shanghai,beishida,qingdao,qingdao54,xinan,jijiao}/  891 课程页组件
    {catalog,exam,mindmap}/      每目录 9 个共享薄壳（共 27 页）
    boost/ 77、games/ 11
  static/site/
    assets/                      人教版 renjiao-* / 苏教版 sujiao-* 独立样式与共享脚本、history/ 历史图片
    boost/assets/                7 张英文命名原页校对图
    games/                       游戏脚本、样式与贴图
  styles/                        design-base.css、app.css、course-dark.css、course-dark.generated.css
  theme.ts / theme-boot.js / tv-remote.ts
  generated/                     page-manifest.json、search-index.json、shared-course-vars.json
```

### 3.3 页面 URL 与产物

| 类型 | URL / 位置 | 备注 |
| --- | --- | --- |
| 首页 | `dist/index.html` | `CatalogPage` 单屏落地页 + `LabPage`（hash `#/lab`）；九版首页路由见 1.3 |
| 根目录入口 | `dist/catalog.html` | 由 `src/catalog-entry.html` 复制，默认跳转 `sujiao/catalog.html` 并保留查询串 |
| 九版课程页 | `dist/<edition>/<slug>.html` | 文件数：renjiao 94、sujiao 128、beijing 110、shanghai 72、beishida 110、qingdao 111、qingdao54 94、xinan 90、jijiao 82 |
| 独立目录 / 试卷页 / 导图页 | `dist/<edition>/catalog.html`、`exam.html`、`mindmap.html` | 各 9 页；`exam.html` 支持 `?paper=<edition>-g<1-6>-<shang\|xia>-<mid\|final\|u<单元序号>>` 与 `?paper=reg-…`；`mindmap.html` 支持 `?book=g<1-6>-<shang\|xia>` |
| 拔高 / 游戏 | `dist/boost/<slug>.html`、`dist/games/<slug>.html` | 大厅 `boost/hub.html`、`games/hub.html` |
| 页面脚本 | `dist/assets/app.<hash>.js`、`page-runtime.<hash>.js` | 首页入口；`page-runtime` 被所有生成页以相对路径引入 |
| 按页与共享块 | `dist/assets/chunks/page-*.js`（1006 个）+ 共享 chunk | 共享 chunk 由 `splitChunks` 按复用关系生成，数字命名；公共异步样式在 `assets/css/` |
| 静态资源 | `dist/assets/`、`dist/boost/assets/`、`dist/games/`、`dist/search-index.json` | 英文路径，全部 ASCII，相对引用 |

## 4. 架构约束

### 4.1 四类页面与版本独立原则

1. **结构化内容树页（285）**：数据模块（`ContentPageDefinition`）+ 行为模块（`run()`）+ `createContentPage(page, [run...])` 薄壳；包含人教 84、苏教 114、拔高 76（大厅 + 75 专题）、游戏 11（大厅 + 10 游戏）。
2. **手写原生 React 实验页（25）**：人教 10 页（`page-001`～`006`、`018`、`030`、`051`、`094`）、苏教 14 页、拔高 `boost/page-026`；按「纯函数模型 + Hook + 实验组件」组织，组合 `CourseLessonLayout` / `SujiaoCourseLessonLayout`、`LessonSection`、`QuizDeck`、`LabWorkbench` 等共享组件。
3. **试点互动课程页（669）**：7 个版本统一以 `createPilotLessonPage(key)` 生成薄壳，共享 `PilotLessonPage` / `PilotLabs` / `PilotLabsAdvanced` 与 `PilotLessonPage.css`；数据文件使用 `pilot-lessons-factory.ts`，不要在单页硬编码课程数据。
4. **共享功能页（27）**：目录页 `<edition>/catalog.html` → `CourseCatalogPage`；试卷页 `<edition>/exam.html` → `ExamPaperPage` + `RegionalPaperBank`；导图页 `<edition>/mindmap.html` → `MindMapPage`。
5. **版本独立**：苏教版 128 页全部独立编写（`pages/sujiao`、`content/pages/sujiao`、`content/behaviors/sujiao`、`features/sujiao`、`assets/sujiao-*`、`SujiaoLessonLayout`），不得引用 `renjiao` 的页面、内容、行为、特性或样式，也不得使用版本映射上下文；`content-pages.test.mjs` 会拦截跨版本引用。其余版本通过 `edition-meta.ts` 与共享组件派生，新增版本只扩展元数据与对应数据文件。

### 4.2 内容树运行时关键行为

- `ContentLessonPage` 渲染 `styleLinks`（`<link rel="stylesheet">`）与 `inlineStyles`（`<style>` 文本），挂载时用 `useLayoutEffect` 按 `page.scripts` 顺序执行共享脚本与页面行为函数（同一页面只执行一次；`page-runtime` 不使用 `StrictMode`）。
- `shared-scripts.ts` 通过 `?raw` 内联 6 个共享脚本（人教 `assets/renjiao-lesson.js`、`assets/renjiao-cube-observer.js`；苏教 `assets/sujiao-lesson.js`、`assets/sujiao-cube-observer.js`；`assets/boost-practice-coach.js`、`games/fold-game.bundle.js`），key 查找会去掉查询串。
- `props.ts` 把旧 HTML 属性映射为 React props：`class/for/tabindex/inputmode` 等；SVG 驼峰属性；内联 `style` 字符串转 style 对象；表单 `value/checked` 转 `defaultValue/defaultChecked`；过滤表格结构标签间的空白文本节点。
- 苏教版交互增强：`assets/sujiao-lesson.js` 的 `SujiaoLesson.enableDragPlace()` 为既有点击流程增加拖拽投放（Pointer Events，点击仍可用），页面行为模块只追加绑定调用，不改页面数据与章节顺序；`sujiao-lesson.css` 提供拖影/落点高亮/成功弹跳与 `touch-action:none`。
- 互动反馈增强：`assets/sujiao-lesson.js` / `assets/renjiao-lesson.js` 的 `feedback(el, text, kind, opts)` 与 `sound`（`enable/play/isMuted`）为全部内容树页的 `.stage-message` 自动补 `role=status`、`aria-live=polite`、三态类（`is-info` / `is-ok` / `is-bad`，CSS `::before` 显示 `?` / `✓` / `✕` 圆徽标）与 `is-flash` 入场动效，用户操作后于最近操作元素附近弹出 `.stage-bubble` 气泡并在判错时让锚点元素抖动（`stage-shake`）；`lastActivated` 同时监听 `pointerdown` 与 `click`，电视遥控器 OK / 键盘激活同样有锚点。三关判题（`mountQuiz`）复用同一套能力：`.answer-feedback` 加 `role=status` / `aria-live=polite`、`✓` / `✕` 徽标与 `is-flash` 动效、答错时抖动输入框（或所点选项）、`soundEffect.play("ok"|"bad"|"win")`，题卡挂载时自动 `enable()` 音效开关，三题全对时用 `celebrateFixedBanner()` 在页面固定位置显示「三关通过，已经会用了！」；React 侧（`PilotLessonPage` / `QuizDeck`）通过 `src/components/lesson/lesson-feedback.ts`（`enableLessonSoundToggle` / `playLessonSound` / `observeLessonFeedback`（全局单例，兼容 page-snap 拆分 `.quiz-deck`）/ `observeLessonCompletion` / `celebrateLessonBanner`）获得同样的静音开关、`.pilot-feedback` 与 `.answer-feedback` 徽标/动效、音效与通关横幅。未显式调用 API 的旧页面由 MutationObserver 自动兜底（`success` 类与错误关键词判三态，加载阶段不弹气泡）。`sujiao-lesson.css` / `renjiao-lesson.css` 提供三态配色、`.stage-shake` / `.stage-pop`、`.lab-stage.is-complete` 完成态、`.stage-celebrate` 横幅与 `.lesson-sound-toggle` 静音开关（`localStorage` 键 `math-viz:lesson-sound`、WebAudio 合成音，无音频资源）；`src/tv-remote.css` 在 `html[data-tv-mode="1"]` 下放大静音开关（56px）、气泡（最大 460px、1.15rem）与庆祝横幅（1.5rem），JS 按 `data-tv-mode` 放宽气泡宽度，≤480px 手机横幅缩小。显式接入页面（均调用 `sound.enable()`）：`sj-date-calendar` / `sj-date-calendar-2`（气泡 + 抖动 + 完成横幅）、`sj-gram-kg`（配平横幅 + win 音）、`sj-mixed-ops-2` 两页（错误按钮抖动 + 完成 ok 音，含括号工作台）、`sj-data-collect` 与 `-2`…`-8` 共 8 页（选卡气泡 + 栏目错误抖动 + 完成横幅）、`sj-observe-2`（三方向观察完成横幅）；`sj-motion-1`、`sj-times-meaning-2` 无对错判定，由自动兜底提供三态与气泡。
- 插画与图形文字：苏教/人教各自独立的 `SujiaoLesson.objectIcon()` / `RenjiaoLesson.objectIcon()` 提供 apple / milk / rice / watermelon / coin / child 六类 SVG；砝码标签 `.weight-label` 固定深墨字 + 奶油色标签牌（内联 style，避免被深色编译器反转）；落在固定浅色插画/节点上的文字用内联 style 固定深墨色，落在随主题变化舞台上的文字用 class + `color + fill: currentColor` 交给深色编译器生成覆盖。
- 新增共享能力优先放到 `src/components/content/`、`src/components/lesson/` 或 `content-page.css`；不要为每个页面复制外壳或脚本。

### 4.3 页面生成链路与生产分包

1. `src/generated/page-manifest.json` 是 1006 页唯一清单，记录 `id`、`kind`（`renjiao`/`sujiao`/`beijing`/`shanghai`/`beishida`/`qingdao`/`qingdao54`/`xinan`/`jijiao`/`boost`/`games`/`catalog`/`exam`/`mindmap`）、`sourcePath`、`outputPath`、`title`、`description`、`componentModule`，内容树页另有 `dataModule`。
2. `webpack.config.cjs` 的 `PageManifestPlugin` 为每页生成 HTML 外壳：`#root[data-page-id]`、内联主题引导脚本、`#page-critical-style`（首屏背景 + 骨架屏样式）、GA4 脚本、`page-runtime` 相对引用与 `#page-boot` 骨架屏；`src/page-runtime.tsx` 按页面 ID 懒加载 `src/pages/<kind>/...` 并在首帧移除骨架屏。
3. 生产 `optimization.splitChunks`（`chunks: "async"`、`cacheGroups` 覆盖 react / antd / visual / pilotData / practice / lesson / content / features / app / styles、`default: false`）把跨页共享模块拆到 `assets/chunks/` 下的共享块；不要改成 `chunks: "all"`，否则入口会拆出多个初始 JS 文件，需要同步改写 `PageManifestPlugin` 的多脚本注入逻辑。
4. 1006 个按页块必须保持 `page-*` 前缀；`verify-pages-build.mjs` 断言按页块数 = 1006、至少存在共享块、单个按页块 ≤ 300KB。
5. `MiniCssExtractPlugin` 入口样式为 `assets/app.[contenthash:8].css`，异步样式为 `assets/css/[name].[contenthash:8].css`；首页 `LabPage` 通过 `React.lazy` 按 `#/lab` 懒加载（ECharts/ICE3 不进入首页首屏），`App.tsx` 必须把 `usePageSnap` 放在 `Suspense` 内的 `HomeRoute` / `LabRoute` 中，保证懒加载组件挂载后再初始化整屏吸附。
6. `CopyWebpackPlugin` 复制 `src/static/site/` 到 `dist/`、`src/catalog-entry.html` 到 `dist/catalog.html`、`src/.nojekyll` 与 `src/generated/search-index.json`。

### 4.4 三维渲染与 3D 模型资产

- 页面三维渲染统一使用 `ice3@0.2.5`（WebGL2）；现有实验台 `src/components/SpatialCube.tsx` 与苏教版观察器 `src/features/sujiao/cube-observer/cube-observer-ice3.ts` 用程序化几何（`ICEIndexedGeometry` / `ICEBoxGeometry` / `ICEBasicMaterial` 等）构建，不依赖外部模型文件。
- 需要制作 3D 模型资产时使用自研 [ICE3 Studio](https://github.com/ice-3d/ice3-studio)：Studio 建模/导入 → 校验 → 导出 Prepared GLB 或 Runtime Tileset（含 `bindings.json`，`--asset-id` 与消费方一致）→ 放入 `src/static/site/assets/models/<name>/` 英文目录，由 `ice3` 运行时加载。3D 资产必须纯静态，并做深/浅主题、鼠标/触控与电视遥控器回归。

## 5. 编码规范

### 5.1 英文路径与 slug

- 目录、文件名、URL、静态资源名只允许英文小写字母、数字、连字符/下划线/点；禁止中文路径与拼音式 URL（新增页面用语义英文 slug）。
- 新增/重命名页面必须同步：`page-manifest.json`、对应 `catalog-*.json`、内容树数据 `sourcePath` 与链接、大厅脚本、`boost-practice-coach.js` 键、`verify_renjiao_refactor.mjs` / `verify_direct_manipulation.mjs` 的 file 路径、`tests/games` 的 `readPageSource` 路径等。
- `tests/lessons/content-pages.test.mjs` 与 `npm run verify:pages` 会拒绝非英文 slug / 非 ASCII 产物路径。

### 5.2 React 组件与注释

- 所有 `.tsx` 文件头部**必须**有中文注释块 `/** ... */`，写明主要功能或学习内容；当前共 1057 个 `.tsx` 文件由测试守卫，数量变化时同步 `content-pages.test.mjs` 断言。
- **主题（dark / light）**：默认 `dark`，由 `src/theme.ts`（`DEFAULT_THEME`、`THEME_COLORS`、键 `math-viz:theme`、Cookie `math-viz-theme` 回退、`applyTheme`）与 `src/components/ThemeProvider.tsx` 管理；首页开关切换后其他页面通过 `storage` 事件实时跟随；`src/index.html` 与 `webpack.config.cjs` 注入的 `theme-boot.js` 在首屏绘制前写入 `<html data-theme>`、`color-scheme` 与 `theme-color`，不要在别处再建主题存储键。新增颜色必须走 CSS 变量或同时提供 `:root[data-theme="dark"]` 覆盖；画布组件（ECharts / ICE3）需读取 `useTheme()` 按模式取色。
- **电视遥控器增强**：`src/tv-remote.ts`（随 `src/tv-remote.css`）在 1006 个页面与首页都通过 `initTvRemote()` 接入，样式只作用于 `html[data-tv-mode="1"]`。仅在 TV 模式（`?tv=1`、TV UA 或遥控器键码）接管方向键、OK 与返回键；桌面端未启用时不得改变原生输入行为。画布类自定义组件（如推箱子 `games/page-009`、立体观察）的方向键保留给组件自身；电视端暂不支持中文/字母文本答案、拖拽与坐标点选类交互。
- 内容树页面的头部注释由 `scripts/build-content-pages.mjs` 的 `buildPageComment()` 生成；重跑脚本刷新薄壳时不要手动覆盖。
- 组件遵循函数组件 + Hooks；实验台拆成 `model.ts`（纯函数）+ `use*.ts`（状态）+ `*Lab.tsx`（展示）+ 页面组合；公共组件放 `src/components/lesson/`。

### 5.3 禁止项

- 禁止引入 `LegacyPage`、`dangerouslySetInnerHTML`、`bodyHtml`/`headHtml` 字符串数据、`<script>` 注入或 `document.write` 渲染页面。
- 禁止在内容树/行为模块顶层访问 DOM；行为代码只在 `run()` 内执行。
- 禁止绕过 `npm run check`、弱化断言或删除必要校验来让检查变绿（确需调整契约时说明理由并保持等价覆盖）。
- 禁止手工修改 `dist/`、依赖版本范围（只用精确版本）与 `package-lock.json` 之外的锁文件内容。
- 禁止为课程页逐页手写深色样式或在页面里硬编码主题色：深色主题由 `src/dark-css/compile-dark-css.ts` 统一编译（共享 CSS 构建期生成 `course-dark.generated.css`，页面内联样式运行时编译），人工调校只写在 `src/styles/course-dark.css`；改共享 CSS 后必须重新生成（`npm run build:dark`，测试会校验生成物最新）。
- 禁止在组件、页面或文档里硬编码应用版本号：唯一来源是 `package.json` 的 `version`，用 `npm run version:bump -- patch|minor|major|<x.y.z>` 更新（同时同步 `package-lock.json`），页面徽标读取 webpack `DefinePlugin` 注入的 `__APP_VERSION__`（`src/app-version.ts`）。SemVer 规则：major = 教材版本/技术栈/引擎替换或 URL/数据结构不兼容；minor = 成批新页面/专题或新交互能力；patch = 修复、样式、文案、响应式微调。
- 禁止在源码/文档中引用远程字体、CDN 或在线图标；唯一允许的外部脚本是 GA4 `googletagmanager.com/gtag/js?id=G-JKXQ80HN01`（首页模板占位符与 `verify-pages-build.mjs` 白名单仅放行该模式）。

### 5.4 样式与响应式

- 新应用样式在 `src/styles/app.css`；全站基础层在 `src/styles/design-base.css`（`:focus-visible` 3px 焦点环、`overflow-x: clip` 兜底、标题折行平衡、数字等宽、`prefers-reduced-motion` 兜底）；课程共享样式在 `src/components/lesson/*.css`；人教版公共样式在 `src/static/site/assets/renjiao-*.css`，苏教版独立副本在 `sujiao-*.css`（页面通过 `styleLinks` 引用，注意顺序 `renjiao-lesson.css` 在前）。
- 首页 `index.html` 为单屏落地页：`CatalogPage` 渲染 `.catalog-hero`（搜索框、正下方 `<a class="hero-start">`【开始学习】、右侧学习入口卡片与全站搜索/最近记录）；`page-snap.ts` 的 home 分支只挂 `.catalog-hero` 并把 `.site-footer` 作为 attached。
- 三关区「一屏一卡」：`page-snap.ts` 的 `splitQuizSection()` 在课程页挂载时把尾章三关（`section.lesson-section` + `.challenge-grid` 的 3 张 `.challenge-card`）拆成 3 个 `.quiz-screen`：首屏保留原 `.section-heading`，后两屏克隆标题并去 `id` + `aria-hidden`，`.section-number` 改写为 `原编号-1/2/3`，`.score-bar` 移入末屏；每屏 `.challenge-grid.challenge-grid-single.quiz-step-N` 还原 ② ③ 关卡色（浅色用 `--green`/`--accent`，深色在 `course-dark.css` 用 `#2f523c`/`#662914`）；题卡/标题/得分条与 01/02 章节实验台同宽，题卡内 `.mini-*` 小图限宽 `min(100%, 320px)`；知识卡片区不拆。手机/窄屏每屏 `min-height:100svh` 自然滚动。
- 第一屏描述 `.lesson-lead` 统一多行短句：内容树页 lead 字符串写 `\n`，手写页写 JSX 表达式字符串；`renjiao-lesson.css` / `sujiao-lesson.css` 设 `white-space: pre-line`；每条 2–5 行、每行尽量 ≤24 字；混合运算/四则运算类页固定三行规则：「1、有括号时，先算括号里的内容；2、没有括号时，先算乘法、除法，再算加法、减法；3、只有同一级运算时，从左往右依次计算。」禁止跨页复用跑题描述。
- 数学小史 `.history-section`（32 主题 / 48 屏 / 32 页）：数据在 `src/data/math-history.ts`（`MathHistoryEntry.screens[]`，`PAGE_TOPICS` 每个主题唯一映射 1 个页面），组件 `MathHistorySection.tsx` + `.css`；图片本地化到 `src/static/site/assets/history/<key>.jpg`（页面用 `../assets/history/<key>.jpg`），每条保留作者/许可署名 `credit` 与 `source`；多屏时每屏独立 `<section>` 参与整屏吸附，标签旁显示「第 i / N 屏」；内容树页由 `ContentLessonPage` 的 `withEndMatter()` 注入 `["math-history", ...]` 与紧随其后的 `["unit-practice", ...]`，手写/试点页由布局挂载；无条目返回 null。
- 单元综合练习：`UnitPracticeSection.tsx` + `UnitPracticeSection.css` 挂在数学小史之后，每页 6 个 `.practice-section` 整屏 × 6 题（基础巩固 3 屏 / 变式提升 2 屏 / 综合应用 1 屏，共 36 题）；数据由 `src/data/practice/index.ts` 的 `getUnitPractice(key)` 按 `specs.ts` 配方调用 `generators-*.ts` 确定性生成并缓存（覆盖 891 个课程/试点页）；每屏 1–3 个生成器均分 6 题、全页题干去重、任何题面/解析不得含占位符；支持填空（回车/核对）与选择（点选即时判定）、「答错了再想想」、解析、本屏计分与重做；不改页面内容树数据与教学顺序。`tests/lessons/unit-practice.test.mjs` 与 `suite_pages` / `suite_lessons` / `suite_pilot` 守卫 6 屏 × 6 题与 32,076 总数。
- 全站版本切换统一为下拉：共享组件 `src/components/lesson/EditionDropdown.tsx` + `EditionDropdown.css`，目录页（`prefix=cd-edition`）、试卷页（`prefix=exam-edition`）、思维导图页（`prefix=mm-edition`）共用同一套结构、交互（按钮显示当前版本，展开 9 项、当前项勾选 + 当前标记，点击外部 / Esc 收起，ArrowDown 展开）与样式变量（`--edition-*`）；按钮与菜单项在深/浅主题下对比度均需 ≥4.5。
- 独立目录页 `CourseCatalogPage.css` 的 `.cd-cards` 在 `>760px` 为两列 `repeat(2, minmax(0, 1fr))`（页面自然纵向滚动），`≤760px` 折为单列；目录页每册标题行 `.cd-volume-head` 内依次为「本册思维导图」`.cd-volume-map`、期中/期末 `.cd-exam-link`（`href="exam.html?select=<标准卷 id>"`，进入该册该阶段的选试卷页，而不是直接打开试卷）与（九版均有）`.cd-unit-links` 单元测试胶囊（单元卷仍直达 `exam.html?paper=<单元卷 id>`）；详情页无侧栏，统一用 `<a class="back-link" href="catalog.html">` 返回目录，底部由 `CoursePager` 提供上一课/完整目录/下一课；目录滚动位置按版本存 `sessionStorage` 键 `math-viz:catalog-scroll:<edition>`，带 `?q=` 进入时不恢复。
- 课程详情页【返回目录】在整屏滚动下固定于视口左上角：`page-snap.css` 中 `html[data-page-snap="lesson"] .lesson-shell > .back-link` 为 `position: fixed; top: 8px; left: max(20px, calc((100% - 1120px) / 2))`（≤780px 14px；`pointer: coarse` 热区 44px、`top: 2px`），章节屏顶部预留 `clamp(50px, 5.8vh, 60px)`；该预留不要随意加大，1024×768 触屏页应保持 `scaled=0`。拔高大厅的 `.back-link` 保持随首屏滚走。
- 响应式断点：`1023px`（顶栏桌面导航收起进抽屉，`1024px` 起保持完整导航）、`1080px`（`.lab-grid` 单列）、`900px` 或高度 `≤520px`（课头/三关单列，`page-snap.ts` 的 `fitScreen` 进入窄屏自然滚动 `page-snap-soft`，覆盖手机竖/横屏）、`760px`（目录页卡片 2 列 → 单列）、`780px` / `600px` / `520px` / `480px`（手机与游戏页细化）、`340px`（极小屏课头字号下限）。触屏增强写在 `page-snap.css` 的 `@media (pointer: coarse)`：课程/拔高主要按钮与返回链接 ≥44px、`range` 高度 44px、非 range 输入框 `font-size: 16px`，规则只作用于课程/拔高页。
- 游戏页窄屏修正集中在 `page-snap.css` 文末（肯肯 `.board` 收进容器、推箱子关卡恢复可换行胶囊、≤600px `--cell` 按卡片内宽计算）；不要用 `overflow-x: hidden` 掩盖页面溢出，宽模型应在自身容器内自适应或滚动；内容树页面的平板补丁写进 `src/components/content/content-page.css`，不要逐页改 `inlineStyles`。
- 响应式验收覆盖 11 个视口：`320×568`、`360×800`、`390×844`、`430×932`、`844×390`、`915×412`、`768×1024`、`820×1180`、`1024×768`、`1440×900`、`1920×1080`；改完任一断点必须三端（手机/平板/桌面/电视）全站回归。

### 5.4.1 主题系统（首页 + 1006 页面）

- 唯一偏好键 `math-viz:theme`（默认 `dark`），`src/theme.ts` 负责读写与 `applyTheme`，并同步 Cookie `math-viz-theme`（localStorage 失效时首屏回退）；首页开关在 `AppHeader`，`ThemeProvider` 与课程页的 `initThemeSync()` 监听 `storage` 事件实现多标签实时同步。
- 每个页面 HTML 由 `webpack.config.cjs` 注入 `src/theme-boot.js`（与首页模板同一份，首屏绘制前设置 `data-theme`、`color-scheme` 与 `theme-color`），禁止手写第二份内联脚本。
- 课程页深色样式 = 构建期编译的 `src/styles/course-dark.generated.css`（25 个全局共享样式合并 + 3 个单页样式加 `:where([data-page-id=...])` 作用域）+ 运行时编译的页面内联样式 + 之后加载的人工调校层 `src/styles/course-dark.css`。
- 修改共享课程 CSS 后运行 `npm run build:dark`（`prebuild` 自动执行）；修改 `ContentLessonPage` / 编译器 / 共享变量表后必须跑 `tests/lessons/dark-course.test.mjs` 与全站深色对比度检查。需要单页作用域的 CSS 必须放进 `scripts/build-course-dark-css.mjs` 的 `SCOPED_SOURCES`；内容节点内联 `style` 的极少量颜色用带浅色回退的 CSS 变量（如 `var(--course-note, #93a8ac)`）并在 `course-dark.css` 提供深色值。
- 配色令牌：浅色「晨光纸墨」（`--paper #f6f2e9`、`--ink #1d3245`、`--blue #2e63c4`、`--coral #b34823` 等）与深色「夜墨」（`--paper #121821`、`--paper-raised #1a222e`、`--ink #e9eef6`、`--blue #8aabf5` 等）集中维护在 `app.css`、`course-dark.css`、`CourseCatalogPage.css`、`ExamPaperPage.css`、`MindMapPage.css`、`renjiao/sujiao-lesson.css`、`LessonLayout.css` / `SujiaoLessonLayout.css`；`tests/lessons/palette.test.mjs` 与 `suite_audits.py` 守卫令牌一致与 WCAG 对比度。

### 5.5 数据与链接约定

- **版本元数据**：`src/data/edition-meta.ts` 是唯一来源（`EDITION_IDS`、`EDITIONS`、`getEditionMeta`、`EDITION_IDS_PATTERN`，含 label / hash / featuredId / stageLabel / notes / lead / grades）；`AppHeader`、`CourseCatalogPage`、`learning-progress.ts`、`mindmap.ts`、`exam-scopes.ts`、`CatalogPage` 等均从此派生，不要在页面里重复维护版本说明。
- **教材目录**：`src/data/catalog.json`（人教 94）与 `catalog-<edition>.json`（苏教 128、北京 110、沪教 72、北师大 110、青岛 111、青岛五四 94、西南大学 90、冀教 82）；`href` 为 `<edition>/<slug>.html`；首页 `CatalogPage`、独立目录页 `CourseCatalogPage` 与底部导航 `CoursePager` 都从目录取数据。
- **试点课程数据**：`pilot-lessons-factory.ts` 提供 `S`、`createPilotLessonFactory(edition, label)`、`createPilotLessonFactoryWithKicker(edition, label, kicker?)`；`pilot-lessons.ts` 合并各版数据并导出 `PILOT_LESSONS` / `getPilotLesson`，`PilotLessonPage` 与测试只用其公开 API。
- **页面内链**：同级页面 `hub.html`、`<slug>.html`；首页 `../index.html` 或 `../index.html#/<edition>`；资源相对页面目录 `../assets/...`、`assets/<slug>/...`。
- **拔高与游戏链接**：拔高大厅与游戏大厅链接映射在 `src/content/behaviors/boost/page-001-0.ts`、`games/page-003-0.ts`；`boost-practice-coach.js` 的 `clues` 以页面文件名为键（75 个专题页，改名必须同步）。
- **学习进度与状态**：`src/data/learning-progress.ts` 统一负责最近学习（localStorage `math-viz:last-lesson`，旧键 `math-viz:last-react-lesson` 仅读取兼容），`rememberLesson()` 同时写入 IndexedDB 学习活动与最近版本 Cookie `math-viz-edition`；`src/storage/client-store.ts` 负责 IndexedDB `math-viz-client`（activity / searchHistory / searchEntries / searchPostings / meta）、localStorage 镜像与 Cookie 读写；`src/data/search-engine.ts` 负责分词与排序。新增页面必须接入同一套记录，不要另建存储键。
- **搜索语料**：`scripts/build-search-index.mjs` 读取 `page-manifest.json` 与九版目录，生成 979 条（891 课程 + 77 拔高 + 11 游戏）`src/generated/search-index.json` 并在构建时复制到 `dist/search-index.json`；修改页面标题/目录/游戏列表后需重新执行 `npm run build:search-index`（pre 脚本会自动执行）。
- **选试卷流程（`ExamPaperPage`）**：`exam.html?select=<edition>-g<1-6>-<shang|xia>-<mid|final>` 进入 `ScopeView` 选试卷页（根类 `.exam-select`，标准卷卡 `.exam-select-standard`，地区卷卡 `.exam-select-regional-card`，空状态 `.exam-select-empty`，返回按钮 `.exam-select-back`）：列出 1 套标准检测卷与该册该阶段地区真题（`listRegionalPapers(edition)` 按 grade/volume/term 过滤），点击卡片才进入 `exam.html?paper=<id>` 作答（保留 `select` 历史状态，试卷页「返回试卷列表」回选试卷页；「换一套试卷」清空 select 回全部试卷页）。`?select=` 非法或跨版本时回落 `exam.html` 全部试卷页；不要改回让 `.cd-exam-link` 直接指向 `?paper=`。

### 5.6 图标与第三方资源

- 页面 UI 图标统一使用精确依赖 `@ant-design/icons@6.3.4`（已在 `dependencies` 与 `package-lock.json` 锁定）；禁止网络 CDN、远程图标字体（Font Awesome CDN、iconfont、Google Fonts 等）或在线 SVG。
- 如确需其它开源图标库，只能通过 npm 精确版本安装（`save-exact=true` 写入 `package.json` 并更新 `package-lock.json`），通过 `import` 使用；不得在 HTML/CSS 中引入远程字体链接。
- 从 `@ant-design/icons` 按需 import；纯装饰图标加 `aria-hidden="true"`，可点击按钮保留文字或 `aria-label`；避免用 emoji/Unicode 符号充当新 UI 图标（教学文案中原有 emoji 属课程内容）。
- 守卫：`tests/lessons/content-pages.test.mjs` 校验 `@ant-design/icons` 版本与 lockfile 一致，并扫描 `src/` 禁止 `http(s)://` 资源引用/远程字体（GA4 模板占位符与 `webpack.config.cjs` 常量按白名单放行）；`verify-pages-build.mjs` 仅放行 `googletagmanager.com/gtag/js?id=G-…`。

## 6. 任务操作手册

### 6.1 修改手写实验页（25 页）

1. 人教版改 `src/features/<domain>/` 与 `src/pages/renjiao/page-xxx.tsx`；苏教版改 `src/features/sujiao/<domain>/` 与 `src/pages/sujiao/<slug>.tsx`。
2. 若改了抽题/答案/直接操作，更新 `tests/lessons/{react-lessons,number-sense-lessons,ten-strategy-lessons}.test.mjs` 与 `scripts/verify_direct_manipulation.mjs` 的 `reactSources` 契约。
3. 运行 `npm run typecheck && npm run test:react && npm run test:content && npm run build`，浏览器验证桌面/手机与主题。

### 6.2 修改试点互动课程页（669 页）

1. 改对应版 `src/data/pilot-lessons-<edition>.ts`（使用 `pilot-lessons-factory.ts` 的 `S`/`L`）与 `/` 或共享 `PilotLessonPage` / `PilotLabs` / `PilotLabsAdvanced` / `PilotLessonPage.css`。
2. 每个试点页必须有 3 张 `.challenge-card`、6 屏单元综合练习（36 题）与 `CoursePager`；`tests/lessons/pilot-editions.test.mjs` 断言 669 页数据/目录/三关题源与练习配方一致。
3. 运行 `npm run test:react && npm run build`，浏览器跑 `pages` 与 `pilot` 套件。

### 6.3 修改内容树页的文案/结构/交互（285 页）

1. 只改对应 `src/content/pages/<kind>/...`（结构/链接/文案）或 `src/content/behaviors/<kind>/...` 标记之间的代码（交互），细则见 `src/content/AGENTS.md`。
2. 不要改 `id`、`sourcePath`、文件名，除非按 6.5 做全链路重命名。
3. 运行 `npm run test:react && npm run test:content`（游戏页再加 `npm run test:games`），涉及布局/交互时跑浏览器回归。

### 6.4 修改共享组件/样式/响应式

1. 优先改共享层（`src/components/lesson/**`、`src/components/content/**`、`src/styles/**`、`src/static/site/assets/*.css`），不复制到各页。
2. 人教版公共样式改 `renjiao-*.css`；苏教版公共样式为 `sujiao-*.css` 独立副本；共享组件改动需考虑 9 个版本、目录/试卷/导图页与首页。
3. 运行 `npm run build:dark`（如改共享课程 CSS）、`npm run typecheck && npm run test:react && npm run build`，并按 7.3 做 11 视口浏览器回归与截图复核。

### 6.5 修改目录顺序 / 导航 / 独立目录页

1. 人教版顺序改 `src/data/catalog.json`；其他版本改 `src/data/catalog-<edition>.json`（唯一数据源，首页、独立目录页与底部导航共用）。
2. 检查 `CatalogPage`、`CourseCatalogPage`、`CoursePager`、`catalog-entry.html`、`EditionDropdown` 的链接与高亮逻辑，以及目录页年级导图/册次试卷入口。
3. 运行 `npm run test:react && npm run build && npm run verify:pages`，浏览器验证版本切换、搜索、上一课/下一课与滚动位置记忆。

### 6.6 新增、重命名或迁移页面 / 新增教材版本

1. **刷新内容页薄组件与注释**：修改内容树或标题/简介后运行 `node scripts/build-content-pages.mjs`，它会按 `page-manifest.json` 的 `dataModule` 重新生成 285 个内容树页面薄组件与头部中文注释（不动内容树、行为模块与手写页）。
2. **新增内容树页**：按 `src/content/AGENTS.md` 创建 `src/content/pages/<kind>/...` 与 `src/content/behaviors/<kind>/...`，在 `page-manifest.json` 增加 `{ id, kind, sourcePath, outputPath, title, description, componentModule, dataModule }`，运行 `node scripts/build-content-pages.mjs`；同时更新对应 `catalog-<edition>.json`（或拔高/游戏大厅映射）与 `src/data/practice/specs.ts` 配方（若为课程页）。
3. **新增手写原生页**：新建 `src/features/<domain>/`（或 `features/sujiao/`）与页面组件，在 `page-manifest.json` 登记条目（不含 `dataModule`），同步 `verify_direct_manipulation.mjs` 的 `reactSources`、`tests/lessons/unit-practice.test.mjs` 与 `specs.ts`。
4. **新增教材版本**：以 `src/data/edition-meta.ts` 为入口新增 `EditionMeta`（id / label / hash / featuredId / stageLabel / notes / lead / grades），并同步：`catalog-<edition>.json`、`page-manifest.json`、对应 `src/pages/<edition>/` 页面与 `src/pages/{catalog,exam,mindmap}/<edition>.tsx` 薄壳、试点数据 `pilot-lessons-<edition>.ts` + `pilot-lessons.ts` 合并、`src/data/practice/specs.ts` 与 `exam-scopes.ts`（年级/册次/单元范围与 `UNIT_TEST_EDITIONS`）、`catalog.ts` 的 `CATALOGS` / `EDITION_BY_ROUTE`、`verify-pages-build.mjs` 的 `requiredDirectories` / `expectedHtmlCounts`、`content-pages.test.mjs` / `pilot-editions.test.mjs` / `unit-practice.test.mjs` / `exam-papers.test.mjs` / `mindmap.test.mjs` 的版本断言、搜索索引（自动重新生成）。
5. **新增/调整试题**：单元练习改 `specs.ts` + `generators-*.ts`（保持 891 个 key 全覆盖与 6 屏 × 6 题，若页面数变化同步 `unit-practice.test.mjs`）；试卷范围改 `exam-scopes.ts`（含轻量 helper `listExamVolumesByEdition` / `countUnitExamPapersByEdition`，`CatalogPage` 只允许从这里读统计，避免把 `exams.ts` 的生成器带进首页包）；地区真题库改 `regional-papers.ts`，保持 `sourcePath`（不带 `https://`）以过外链守卫。
6. **重命名/改 URL**：按 5.1 一次性更新清单、目录、链接、大厅脚本、陪练键、内容树链接、静态资源目录、校验脚本与测试；`verify:pages` 与 `content-pages.test.mjs` 会检查残留。
7. **页面数量变化**：同步更新 `verify_*` 计数、测试断言（1006 页、1057 个 `.tsx`、285/345、891 配方、1051 试卷、251 地区卷、979 搜索语料、104 册/891 知识点）与 README/docs。

### 6.7 共享脚本与图片资源

- 共享脚本由 `src/components/content/shared-scripts.ts` 用 `?raw` 导入并内联执行；新增共享脚本需加入该映射并在内容树 `scripts` 中引用（`kind: "shared"`）。
- 历史小史图片位于 `src/static/site/assets/history/`（48 张），拔高校对图位于 `src/static/site/boost/assets/counting-segments-and-shapes/`（7 张），游戏贴图位于 `src/static/site/games/`；不保留未引用的静态资源，新增资源必须实际引用且为英文 ASCII 路径。

## 7. 测试与验收地图

### 7.1 自动校验矩阵

| 校验 | 覆盖 | 脚本/文件 |
| --- | --- | --- |
| 依赖锁定 | 18 个直接依赖（6 运行时 + 12 开发）精确版本、Node/npm 版本、`.npmrc` | `scripts/check-dependencies.mjs` |
| 类型检查 | 全部 TS/TSX | `tsc --noEmit` |
| React 课程测试 | 模型、随机、三关、迁移守卫、注释、英文路径、苏教版独立性与覆盖、主题默认值、课程页深色编译、版本号一致性、配色令牌与 WCAG 对比度、891 页单元综合练习（32,076 题）、1,051 套在线试卷（208 期中/期末 + 843 单元卷）与阅卷、394 套地区真题库、669 页试点数据、9 版 104 册 891 知识点思维导图、979 条搜索语料与倒排引擎 | `tests/lessons/*.test.mjs`（14 文件 61 条） |
| 内容回归 | 93 页、279 题答案顺序、`requiredTopics`、资源与脚本语法 | `scripts/verify_renjiao_refactor.mjs` |
| 直接操作契约 | 93 页操作标记、交互契约、防答案泄露 | `scripts/verify_direct_manipulation.mjs` |
| 游戏断言 | 16 组出题器/ported 逻辑/内容一致性 | `tests/games/verify_*.mjs` |
| 构建与产物校验 | 1006 页 HTML、12 个目录、HTML 数（renjiao 97 / sujiao 131 / beijing 113 / shanghai 75 / beishida 113 / qingdao 114 / qingdao54 97 / xinan 93 / jijiao 85 / boost 77 / games 11）、1006 个 `assets/chunks/page-*.js`、共享 chunk 存在、单页 chunk ≤300KB、英文 URL、ASCII 路径、相对引用、`search-index.json`、`.nojekyll` | `scripts/verify-pages-build.mjs` |

### 7.2 数量硬约束（改动时需同步）

- **页面**：1006 页（kind：renjiao 94 / sujiao 128 / beijing 110 / shanghai 72 / beishida 110 / qingdao 111 / qingdao54 94 / xinan 90 / jijiao 82 / boost 77 / games 11 / catalog 9 / exam 9 / mindmap 9）；1057 个 `.tsx` 文件。
- **模块**：285 个内容树模块（renjiao 84 / sujiao 114 / boost 76 / games 11）；345 个行为模块（renjiao 110 / sujiao 148 / boost 77 / games 10）。
- **页面路线**：25 个手写原生实验页（renjiao 10 / sujiao 14 / boost 1）+ 669 个试点课程页 + 27 个共享功能页；891 个课程页 = 198 个内容树课内页 + 24 个手写课内页 + 669 个试点页。
- **教材与目录**：9 版 104 册 891 知识点；目录 `catalog-*.json` 条数与页面一致；试点数据 669 页。
- **题库**：三关 2,673 题；综合练习 891 × 6 屏 × 6 题 = 32,076 题（40 类生成器）；期中/期末 208 套（104 册 × 2，每套 32 题 100 分）+ 单元测试卷 843 套（人教 94 + 苏教 117 + 北京 96 + 沪教 69 + 北师大 107 + 青岛 108 + 青岛五四 90 + 西南大学 88 + 冀教 74，每套 20 题 100 分）= 1,051 套 / 23,516 题；地区真题库 394 套（冀教 81 / 苏教 56 / 人教 56 / 西南大学 34 / 沪教 31 / 青岛 34 / 青岛五四 23 / 北师大 45 / 北京 34）；思维导图 9 页 / 104 册 / 891 知识点；数学小史 32 主题 / 48 屏 / 32 页；搜索语料 979 条（891 + 77 + 11）。
- **校验断言**：React 测试 14 文件 61 条；内容回归 93 页 / 279 题；直接操作 93 页；游戏断言 16 组；浏览器全量回归 9 组 31,533 条断言（`pages` 17,468；`audits` 11 视口 × 1009 页 + 深/浅对比度 + TV；其余见 7.3）。

### 7.3 浏览器与响应式验收

- 推荐在 `npm run build` 后用无头 Chromium（Playwright）加载 `dist/` 静态服务；覆盖 11 个视口：`320×568`、`360×800`、`390×844`、`430×932`、`844×390`、`915×412`、`768×1024`、`820×1180`、`1024×768`、`1440×900`、`1920×1080`。
- **端到端浏览器回归套件**：`tests/browser/`（Python Playwright，零新增 npm 依赖；说明见 `tests/browser/README.md`）。运行：
  ```bash
  /Users/felix/.workbuddy/binaries/python/envs/default/bin/python3 tests/browser/run_regression.py
  # 可选：--list / --only pages,home_lab,lessons,games,theme,audits,exams,mindmap,pilot / --base-url <url>
  ```
  9 组用例：`pages`（1009 URL 冒烟、无控制台错误、无横向溢出、三关卡片、6 屏综合练习、历史小史、死链与资源、版本徽标）、`home_lab`（首页搜索/学习入口/主题/抽屉/全站搜索与 IndexedDB）、`lessons`（目录页、详情页交互、三关、数学小史、综合练习、拖拽/富媒体/天平、拔高）、`games`（大厅 + 10 游戏）、`theme`（默认 dark、实时同步、无 JS 首屏引导、1006 页引导脚本）、`audits`（1009 页深/浅对比度 + 11 视口 × 1009 页布局矩阵 + TV 遥控器）、`exams`（入口、册次选试卷页与地区真题卷、作答阅卷、试卷页底部地区真题库、主题与响应式）、`mindmap`（9 版导图入口、切换、折叠/大纲、移动端与主题）、`pilot`（试点版本入口、互动实验、三关、综合练习、试卷与移动端）。
- 测试静态服务在 `tests/browser/harness.py` 使用 `ConcurrentHTTPServer`（`request_queue_size = 256`）；页面拆分共享 chunk 后单页并发请求增多，不要退回默认 backlog=5 的 `ThreadingHTTPServer`。`H.new_context()` 将 GA4 脚本与收集请求路由为空响应，保证本地/离线回归不因外网波动产生 console error。
- 每页检查：HTTP 200、无 console error / pageerror、页面横向溢出 `documentElement.scrollWidth - innerWidth ≤ 1`、无侧栏按钮遮挡课头/返回链接、无非预期内部滚动容器。
- 改动样式/主题/交互后至少跑 `pages,theme,audits`；发布前跑全量 9 组；最近一次全量结果：9 组全绿、31,533 条断言通过、0 失败。

### 7.4 常见失败与修复

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `check:deps` 报 Node 版本不符 | shell 默认不是 24.22.1 | `export PATH="$HOME/.nvm/versions/node/v24.22.1/bin:$PATH"` |
| `content-pages.test.mjs` 报注释缺失/数量不符 | 新 `.tsx` 未写头部中文注释或组件数变化 | 在文件首行加 `/** ... */` 中文说明；同步 1057 断言 |
| 报非英文路径/URL | 新增文件或链接含中文/非 slug | 改英文 slug 并更新清单、目录、链接与测试 |
| 人教版断言缺资源/缺主题 | 改文案删了 `requiredTopics` 或链接 | 对照 `verify_renjiao_refactor.mjs` 的页面表恢复内容/资源 |
| 直接操作契约失败 | 行为/页面改动后未同步契约 | 手写页更新 `reactSources`；内容树页检查标记与脚本原文 |
| 页面横向溢出/遮挡 | 新增宽模型或改共享样式 | 修共享 CSS（`renjiao-lesson.css` / `app.css` / `content-page.css`），11 视口复测 |
| 游戏页空白 | 共享脚本 key 未命中 | 检查 `shared-scripts.ts` 的 key 是否去掉查询串 |
| `verify:pages` 报按页源码块异常偏大/缺少共享 chunk | `splitChunks` 被关闭或配置退化 | 恢复 `webpack.config.cjs` 的生产 `splitChunks` 配置，按页块应 < 300KB |
| 浏览器冒烟偶发 `ERR_CONNECTION_RESET` | 测试服务器并发 backlog 过小 | 确认 `tests/browser/harness.py` 使用 `request_queue_size=256` |
| 实验台 `#/lab` 缺少 `data-page-snap` | `usePageSnap` 在懒加载组件挂载前运行 | 保持 `usePageSnap` 位于 `Suspense` 内的 `LabRoute` / `HomeRoute` |
| 目录页期中/期末按钮直接进入试卷而非选试卷页 | `.cd-exam-link` 被改回 `exam.html?paper=…` | 改回 `exam.html?select=…`，由 `ScopeView` 列出标准卷与地区真题，点击后再 `?paper=` 作答 |
| 首页 `app.js` 体积偏大 | 首页引入 `exams.ts` 或静态引入 `LabPage` | 统计用 `exam-scopes.ts` 轻量 helper；`LabPage` 保持 `React.lazy` |

## 8. 文档与沟通

### 8.1 文档同步规则

- `README.md` 是产品/开发者入口：只描述当前真实状态（项目特色、教材版本覆盖、题库规模、交互教学、架构、命令与部署），**不写 changelog、日期流水账或版本演进记录**；顶部保留 `docs/screenshot-home.png` 首页截图，截图更新时同步替换并检查显示效果。
- `AGENTS.md`（本文件）是工程协作约束：命令、架构规则、修改流程、校验地图；任何事实变化必须与 README、`docs/frontend-architecture.md`、`src/content/AGENTS.md`（如涉及内容目录）同步。
- 文档章节使用编号（`## 1.`、`### 1.1`）；历史审计、旧设计方案与过时文档不恢复。

### 8.2 提交与交付

- 多文件改动在独立 git worktree + 特性分支完成，验证通过后 `--no-ff` 合并到 `main` 并推送；提交信息说明范围与原因。
- 交付说明必须写明：改了哪些文件、跑了哪些校验、是否做浏览器验收、是否有未解决问题。
- **不要**声称未实际运行的检查已通过；没有跑浏览器就明确说明未做。

### 8.3 当前已知特例备忘

- 25 个手写页面没有 `dataModule`，不要放进 `src/content/pages/` 覆盖；内容树页 `scripts` 中可能含多个 `kind: "page"` 条目，顺序必须与 `page.scripts` 一致。
- `boost/page-026`（和差问题）是手写页，页内链接为 `hub.html` 与 `sum-multiple-problems.html`。
- `games/page-008`（折叠游戏）只有共享脚本 `fold-game.bundle.js?v=7`，无页面行为模块。
- 试点课程数据由 `pilot-lessons-factory.ts` 生成，新增版本只新增对应 `pilot-lessons-<edition>.ts` 并在 `pilot-lessons.ts` 合并；不要在多处维护 `kicker` / `footerMeta` 拼接逻辑。
- `CatalogPage` 只能从 `exam-scopes.ts` 读取试卷数量统计，不能从 `exams.ts` 导入，否则会把 40 类生成器与练习数据打进首页首屏包。
- 试卷页三种视图由 URL 决定：`?paper=` 作答视图、`?select=` 册次选试卷视图、无参数为全部试卷视图；`ScopeView` 只读 `scope` 与地区卷元数据，不提前生成试卷；返回/前进由 `popstate` 同步读取 URL 与 history state 的 `select` 字段。
- `src/data/practice/exam-scopes.ts` 的 `EXAM_VOLUMES` 每项含 `units` 页 key 列表，新增/调整教材目录时必须同步；单元测试卷对 `UNIT_TEST_EDITIONS`（九版全部）生成。
- 首页使用 hash 路由与相对资源路径，部署子路径（如 `/math-viz/`）下禁止出现以 `/` 开头的站点内链接；`verify-pages-build.mjs` 会拦截。
