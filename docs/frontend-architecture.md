# 前端工程与静态页面生成架构

## 目标

最终产物是一组可直接托管的静态文件。浏览器只下载 HTML、CSS、JavaScript 和图片，不依赖 Node 服务、数据库、接口服务或运行时 CDN。

Node.js 只用于开发、类型检查、测试和构建，不进入部署环境。`dist/` 可以放在域名根目录、GitHub Pages 子路径、对象存储或任意静态文件服务器中。

## 技术栈

| 层 | 技术 | 职责 |
| --- | --- | --- |
| 界面 | React 19 + Ant Design 6 | 应用外壳、导航、课程目录、检索、学习入口、实验台控件 |
| 二维数据可视化 | ECharts 6 | 统计图实验、响应式重绘、后续统计图课程 |
| 三维可视化 | ICE3 0.2.5（`ice3`） | 可旋转模型、几何体和空间关系实验（WebGL2 运行时，`SpatialCube` 用 `ICEIndexedGeometry` + `ICEBasicMaterial` + `ICENode.setLocalMatrix` 实现六面彩色正方体） |
| 构建 | webpack 5 + TypeScript | 模块打包、样式抽取、静态资源复制、页面外壳生成和体积控制 |
| 测试 | Node.js 原生断言 | 数学契约、直接操作契约、依赖锁定和静态产物检查 |

## 工具链与版本锁定

- `package.json` 的 `dependencies`、`devDependencies` 和 `optionalDependencies` 只写精确 SemVer，不使用 `^`、`~`、`>=`、`x` 或 `latest`。
- `package-lock.json`（lockfile v3）记录全部直接与间接依赖的解析版本、下载地址和完整性摘要。`npm ci` 只按锁定结果安装，并拒绝与 `package.json` 不一致的 lockfile。
- `engines.node` 与 `.nvmrc` 均精确为 `24.22.1`，`packageManager` 精确为 `npm@11.19.1`；GitHub Actions 使用同一个 `.nvmrc` 并安装同一版本的 npm。
- `.npmrc` 固定启用 `save-exact=true`、`engine-strict=true`、`package-lock=true`，后续执行 `npm install <包名>` 也不会写入兼容范围。
- `npm run check:deps` 会同时核对声明版本、lockfile 根节点、lockfile 解析版本、已安装的顶层模块、Node/npm 版本和 `.npmrc`，并已接入 `npm run check`。
- **应用版本号**：唯一来源是 `package.json` 的 `version`（SemVer，当前 `2.0.0`）；`npm run version:bump -- patch|minor|major|<x.y.z>` 同步更新 `package.json` 与 `package-lock.json`。webpack `DefinePlugin` 构建时注入 `__APP_VERSION__`，`src/app-version.ts` 格式化后由 `AppHeader` 渲染在首页左上角大标题右侧（`.brand-version` 徽标）；禁止在页面里另写版本字符串。

## 目录约定

```text
src/
  assets/                 会被 webpack 处理的少量应用资源
  components/             React 外壳与可视化组件
    content/              结构化内容树运行时（ContentNodes / ContentLessonPage / 属性映射 / 共享脚本 / 页面工厂）
    lesson/               共享课程组件：页面骨架、独立课程目录页、底部导航、实验台、三关答题、题目模型小图
  features/               人教版手写原生 React 课程实验（模型 + Hook + 组件 + 样式）
    counting/             1～5、6～10 的认识（五格阵 / 十格阵）
    place-value/          100以内数的认识、11～20、100以内加减法（数位积木 / 竖式 / 小棒与百数表）
    ten-strategy/         凑十法、破十法（十格圆片移入 / 拿走）
    fractions/            分数是什么（分数条）
    algebra/              和差问题（条形模型）
    sujiao/               苏教版独立手写特性库副本（counting / place-value / ten-strategy / fractions）
  content/
    pages/
      renjiao/           84 个结构化内容树模块（另有 9 页手写原生页面）
      boost/              76 个结构化内容树模块（另有 1 页手写原生页面）
      games/              11 个结构化内容树模块
      sujiao/             114 个苏教版独立内容树模块（<slug>.ts，另有 13 页苏教版手写原生页面）
    behaviors/            345 个页面行为模块：renjiao 110 / boost 77 / games 10 / sujiao 148（原内联脚本原样包进 run()，按页拆分）
  storage/                客户端状态层：client-store.ts（IndexedDB math-viz-client、localStorage 镜像、Cookie 与全站搜索索引读写）
  data/                   课程目录数据：catalog.json（人教版 93）、catalog-sujiao.json（苏教版 127）、catalog-beijing.json（北京版 1–6 年级 110）、catalog-shanghai.json（沪教版 1–5 年级 72）、catalog-beishida.json（北师大版 1–6 年级 110）、edition-meta.ts（九版元数据唯一来源）、catalog.ts（目录与首页路由）、pilot-lessons-factory.ts（试点课程 S/L 共享工厂）、pilot-lessons.ts / pilot-lessons-*.ts（669 页试点课程数据）、mindmap.ts（九版 104 册 / 891 知识点思维导图数据与布局引擎）、learning-progress.ts
  generated/              构建使用的 1006 页清单（page-manifest.json）
  hooks/                  hash 路由等浏览器封装
  pages/
    renjiao/             93 个人教版 React 页面组件
    sujiao/              127 个苏教版独立 React 页面组件（114 个内容树薄壳 + 13 个手写页）
    boost/                77 个拔高区 React 页面组件
    games/                11 个游戏区 React 页面组件
    mindmap/              5 个知识点思维导图薄壳（renjiao / sujiao / beijing / shanghai / beishida）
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
| 人教版 93 页 | `renjiao/<catalog-id>.html` | `dist/renjiao/frac-intro.html` |
| 北师大版 110 页 / 北京版 110 页 / 沪教版 72 页 | `beishida/<slug>.html`、`beijing/<slug>.html`、`shanghai/<slug>.html` | 北师大版 1–6 年级 12 册、北京版 1–6 年级 12 册、沪教版 1–5 年级 10 册试点互动课程页；目录 `<edition>/catalog.html`、试卷 `<edition>/exam.html` |
| 苏教版 128 页 | `sujiao/<slug>.html` | `dist/sujiao/sj-num-1to5.html` |
| 知识点思维导图（5 页） | `<edition>/mindmap.html`（`?book=g<1-6>-<shang\|xia>`） | `dist/beijing/mindmap.html?book=g2-shang` / `dist/beishida/mindmap.html?book=g2-shang` |
| 拔高区 77 页 | `boost/<english-topic-slug>.html` | `dist/boost/sum-difference-problems.html` |
| 游戏区 11 页 | `games/<english-game-slug>.html` | `dist/games/pattern.html` |
| 总目录入口 | `dist/catalog.html`（默认跳转苏教版目录页 `sujiao/catalog.html`） | `catalog.html` |
| 公共样式 / 共享脚本 | `src/static/site/assets/` → `dist/assets/` | 人教版 `renjiao-lesson.css` / 苏教版 `sujiao-lesson.css` 两套独立副本 |
| 拔高区原页图片 | `src/static/site/boost/assets/<slug>/<slug>-pNNN.jpg` | `boost/assets/counting-segments-and-shapes/…-p190.jpg` |
| 游戏区静态资源 | `src/static/site/games/` | `games/sokoban-game.css` |

`src/generated/page-manifest.json` 的 `sourcePath` 与 `outputPath` 均为上述英文路径；`src/data/catalog.json` 的 `href` 指向 `renjiao/<id>.html`；原 `小学/`、`拔高区/`、`游戏/`、`目录.html` 与中文图片名已全部移除，校验脚本会拒绝任何非 ASCII 的产物路径。

## 页面生成链路

1006 个页面由 webpack 的 `PageManifestPlugin` 生成独立 HTML 外壳（`#root[data-page-id]` + 相对路径 `page-runtime`）；`page-runtime` 按页面 ID 懒加载对应 React 页面组件（人教版/拔高/游戏为 `src/pages/<kind>/page-xxx.tsx`，苏教版为 `src/pages/sujiao/<slug>.tsx`，北师大版/北京版/沪教版试点为 `src/pages/beishida|beijing|shanghai/<slug>.tsx`，目录页为 `src/pages/catalog/<edition>.tsx`，试卷页为 `src/pages/exam/<edition>.tsx`，思维导图页为 `src/pages/mindmap/<edition>.tsx`）。页面组件分六类：

1. **手写页面（23 页）**：`src/pages/<kind>/page-xxx.tsx` 直接组合 `src/features/` 下的模型、Hook 与实验组件；其中苏教版 13 页为 `src/pages/sujiao/<slug>.tsx` + `src/features/sujiao/` + `SujiaoCourseLessonLayout`。
2. **结构化内容树页面（285 页）**：`page-xxx.tsx` 只调用 `createContentPage(page, [行为模块...])`，内容来自 `src/content/pages/<kind>/page-xxx.ts` 的 `ContentPageDefinition`（元信息、样式引用、内容树、脚本顺序），交互行为来自 `src/content/behaviors/<kind>/page-xxx-N.ts`。苏教版 114 个内容树页使用独立的数据模块 `src/content/pages/sujiao/<slug>.ts` 与行为模块 `src/content/behaviors/sujiao/<slug>-N.ts`，课头、页脚与返回链接直接写入苏教版数据。
3. **版本完全独立**：苏教版页面不包装、不引用人教版页面；旧版 `EditionLessonPage` 上下文与 `applyEditionChrome` 覆盖逻辑已删除，`src/data/catalog-sujiao.json` 也不再保存 `sourceId` / `headline` 映射字段。
4. **共享功能页（10 页）**：独立目录页 `<edition>/catalog.html`（9 版）挂载 `CourseCatalogPage`（年级标题栏「X年级思维导图 →」、每册标题行依次为「本册思维导图」与本册试卷入口：期中/期末胶囊及北师大版/北京版/沪教版单元测试胶囊）；期中/期末在线试卷页 `<edition>/exam.html`（9 版）挂载 `ExamPaperPage`（按 `edition` 读取 `src/data/practice/exam-scopes.ts` 的册次范围 → `exams.ts` 确定性生成试卷 → `exam-grade.ts` 自动阅卷；人教/苏教各 12 册 24 套，北师大版 12 册 24 套 + 107 套单元测试卷，北京版 12 册 24 套 + 96 套单元测试卷，沪教版 10 册 20 套 + 69 套单元测试卷，九版合计 840 套；`?paper=<edition>-g<1-6>-<shang|xia>-<mid|final>`（期中/期末）或 `-u<单元序号>`（北师大版/北京版/沪教版单元测试卷）直链指定试卷，页面内用 `history.pushState/popstate` 同步）。两页均跟随 `html[data-theme]`，默认 dark。
5. **知识点思维导图页（5 页）**：`<edition>/mindmap.html` 挂载共享 `MindMapPage`（`src/components/lesson/MindMapPage.tsx` + `MindMapPage.css`），数据由 `src/data/mindmap.ts` 从九版 `catalog-*.json` 聚合为 104 册 / 891 个知识点，`layoutMindMap()` 生成确定性布局并与单元折叠状态联动；支持 `?book=g<1-6>-<shang|xia>`、单元折叠（点击 / Enter / Space）、折叠全部/展开全部、导图视图与目录大纲视图（`≤1023px` 默认大纲）、打印；入口在首页学习入口卡片、各版目录页每个年级标题栏的「X年级思维导图 →」胶囊（指向该年级上册，页内可切换上/下册）与每册标题行的「本册思维导图」胶囊（指向该册）。
6. **北师大版（1–6 年级 12 册）/ 北京版（1–6 年级 12 册）/ 沪教版（1–5 年级 10 册）共 669 页**：`src/pages/beishida/<slug>.tsx`（110）、`src/pages/beijing/<slug>.tsx`（110）、`src/pages/shanghai/<slug>.tsx`（72）由 `createPilotLessonPage(key)` 生成薄壳，数据来自 `src/data/pilot-lessons.ts`（北京版一年级 16 + 沪教版一年级 13）、`src/data/pilot-lessons-beijing.ts`（北京版二至六年级 94）、`src/data/pilot-lessons-shanghai.ts`（沪教版二至五年级 59）与 `src/data/pilot-lessons-beishida.ts`（北师大版 1–6 年级 12 册 110 页）；`PilotLessonPage.tsx` 渲染课头、1–3 个互动实验、3 张 `.challenge-card` 三关（题源复用练习生成器）、`UnitPracticeSection` 3 屏综合练习与 `CoursePager`；实验由 `PilotLabs.tsx` 的 9 类基础舞台与 `PilotLabsAdvanced.tsx` 的 13 类高级舞台（表内乘除/多位数/混合运算、分数、小数、几何与线角、统计图表、运算律、因数倍数、长方体/圆柱/圆锥、年月日、方向数对、搭配植树、平移旋转、计算器，以及用字母表示、等量代换、按比分配模式）组成；`PilotLessonPage.css` 使用独立的晨光纸墨 / 夜墨令牌，不依赖人教版/苏教版课程骨架。沪教版按上海五四制只覆盖 1–5 年级 10 册，不设六年级。

运行时，`ContentLessonPage` 渲染样式与 `ContentNodes`，并在挂载后按原顺序执行共享脚本（`shared-scripts.ts` 通过 `?raw` 从 `src/static/site/` 导入源码）与页面行为模块，并按页面 id 前缀（`renjiao/` 或 `sujiao/`）挂载对应版本的课程侧栏。页面 URL 与资源路径全部为英文 slug，清单、内容树链接、侧边栏、大厅脚本与拔高陪练脚本中的路径保持一致。

## 自动构建工作流

| 命令 | 用途 | 是否写盘 |
| --- | --- | --- |
| `npm start` | webpack 开发服务器与热更新，适合交互调试 | 是；开发构建同步写入 `dist/` |
| `npm run watch` | 生产模式持续监听源码，每次修改后自动生成可发布的 `dist/` | 是；只写入最新静态产物 |
| `npm run build` | 单次生产构建 | 是；输出到 `dist/` |
| `npm run check` | 依赖锁定、类型检查、内容断言、游戏断言、生产构建、Pages 产物校验 | 是；生成最终 `dist/` |

`npm run watch` 由 webpack 依赖图驱动。修改 React/TypeScript、`src/content/pages/`、`src/static/site/` 或样式都会触发重建。修改 `webpack.config.cjs`、`.npmrc`、依赖版本或 Node 工具链后，需要重启监听进程并重新安装锁定依赖。

## GitHub Pages 静态发布

- 路由使用 URL hash：`#/` 人教版首页、`#/sujiao` 苏教版首页、`#/lab` 可视化实验台，不需要服务端 history fallback。
- `output.publicPath` 为空字符串；运行时再按页面所在目录计算站点根，所有入口、页面块和资源都使用相对地址，因此同一份产物可在域名根目录或 `/math-viz/` 子路径运行。
- `PageManifestPlugin` 为 1006 个页面生成外层 HTML（并注入 `page-runtime` 入口 CSS），webpack 同时生成 1006 个按页懒加载的 `assets/chunks/page-*.js` 代码块。
- 生产构建启用 `optimization.splitChunks`（`chunks: "async"`，只拆异步页面块，不改入口）：React/AntD/图表引擎、`src/data/practice`、`src/data/pilot-lessons*`、`src/components/lesson` 等跨页共享模块按复用关系自动拆成 `assets/chunks/<id>.<hash>.js`，共享样式拆成 `assets/css/<id>.<hash>.css`，页面专有代码留在 `page-*.js`。首页 `LabPage` 通过 `React.lazy` 按 `#/lab` 路由懒加载，ECharts/ICE3 不再进入首页首屏；首页统计试卷数量直接读 `exam-scopes.ts` 轻量查询，不引入试卷生成器。当前全站 `dist/` 约 25 MB（原每页重复打包约 1.1 GB），首页入口约 1.0 MB（gzip 314 KB）。
- `CopyWebpackPlugin` 仅从 `src/static/site/` 复制 CSS、图片与共享脚本，并把 `src/catalog-entry.html` 复制为 `catalog.html`；`src/.nojekyll` 被显式复制为 `.nojekyll`。
- 构建结果顶层直接包含 `index.html`、`catalog.html`、`.nojekyll`、`favicon.svg`、`assets/`、`renjiao/`、`sujiao/`、`beijing/`、`shanghai/`、`beishida/`、`qingdao/`、`boost/` 和 `games/`，不把仓库根目录或工程文档一起发布。
- `.github/workflows/pages.yml` 在推送到 `main` 时执行 `npm ci` 与 `npm run check`，然后只上传 `dist/` 到 GitHub Pages。
- `npm run verify:pages` 会检查 1006 个源码页面及其 React 组件、相对资源在 `/math-viz/` 子路径下的可解析性、1006 个页面代码块、`.nojekyll`、英文 slug URL 与全 ASCII 产物路径，并断言根目录没有残留任何旧源副本。

首次启用时，在 GitHub 仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。之后推送 `main` 即自动发布，不需要手工提交 `dist/`。

## 响应式约束

- 所有文档声明响应式 viewport，布局宽度使用 `min(可用宽度, 上限)`，不依赖固定桌面宽度。
- 主要断点为 `1400px`、`1080px`、`900px`、`780px`、`600px`、`520px` 和 `480px`：
  - 课程详情页不再有左侧目录侧栏：任意宽度下正文单列居中（最大 1120px），目录抽成独立页面 `renjiao/catalog.html` / `sujiao/catalog.html`；
  - 课程详情页【返回目录】在整屏滚动下为 `position: fixed`，始终浮动在视口左上角并与 `.lesson-shell` 内容左边缘对齐（宽屏 `max(20px, calc((100% - 1120px) / 2))`，`≤780px` 为 14px；`pointer: coarse` 下热区 44px、`top: 2px` 使底边停在 46px）；章节屏顶部预留 `clamp(50px, 5.8vh, 60px)`、底部内边距 0，三关屏在 `fitScreen` 中优先轻缩 `.challenge-grid`（下限 0.86），保证 1024×768 触屏下课程页仍是 `scaled=0` 的整屏吸附；拔高大厅的返回按钮保持随首屏滚走（专题库内部滚动不遮挡卡片）；
  - 三关区「一屏一卡」：全部 222 个课程页尾章的三关（3 张 `.challenge-card`）由 `page-snap.ts` 的 `splitQuizSection()` 拆成 3 个 `.quiz-screen` 整屏（首屏原章节标题、后两屏 `aria-hidden` 克隆标题，三屏 `.section-number` 改为 `3-1/3-2/3-3` 式编号；末屏带 `.score-bar`；`.challenge-grid-single.quiz-step-N` 保留 ① ② ③ 关卡色与序号；题卡/标题/得分条与 01/02 章节同宽，`.mini-*` 模型小图限宽 320px），整屏吸附列表用 3 个 `.quiz-screen` 替换原三关 section；知识卡片区（`.knowledge-card`）不拆；窄屏每屏 `min-height:100svh` 自然滚动；
  - `≥1400px` 桌面：实验台保持“左控制 + 右舞台”双列；`≤1080px` 折叠为单列；
  - `≤1080px`（iPad 竖屏与 1024 横屏）：人教版 `.lab-grid` 实验台改为单列，模型舞台获得完整可用宽度；
  - `≤900px` 或视口高度 `≤520px`（手机横屏）：人教版课头、三关卡片折为单列，顶部导航收进抽屉；`page-snap.ts` 的 `fitScreen` 在该条件进入窄屏模式，整屏缩放与 `.stage-canvas`/`.lab-grid` 内层 zoom 全部关闭（课程/实验台/首页/拔高与拔高/游戏大厅均按自然高度做 `page-snap-soft` 软吸附），避免把手机页面缩成看不清的一小块；
  - 目录页（`.cd-edition-switch`）、试卷页（`.exam-edition-switch`）、思维导图页（`.mm-edition-switch`）顶栏右侧均为版本下拉，共享 `EditionDropdown.tsx` + `EditionDropdown.css`：触发按钮显示当前版本，展开菜单 9 个版本、当前项高亮，点击外部 / Esc 收起；目录页与试卷页为高对比黄色触发按钮，导图页用中性 `--mm-surface` 按钮，菜单颜色由各页 `--edition-menu-*` 变量注入；
  - 独立目录页 `renjiao/catalog.html` / `sujiao/catalog.html` 的 `.cd-cards` 在 `>760px` 为两列网格 `repeat(2, minmax(0, 1fr))`（1440 宽屏单卡约 584px，页面自然纵向滚动），`≤760px` 折为单列；
  - `≤780px`：手机布局（标题、页脚、分数/数位等模型进一步压缩）；`≤520px` 游戏页 kicker/星级字号细化；
  - `pointer: coarse`：课程页与拔高页主要按钮、返回链接、`range` 统一 44px 触控热区，非 range 输入框字号 16px；
  - 推箱子关卡条在游戏页恢复为可换行胶囊按钮（12 关、最多 12 颗星完整可见），`≤600px` 棋盘按卡片实际内宽 `calc((100vw - 80px - (var(--cols)-1)*2px)/var(--cols))` 计算格子宽度并居中；拔高专题的手写装饰批注 `.scribble` 在 `≤1200px` 收起。
- 标题与间距使用 `clamp()`，网格使用 `minmax(0, 1fr)` 与 `min-width: 0`，图表和 ICE3 画布容器监听自身尺寸重绘。
- 课程页第一屏描述 `.lesson-lead` 用 `white-space: pre-line` 渲染 `\n` 换行：内容树页 lead 文本与手写页 `lead` 字符串都按短句分行（2–5 行），避免长句堆叠；描述内容需与该页主题和数学规则一致（如混合运算固定三行规则，不能漏掉有括号的情形）。
- 数学小史图文相符原则：每屏图片必须与标题/正文同一主题，图注只描述图中实际内容（不写图中不存在的物体或动作），alt 与作者/许可署名准确；2026-12-31 复查替换了曹冲称象（→水中亚洲象）与辨认方向（→司南模型）两张配图并改写 16 条图注，同步 3 条 alt、2 条署名与 2 条维基百科来源。
- 数学小史整屏（多屏）：`src/data/math-history.ts` 维护 32 个主题 / 48 屏，每个主题唯一映射 1 个页面（共 32 页；同一内容全站只出现一次，`suite_pages` 会校验 48 屏标题唯一且只分布在 32 页），`MathHistoryEntry.screens[]` 每屏含标题、4–5 段维基百科简化改写短段落（≤50 字）、本地化的维基共享资源历史图片 `assets/history/<key>.jpg`、图注、许可署名与资料来源；`MathHistorySection.tsx` 把每一屏渲染为独立的 `.history-section`，多屏时带“第 i / N 屏”标签，全部直接参与整屏吸附；内容树页经 `ContentLessonPage.withEndMatter()` 注入 `math-history` 占位节点（其后紧跟 `unit-practice`），手写页经两套课程骨架的 `pageId` 挂载；无条目的页面不渲染。
- 统计：`webpack.config.cjs` 的 `GA_MEASUREMENT_ID = "G-JKXQ80HN01"` 同时注入首页（HtmlWebpackPlugin 参数）与全部生成页（PageManifestPlugin）；旧 `GTM-NFJ6X8L2` 容器 404 已移除；
- 生成页首屏防闪：`PageManifestPlugin` 在 `<head>` 内联 `#page-critical-style`（主题背景 + 骨架屏样式）与 `<div id="page-boot">` 骨架屏，`page-runtime.tsx` 的 `PageHost` 用 `useLayoutEffect` 在首帧提交后移除；`src/index.html` 有 `#home-critical-style` 背景；
- 单元综合练习整屏（每页 6 屏 × 6 题 = 36 题：基础巩固 3 屏 / 变式提升 2 屏 / 综合应用 1 屏）：`src/data/practice/regional-papers.ts` 维护各地区真题库（100 套，2025—2027 学年）；`src/data/practice/specs.ts` 为 891 个单元/试点页逐一配置出题配方（`{ g, p }` 生成器与参数），`generators-*.ts` 负责出题（数与运算、分数小数百分数、量、图形几何、位置运动、统计概率、综合实践），`index.ts` 的 `getUnitPractice(key)` 以页面 key 为种子确定性生成并缓存：每屏由 1–3 个生成器均分 6 题，三屏为“基础巩固/变式提升/综合应用”，全页题干去重；`answer.ts` 提供纯函数答案判定（数值容差、等价分数、全角归一化）。`UnitPracticeSection.tsx` 每屏渲染独立 `.practice-section`（参与整屏吸附，位于数学小史之后，页脚/底部导航挂在最后一屏），支持填空（回车/核对）与选择（点选即时判定）、“答错了再想想”、解析反馈、本屏计分与重做；样式 `UnitPracticeSection.css` 使用主题变量，桌面 2 列、≤1100px 紧凑排版（保证 1024×768 不触发整屏缩放）、≤760px 单列；`tests/lessons/unit-practice.test.mjs` 与 `suite_pages`/`suite_lessons` 三重守卫。
- 首页为单屏落地页：`CatalogPage` 只保留 `.catalog-hero`（搜索框 + 正下方 `<a class="hero-start">`【开始学习】+ 右侧学习入口卡片），不再渲染旧目录工作区；按钮默认指向当前版本 `catalog.html`，输入关键词后带 `?q=` 跳转，目录页 `CourseCatalogPage` 的 `initialQuery()` 读取后预填搜索框；`page-snap.ts` 的 home 模式仅把 `.catalog-hero` 作为单屏并将 `.site-footer` 作为 attached，桌面/平板 `page-snap-strict` 一屏内展示，手机 `page-snap-soft` 自然滚动。
- 宽内容只在自身容器内滚动或裁切，不给整页添加 `overflow-x: hidden` 来掩盖溢出；`.multiplication-workbench`、`.big-digit-strip`、`percent-grid` 等模型改为容器内自适应宽度。
- ICE3 引擎会把 scene / overlay 两层 canvas 绝对定位铺满宿主容器（由容器自身监听 `ResizeObserver` 调 `engine.resize()`），舞台保持明确最小高度，避免 canvas 的固有宽高比在窄屏或单栏布局中反向撑高容器。
- 响应式验收矩阵覆盖主流大屏手机（`360×800`、`390×844`、`393×852`、`412×915`、`430×932`）、主流 iPad 竖屏/横屏（`768×1024`、`810×1080`、`820×1180`、`834×1194`、`1024×768`、`1024×1366`、`1080×810`、`1133×744`、`1180×820`、`1194×834`、`1366×1024`）与桌面（`1440×900`）；1006 页 + 首页 + 实验台逐页审计页面横向溢出、右侧越界、文字裁切、内部滚动容器和控制台错误，结果均为 0；手机端缩放页 0，平板 `820×1180` 缩放页 0，`1024×768` 仅 11 个拔高页轻量缩放、`1440×900` 仅 1 页（0.95）。

## 绘图组件与圆角兜底

- 实验台内 `button`、`*-board`、`*-workbench`、`*-grid`、`*-model` 的童趣圆角（12px / 16px）全部写在零特异性 `:where(.lab-stage) :where(...)` 里：只给未声明圆角的元素兜底，组件自身的 `border-radius`（圆形转盘 `.spinner`、硬币 `.money-piece.coin`、砝码 `.weight-chip`、圆底摸球袋 `.probability-bag` 等）优先。此前高特异性覆盖会把圆画成圆角方块，甚至把 `bar-level` 堆叠格切成药丸状。
- 仪器绘制件：双盘天平 `.balance`（横梁、立柱、底座、吊绳、秤盘、三角支点）与表盘秤 `.dial-scale`（SVG 表盘 + 刻度/数字/单位铭牌 + 指针 + 转轴；`data-unit="克|千克"` 切换刻度，克 0–250g、千克 0–40kg）位于 `*-measurement.css` / `*-model-experiments.css`；风车 `.windmill` 为带轮毂的四叶片造型；摸球袋、转盘、金币、柱状图堆叠格保持各自固有形状。
- 深色主题下这些绘制件的指针、刻度、数字、支点与叶片在 `src/styles/course-dark.css` 人工调色，保证与浅色同构且可读。
- 圆角兜底只针对独立操作按钮；表格/网格类按钮必须显式还原或统一圆角，避免同排方格圆角不一：`.decimal-grid button`、`.algorithm-grid button`、`.logic-grid button`、`.digit-ribbon .point-slot` 等 `border-radius:0`，`.chain-step`、`.law-side`、`.compass-center` 显式 `12px`。
- 真实双盘天平（`sj-gram-kg`）：`sj-gram-kg-1.ts` 行为模块在 `.balance` 内注入 `svg.balance-svg`（`.balance-beam-art` 横梁/指针绕 `300px 70px` 旋转，`.balance-pan-art` 链盘随横梁位移，`.balance-pan` 透明交互层按百分比定位），通过 `--beam-tilt` 与 `balance-tilt` 事件与既有配平逻辑联动，旧 `.balance::before`/`.balance-pivot`/`.balance-base` 在 `.balance.real-balance` 下隐藏。物品与砝码插画由 `SujiaoLesson.objectIcon(kind)` / `RenjiaoLesson.objectIcon(kind)` 各自独立提供（apple/milk/rice/watermelon/coin/child），一袋米画成米袋、一瓶牛奶画成奶瓶；砝码按钮内嵌带提钮的 SVG 砝码与文字标签，不再使用圆形色块；`.weight-label` 为奶油色标签牌 + 深墨字（颜色内联固定以豁免深色编译器反转），秤盘 `.balance-pan` 用 `flex-wrap:wrap-reverse` 从盘底起排，桌面盘内砝码 38/37/35px 同排坐进加宽秤盘（最多 4 枚），手机/多枚时以 `margin-top:-12px` 让换行小堆贴合不悬空；物体插画底对齐落到盘底。
- SVG 图形标签配色约定：固定浅色插画/节点（路径树、一笔画顶点、展开图面、钟面数字与刻度）上的文字必须用元素内联 `style` 固定深墨色，不能被深色编译器的 `fill` 规则反转成浅色；背景随主题变化的舞台标签（图形拼割说明、周期问题序号、正反比例坐标轴）统一用 `.cut-caption`/`.pos-label`/`.pos-label.now`/`.pos-note`/`.axis-label` 等类写 `color + fill: currentColor`，由深色编译器自动生成浅色字覆盖；Canvas 条形统计图读取 `--ink` 并保持 12–13px 字号。
- 富媒体交互（苏教版三上先行）：`src/features/sujiao/cube-observer/cube-observer-ice3.ts` 用 ICE3 WebGL2 渲染三维积木观察器（`ICEBoxGeometry` + `ICEBasicMaterial` + 模型组绕中心旋转矩阵，支持拖拽/滚轮/视角平滑过渡；`sj-observe-2` 行为模块在 WebGL 初始化失败时回退到 Canvas 2D `SujiaoCubeObserver`）；`sj-motion-1` 在 `.motion-board` 插入动态 SVG 导引层（`.motion-guide`，平移向量/对称多边形与对应点/旋转弧）；`sj-date-calendar` 在 24 时面板插入 24 小时 SVG 表盘（`.time-dial`，指针 transform 过渡）；`sj-data-collect`/`-2` 在统计栏下插入 Canvas 条形统计图（`.tally-chart`，MutationObserver 读取正字记录 + rAF 缓动重绘）。这些扩展只改行为模块/共享样式或新增特性模块，不改页面数据、题目与章节顺序。
- 交互增强（苏教版三上先行）：共享脚本 `assets/sujiao-lesson.js` 暴露 `SujiaoLesson.enableDragPlace({ source, itemSelector, dropRoot, dropSelector, onDrop })`，用 Pointer Events 为既有“点选→点目标”操作台增加拖拽投放（拖影 `.drag-ghost`、落点 `.drop-ready`/`.drop-hover` 高亮、拖拽结束只屏蔽紧随其后的 1 次原生 click），未拖动时不拦截原点击流程；`sujiao-lesson.css` 提供触屏 `touch-action:none`、按压与 `.stage-message.success` 弹跳反馈。当前接入：`sj-mixed-ops-2`（运算符→步骤槽）、`sj-date-calendar`（月份卡→天数盒）、`sj-gram-kg`（砝码↔秤盘）、`sj-data-collect`/`-2`（调查卡→统计栏）、`sj-times-meaning-2`（拖动倍数条增减份数）。
- 等宽轨道与符号方框：需要等宽的网格用 `repeat(n, minmax(0, 1fr))` 并给单元格 `min-width:0`（`1fr` 会被两位数内容或全角 `＋` 的 min-content 撑宽）；带框符号按钮用固定 `width/height` + `inline-flex` 居中，不依赖字体行盒（全角 `＋` 与 `×` 的字体度量不同，会造成方框高低不一）。`tests/browser` 的 `pages`（合并 1 条）与 `lessons`（15 条）会回归这些尺寸。

## 字号规范（全站统一阶梯）

- 面向小学 1–6 年级阅读，全站 `font-size` 与 `font` 简写统一收敛到 13 档阶梯（px）：`14 / 15 / 16 / 18 / 20 / 22 / 24 / 26 / 28 / 32 / 36 / 40 / 44`（对应 rem：`0.875 / 0.9375 / 1 / 1.125 / 1.25 / 1.375 / 1.5 / 1.625 / 1.75 / 2 / 2.25 / 2.5 / 2.75`）。
- 下限 14px：说明、标签、步骤卡、统计条、分页器、提示按钮等任何可读文字不再低于 0.875rem；浏览器默认给 `button` / `input` 的 13.33px 由 `content-page.css` 里零特异性的 `:where(.page-root) :where(button, input, select, textarea){font-family:inherit;font-size:inherit}` 兜底为继承。
- 上限 44px：课头 `h1` 用 `clamp(2.25rem, …, 2.75rem)`，节标题 `h2` 上限 2.25rem，算式/模型区上限 2.5rem，避免标题挤占首屏或压过实验台；`clamp()` 只改上下界的绝对长度，`vw` / `vh` 中间项不变。
- 仅 4 类装饰性展示不参与上限压缩：首页 `.hero-copy h1`、实验台 `.lab-hero h1`、数数页 `.big-digit`（8rem 大数字）、`*-model-experiments.css` 的 `.stability-shape::before`（5.5rem 图形符号）；SVG `<text font-size="…">` 属性按视图坐标量算，不作 CSS 字号改写。
- 覆盖范围：28 个共享课程样式（`renjiao-*` / `sujiao-*`）、`src/components/**`、`src/features/**`、`src/styles/app.css`、`src/static/site/games/*.css`、`src/tv-remote.css`、93 个内容模块的 `inlineStyles` / 属性 `style`、8 个行为模块的内联 `font-size` 字符串、TSX 内联样式与 ECharts `fontSize`。修改字号时保持在这条阶梯上。

## 主题系统（首页 + 1006 页面深色主题）

- 主题偏好唯一键为 `localStorage["math-viz:theme"]`（默认 `dark`），由 `src/theme.ts` 负责读写与 `applyTheme`（同步 `<html data-theme>`、`color-scheme`、`meta theme-color`）。
- 所有页面（`index.html` 与 `PageManifestPlugin` 生成的 1006 个页面，含目录页、试卷页、思维导图页与试点课程页）头部都注入同一份 `src/theme-boot.js`，首屏绘制前写入 `data-theme`，避免深色页面闪白；`webpack.config.cjs` 同时把该脚本作为 `themeBoot` 传给 `HtmlWebpackPlugin` 模板。
- 首页顶部导航的主题开关写入偏好后，其它已打开页面（课程页或另一个首页）通过 `storage` 事件实时跟随；课程页在 `page-runtime.tsx` 启动时调用 `initThemeSync()`，并在 `<html>` 写入 `data-page-id`。
- 课程页深色样式由**共享编译器** `src/dark-css/compile-dark-css.ts` 生成，不逐页手写：
  - 构建期：`scripts/build-course-dark-css.mjs`（`npm run build:dark`，挂在 `prebuild`/`prestart`/`prewatch`）把 25 个全局共享样式合并编译为 `src/styles/course-dark.generated.css`（苏教版样式与人教版同构，直接复用同一份编译结果）；只服务单页的 `SumDifferenceLesson.css`、`pattern-game.css`、`sokoban-game.css` 以 `:where([data-page-id="..."])` 作用域单独编译；同时把共享颜色 token 输出到 `src/generated/shared-course-vars.json`。
  - 运行期：`ContentLessonPage` 对页面 `inlineStyles` 调用同一个编译器并把结果作为深色 `<style>` 与浅色样式一起渲染（传入共享变量表用于解析 `var(--accent)` 等 token）。
  - 编译器规则：每条选择器加 `html[data-theme="dark"]` 前缀并保留 `!important`；颜色按属性语义转换（背景/表面压暗到亮度上限、文字提亮、边框转深、强调色按文字/填充/边框区分；`var(--x)` 按使用处上下文解析，支持别名变量与 CSS 命名色；深色半透明纹理转浅色叠加）；跳过 `@keyframes`/`@font-face`/`@import`。
  - 人工调校层 `src/styles/course-dark.css` 在生成样式之后加载，只保留一到六年级深色主题色（`--grade-*`）与少量设计细节。
- 守卫：`tests/lessons/dark-course.test.mjs` 校验编译器规则、共享生成物最新与接入点；1006 页深色逐元素 WCAG 对比度审计（正文 ≥ 4.5、大字 ≥ 3.0）0 处不达标；浅色主题下首页、目录页、试卷页、891 个课程页（含 669 个试点页）同样 0 处不达标（`suite_audits.py` 门禁）。

## 配色设计系统（晨光纸墨 / 夜墨）

- **浅色「晨光纸墨」**：纸底 `#f6f2e9`、表面 `#fffdf8`、次级表面 `#f1ede3`、正文 `#1d3245`（11.8:1）、次级文字 `#536574`、辅助文字 `#5f6e7a`、海蓝主色 `#2e63c4`、陶土橙强调 `#b34823`、翠绿 `#2b7356`、金色 `#8f5d06`、鸢尾 `#6547a8`；首页应用（`src/styles/app.css`）、独立目录页（`CourseCatalogPage.css` 的 `--cd-*`）、试卷页（`ExamPaperPage.css` 的 `--ex-*`）、891 个课程页（其中 222 个使用 `renjiao/sujiao-lesson.css`、`LessonLayout.css` / `SujiaoLessonLayout.css`，669 个试点页使用 `PilotLessonPage.css`）使用同一套中性色与品牌色。
- **深色「夜墨」**：画布 `#121821`、表面 `#1a222e`、浮层 `#222c3b`、墨白 `#e9eef6`（15.3:1）、次级文字 `#a9b5c5`、辅助文字 `#8b9aae`；强调色海蓝 `#8aabf5`、珊瑚 `#f69176`、翠绿 `#5fd0aa`、蜜金 `#ecc05a`、鸢尾 `#bda8f5`（降低饱和度避免暗底荧光感）。`course-dark.css` 在自动生成的深色覆盖之后统一 `body` 画布，并把拔高区 / 游戏区深色 body 底色收口到 `--paper`。
- **六个年级主题**：翡翠 / 海蓝 / 蜜金 / 蔷薇 / 鸢尾 / 陶土；每组 `--grade / --grade-on / --grade-soft / --grade-text` 在浅色、深色、`body[data-grade]` 与 `.renjiao-lesson-grade-*` / `.sujiao-lesson-grade-*` 下均按 WCAG AA 调校（色块文字、浅底胶囊文字、纸底强调文字 ≥4.5:1）。
- **theme-color**：`src/theme.ts` 的 `THEME_COLORS`、`src/theme-boot.js`、`src/index.html` 与 `webpack.config.cjs`（`PageManifestPlugin`）统一为深色 `#121821` / 浅色 `#1d3245`。
- **守卫**：`tests/lessons/palette.test.mjs` 校验令牌跨页面族一致与全部核心色对的 WCAG 对比度（正文 ≥7:1、其他 ≥4.5:1）；`suite_audits.py` 校验深色 1006 页与浅色 836 页（首页 / 目录页 / 试卷页 / 891 课程页 / 6 思维导图页，含 403 试点页）0 处文字对比度不达标。拔高区与游戏区沿用各自内联浅色画板，未纳入浅色门禁（深色由编译器统一映射并通过全量审计）。

## 浏览器端到端回归（tests/browser）

- `tests/browser/run_regression.py` 为入口（Python + Playwright，不入 npm 依赖）；先 `npm run build`，脚本自动用随机端口的 `ThreadingHTTPServer` 服务 `dist/`。
- 用例集：`suite_pages.py`（1009 URL 冒烟 + 站内链接/资源解析）、`suite_home_lab.py`、`suite_lessons.py`、`suite_games.py`、`suite_theme.py`、`suite_audits.py`（1009 页深色 WCAG 对比度 + 浅色主题对比度、11 视口×1009 页布局矩阵（320 到 1920、含手机横屏）、TV 遥控器与目录页版本下拉）、`suite_exams.py`（人教/苏教期中/期末在线试卷入口、选择、作答阅卷、重做与最好成绩、主题与响应式）、`suite_mindmap.py`（9 版思维导图入口、书册切换、单元折叠与键盘、目录大纲视图、移动端与主题，498 条）、`suite_pilot.py`（北师大版 1–6 年级 / 北京版 1–6 年级 / 沪教版 1–5 年级首页与目录、互动实验含二至六年级 13 类高级舞台抽样、三关、综合练习、北师大版 131 套（24 套期中期末 + 107 套单元测试卷）/ 北京版 120 套 / 沪教版 89 套试卷、移动端）。
- 重型扫描用 `ProcessPoolExecutor` 分片并行（每进程独立 Chromium）；多线程静态服务避免并发复位连接。修改共享样式、主题或交互后应重跑对应用例集。

## 页面 React 化架构（731 / 1006 页完成）

整站 1006 页已全部成为 React 组件，按复杂度分三条路线，但共享同一套目录、页面清单、样式与校验工具：

### 1. 手写原生 React 实验（23 页）

人教版 `page-001`～`page-006`、`page-018`（凑十法）、`page-030`（分数是什么）、`page-051`（破十法），苏教版 13 页（`sj-num-1to5`、`sj-num-6to10`、`sj-num-6to10-2`、`sj-carry-add`、`sj-num-11to20`、`sj-carry-add-2`、`sj-sub-borrow`、`sj-num-100`、`sj-num-100-2`、`sj-addsub-100`、`sj-addsub-100-2`、`sj-addsub-100b`、`sj-frac-intro`）与拔高区 `page-026`（和差问题）。每页采用四层结构：

1. `src/features/[sujiao/]<domain>/<name>-model.ts`：纯函数模型、随机出题器、三关题目数据（含 `QuizVisual` 描述的小图）。
2. `src/features/[sujiao/]<domain>/use<Name>.ts`：状态与事件收敛成 Hook。
3. `src/features/[sujiao/]<domain>/<Name>Lab.tsx`：只用共享组件拼装的实验台。
4. `src/pages/<kind>/page-xxx.tsx`（苏教版为 `src/pages/sujiao/<slug>.tsx`）：声明课头、学习章节与三关，使用 `CourseLessonLayout`（人教版）或 `SujiaoCourseLessonLayout`（苏教版）、`LessonSection`、`QuizDeck`。

共享组件位于 `src/components/lesson/`：`LessonPrimitives`、`LessonLayout`（人教版）、`SujiaoLessonLayout`（苏教版，配套 `SujiaoLessonLayout.css`）、`CourseCatalogPage`（独立目录页，配套 `CourseCatalogPage.css`）、`ExamPaperPage`（在线试卷页，配套 `ExamPaperPage.css`）、`MindMapPage`（知识点思维导图页，配套 `MindMapPage.css`）、`CoursePager`（详情页底部导航，配套 `CoursePager.css`）、`LabWorkbench`、`QuizDeck` + `QuizVisual`、`RangeControl`、`CourseSidebar`（全部 220 个课内页面共用，按版本读取目录）。

### 2. 结构化内容树页面（285 页）

人教版/拔高/游戏内容树由旧页面迁移转换生成，苏教版 114 页为独立编写；全部由 `scripts/build-content-pages.mjs` 按内容树刷新薄组件与注释；生成物分三层：

1. `src/content/pages/<kind>/page-xxx.ts`（苏教版为 `src/content/pages/sujiao/<slug>.ts`）：`ContentPageDefinition` 纯数据模块，包含页面元信息、`styleLinks`（原 `<link>` 样式表引用，苏教版为 `../assets/sujiao-*.css`）、`inlineStyles`（原 `<style>` 文本）、内容树 `content`（`ContentNode` 元组：`[标签, 属性表, 子节点]`，文本为字符串）与脚本顺序 `scripts`。
2. `src/content/behaviors/<kind>/page-xxx-N.ts`（苏教版为 `src/content/behaviors/sujiao/<slug>-N.ts`）：每个原始内联脚本一个行为模块，原代码原样放在导出的 `run()` 中（`// @ts-nocheck`，文件内 `PAGE_BEHAVIOR_START` / `PAGE_BEHAVIOR_END` 标记用于测试还原源码）。
3. `src/pages/<kind>/page-xxx.tsx`（苏教版为 `src/pages/sujiao/<slug>.tsx`）：1～6 行薄壳，只做 `export default createContentPage(page, [行为模块...])`。

共享运行时位于 `src/components/content/`：

- `ContentLessonPage.tsx`：在组件内渲染样式表引用与内联样式，用 `ContentNodes` 渲染内容树，并在挂载时按原顺序执行共享脚本（`shared-scripts.ts`，做查询串归一化）与页面行为模块；按页面 id 前缀（`renjiao/*` 或 `sujiao/*`）选择版本挂载 React `CourseSidebar` 渲染课程侧栏（目录数据只来自各自的 catalog 文件）；不再有版本上下文覆盖。
- `ContentNodes.tsx` + `props.ts`：把内容树递归渲染为 React 元素；统一处理 `class/for/tabindex/inputmode` 等属性映射、布尔属性、SVG 驼峰属性、内联 `style` 字符串、表单 `defaultValue/defaultChecked`，并过滤表格结构标签里的空白文本节点。
- `createContentPage.tsx`：页面组件工厂，避免 285 个内容树页面重复写外壳。

### 3. 校验与回归

- `scripts/lib/page-source.mjs` 的 `readPageSource()`、`renderPageHtml()` 会从内容树还原 HTML、从行为模块还原原始内联脚本，因此 `verify_renjiao_refactor.mjs` 仍对全部 94 个人教版页面校验 279 道题的答案顺序与 `requiredTopics`，`verify_direct_manipulation.mjs` 仍对 94 个人教版页面校验操作标记与交互契约，`tests/games/` 的 16 组断言仍读取页面真实脚本源码。
- `tests/lessons/content-pages.test.mjs` 守卫工程完整性：1006 页全部登记在 `page-manifest.json` 且无迁移期字段（`headHtml`、`contentModule`、`migration`）、285 个结构化数据模块（含苏教版 114 个）、345 个行为模块（含苏教版 148 个）、721 个非内容树页面（25 个手写课程页 + 669 个北师大版/北京版/沪教版试点页 + 5 个目录页 + 5 个试卷页 + 5 个思维导图页）、不再存在 `LegacyPage`、`dangerouslySetInnerHTML`、`bodyHtml` 字段，并校验图标与样式无外部网络引用；另有专项测试断言苏教版内容、行为、样式、特性库与共享脚本不引用任何人教版资源。
- 全部 1057 个 `.tsx` 组件文件头部都必须有中文注释块（说明主要功能或学习内容），内容树页面的注释由 `scripts/build-content-pages.mjs` 按“区域 · 课名 / 学习内容 / 页面章节 / 组件职责”生成，并由同一测试守卫。
- 页面清单 `src/generated/page-manifest.json` 只包含 `id`、`kind`、`sourcePath`、`outputPath`、`title`、`description`、`componentModule` 与可选的 `dataModule`；`npm run verify:pages` 同时核对组件、数据模块与 1006 个按页代码块。
- 文档只保留 `README.md`、`AGENTS.md`、`src/content/AGENTS.md` 与本架构文档；旧版 HTML 迁移脚本、历史审计与旧设计文档已清理。

新增或调整页面时：先在 `src/content/AGENTS.md` 对应流程中更新内容树/行为模块，或在 `src/features/`（人教版）/ `src/features/sujiao/`（苏教版）编写手写实验组件；编辑 `page-manifest.json` 后运行 `node scripts/build-content-pages.mjs` 刷新内容树页面的薄组件与注释；最后运行 `npm run check` 并做浏览器回归。苏教版页面只改 `sujiao` 目录下的文件，不引用 `renjiao` 资源。
