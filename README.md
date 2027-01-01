# 看得见的数学 · 小学数学可视化

**🔗 在线访问**：<https://damoqiongqiu.github.io/math-viz/>

> **【特别声明】**
> 本项目 fork 自开源工程 [userheyy/xiaoxue-math-viz](https://github.com/userheyy/xiaoxue-math-viz)（原作者 [userheyy](https://github.com/userheyy)，原版在线地址：<https://userheyy.github.io/xiaoxue-math-viz/>）。
> 课程的选题体系、教学文案、交互设计与美术风格均来自原作者；当前仓库（<https://github.com/damoqiongqiu/math-viz>）在此基础上完成了全站 React 化、英文工程路径、共享组件抽取、自动化校验与 iPad 响应式适配等重构，重构部分由本仓库维护者负责。
> 如果你只想体验原版，或对原始内容有建议，请直接前往原工程。

覆盖**人教版 + 苏教版 + 北京版 + 沪教版**小学数学：人教版 12 册 94 个课内知识点，苏教版（2024 年审定）12 册 128 个知识点，另外收录 **北京版（2024 新教材）1–6 年级上下册 12 册 110 个知识点**与 **沪教版（五四制，2024 新教材）1–5 年级上下册 10 册 72 个知识点**（共 **404 个课内知识点**）；另配 **76 个拔高专题**、**10 个思维训练游戏**，以及四版教材 **92 套期中 / 期末在线检测卷**（每套 32 题、满分 100 分）与北京版、沪教版 **165 套单元测试卷**（每套 20 题、满分 100 分），共 **257 套在线检测卷**（在线作答、自动阅卷并附逐题解析）。每个概念都做成能点击、能拖动、能亲眼验证的交互画面。不追求覆盖所有题型，只把每个概念做透、做到能上手用。

---

## 1. 项目概览

### 1.1 项目定位

- **纯静态站点**：产物只有 HTML、CSS、JS、JSON 与图片，无后端、无数据库、无运行时 CDN，断网可用。
- **全站 React 19**：500 个页面全部是 React 组件（285 个结构化内容树页 + 215 个手写课程页/试点课程页 + 4 个独立课程目录页 + 4 个期中/期末在线试卷页；苏教版 128 个课程页全部独立编写；北京版 110 页 + 沪教版 72 页为独立的试点互动课程页）；首页落地页与搜索、可视化实验台使用 Ant Design 6 + ECharts 6 + 自研 ICE3 三维引擎（`ice3`）。
- **讲义 + 直接操作 + 三关练习**：人教版每页包含概念讲解、可操作模型与三道递进挑战题（共 279 题）；拔高区每个专题包含讲解、可操作实验与合作探究；游戏区各游戏分难度档、自动出题、可无限刷。
- **电视遥控器友好**：首页与全部 500 个页面加载同一套遥控器增强（方向键空间导航 + 屏幕数字键盘 + 滑杆调节），针对小米电视遥控器（Android TV 键码 / TV 浏览器 UA），未启用 TV 模式时不影响桌面端行为。
- **顺序跟随教材**：人教版顺序由 `src/data/catalog.json` 维护，苏教版（2024 年审定）顺序由 `src/data/catalog-sujiao.json` 维护（年级 → 册次 → 单元 → 知识点）；拔高区与游戏区的顺序由页面清单与各自大厅行为模块维护。
- **用断言守正确性**：模型逻辑、题目答案顺序、页面直接操作契约、产物路径与组件注释均有自动化校验，全部挂入 `npm run check`。

### 1.2 内容规模

| 区域 | 页面数 | 组成 | 说明 |
| --- | --- | --- | --- |
| 人教版 `renjiao` | 94 | 84 个内容树页 + 10 个手写 React 页 | 1–6 年级 12 册，每页 3 道挑战题（共 282 题；其中 93 页/279 题的旧版契约由 `verify_renjiao_refactor` 逐题断言） |
| 苏教版 `sujiao` | 128 | 114 个内容树页 + 14 个手写 React 页（全部独立编写） | 2024 年审定教材 1–6 年级 12 册，覆盖全部单元与综合实践活动（含「图形的拼组」） |
| 拔高区 `boost` | 77 | 76 个内容树页（大厅 + 75 个专题）+ 1 个手写专题页（和差问题） | 大厅 `boost/hub.html` + 76 个专题 |
| 思维训练营 `games` | 11 | 11 个内容树页 | 大厅 `games/hub.html` + 10 个游戏 |
| 北京版 `beijing`（1–6 年级） | 110 | 110 个试点互动课程页（手写 React + 共享实验室组件） | 北京版 2024 新教材 1–6 年级 12 册（一上 8、一下 8、二上 8、二下 8、三上 10、三下 9、四上 9、四下 10、五上 9、五下 12、六上 9、六下 10）；目录 `src/data/catalog-beijing.json`，首页 `#/beijing`，目录 `beijing/catalog.html` |
| 沪教版 `shanghai`（1–5 年级，五四制） | 72 | 72 个试点互动课程页（手写 React + 共享实验室组件） | 沪教版（五四制）2024 新教材 1–5 年级 10 册（一上 6、一下 7、二上 7、二下 6、三上 8、三下 7、四上 8、四下 9、五上 8、五下 6；上海小学为 1–5 年级，不设六年级）；目录 `src/data/catalog-shanghai.json`，首页 `#/shanghai`，目录 `shanghai/catalog.html` |
| 独立目录页 | 4 | 人教、苏教、北京、沪教各一个（`<edition>/catalog.html`） | 课程详情页不再挂载侧栏，【返回目录】与底部导航跳到对应目录页 |
| 在线试卷页 | 4 | 人教、苏教、北京、沪教各一个（`<edition>/exam.html`） | 人教/苏教各 12 册 × 期中/期末 24 套（48 套）＋单元测试卷 0 套；北京版 12 册 × 期中/期末 24 套 + 96 套单元测试卷（120 套）；沪教版 10 册 × 期中/期末 20 套 + 69 套单元测试卷（89 套）；四版共 257 套（期中/期末 92 套 + 单元测试卷 165 套）。期中/期末每套六大题 32 小题 100 分（60/80/90 分钟）；单元测试卷每单元 1 套、四大题 20 小题每题 5 分共 100 分（40/45/50 分钟）；均支持在线作答、自动阅卷、逐题解析与最好成绩记录 |
| **合计** | **500** | **285 个内容树页 + 215 个手写/试点课程页 + 4 个独立目录页 + 4 个在线试卷页** | 345 个页面行为模块、548 个 `.tsx` 组件文件 |

### 1.3 学习产品原则

1. **动手看懂**：改动一个关键条件，画面立即响应，并把变化说成一句数学话。
2. **闯关练会**：三关按「看懂画面 → 套用方法 → 换情境迁移」递进，即时判断、按需提示。
3. **模型即操作台**：控制栏只负责换题与快捷预设，核心步骤尽量在模型中通过点击、拖拽、摆放、涂色或逐步计算完成。
4. **不编造课程**：人教版内容与顺序对照原版页面逐页保真；苏教版按 2024 年审定教材目录独立编写内容、课头与交互页面，不映射或复用任何人教版页面，新增或调整必须走校验。

---

## 2. 当前状态

### 2.1 全站 React 化（500 / 500）

- 所有页面均由 `src/` 构建输出，仓库根目录不再保留静态 HTML 副本；`LegacyPage`、`dangerouslySetInnerHTML`、`bodyHtml` 字段及旧类型文件已全部移除。
- **23 个手写原生 React 实验页**：`src/features/`（人教版）与 `src/features/sujiao/`（苏教版）各自按「纯函数模型 + Hook + 实验组件」组织，覆盖 1～5、6～10、11～20、100 以内数的认识、凑十法、破十法、100 以内加减法（一/二）、分数是什么、和差问题。
- **127 个苏教版知识点页面**：全部独立编写，不引用任何人教版页面、内容、行为或样式。其中 114 个是苏教版自己的内容树页（`src/content/pages/sujiao/<slug>.ts` + `src/content/behaviors/sujiao/<slug>-N.ts` + `src/pages/sujiao/<slug>.tsx` 薄壳，课头/页脚/返回链接直接写在苏教版数据里），13 个是苏教版手写 React 页（使用 `SujiaoLessonLayout` 与 `src/features/sujiao/`，覆盖 0~5、6~9、10、11~19、20~99、50 有多大、抢10、进位加法、退位减法、两位数加减、分数初步认识等）。
- **285 个结构化内容树页面**（人教版 84 + 苏教版 114 + 拔高区 76 + 游戏区 11）：`ContentPageDefinition` 数据模块 + 行为模块 + 共享 `ContentLessonPage` 运行时；页面组件是由 `createContentPage` 生成的薄壳。
- **345 个页面行为模块**（人教版 110 + 苏教版 148 + 拔高区 77 + 游戏区 10）：把原页面内联脚本收敛为 `run()` 函数，由 React 挂载生命周期按原顺序调用，保留起止标记供测试还原源码；苏教版行为模块是独立副本。
- **4 个在线试卷页**（`src/pages/exam/{renjiao,sujiao,beijing,shanghai}.tsx` 薄壳挂载共享 `ExamPaperPage`）：人教/苏教各 12 册各 24 套（48 套），北京版 1–6 年级 12 册 24 套 + 96 套单元测试卷（120 套），沪教版 1–5 年级 10 册 20 套 + 69 套单元测试卷（89 套），四版合计 257 套（期中/期末 92 套 + 单元测试卷 165 套）；试卷数据由 `src/data/practice/exam-scopes.ts` + `exams.ts` 按教材单元范围确定性出题（单元测试卷 ID 为 `<edition>-g<1-6>-<shang|xia>-u<单元序号>`），自动阅卷由 `exam-grade.ts` 纯函数完成。
- **北京版 1–6 年级 110 页 + 沪教版 1–5 年级 72 页（共 182 页）**（`src/pages/beijing/*.tsx`、`src/pages/shanghai/*.tsx` 薄壳 + `createPilotLessonPage`）：课程数据集中在 `src/data/pilot-lessons.ts`（北京版一年级 16 页 + 沪教版一年级 13 页）、`src/data/pilot-lessons-beijing.ts`（北京版二至六年级 94 页）与 `src/data/pilot-lessons-shanghai.ts`（沪教版二至五年级 59 页）；`PilotLessonPage` 渲染课头、1–3 个互动实验、三关挑战（复用练习生成器）、3 屏单元综合练习与 `CoursePager` 上下课导航；实验由 `PilotLabs.tsx` 的 9 类基础舞台（数一数/比多少/数的组成与数位表、分与合、加减法含三位数、立体/平面图形、钟表含分钟、人民币、数据分类、找规律、测量）与 `PilotLabsAdvanced.tsx` 的 13 类高级舞台（表内乘除与多位数/混合运算、分数、小数、周长面积与线与角、统计图表、运算律、因数倍数、长方体、年月日、方向与数对、搭配与植树、平移旋转、计算器）组成；页面使用独立 `PilotLessonPage.css`（晨光纸墨 / 夜墨令牌），支持深浅主题、学习进度记录和手机端布局。

### 2.2 英文工程路径

- 目录、文件名、页面 URL 与资源路径全部为英文 slug（小写字母、数字、连字符）。
- 页面 URL：人教版 `renjiao/<catalog-id>.html`、苏教版 `sujiao/<slug>.html`、北京版 `beijing/<slug>.html`、沪教版 `shanghai/<slug>.html`、拔高 `boost/<english-topic>.html`、游戏 `games/<english-game>.html`；独立目录页各版 `<edition>/catalog.html`，在线试卷页各版 `<edition>/exam.html`（`?paper=<edition>-g<1-6>-<shang|xia>-<mid|final>` 直链指定试卷；试点版目前为 `beijing/sh...-g1-...`）。
- 首页 `index.html` 支持两个 hash 路由：`#/` 人教版、`#/sujiao` 苏教版；首页搜索框下方提供【开始学习】按钮（输入关键词时以 `?q=<关键词>` 带入），统一进入对应版本的独立目录页 `catalog.html` 选课；课程详情页【返回目录】在整屏滚动时固定浮动在视口左上角（`position: fixed`，滚到任意一屏都能一键返回），与底部导航都跳转到同目录的 `catalog.html`（`renjiao/catalog.html` / `sujiao/catalog.html`），根目录 `catalog.html` 作为兼容入口，默认跳转到苏教版目录页 `sujiao/catalog.html`（保留 `?q=` 查询串）。
- 源码与静态资源不含任何非 ASCII 路径；`tests/lessons/content-pages.test.mjs` 与 `npm run verify:pages` 会拦截新增的非英文路径。

### 2.3 组件复用与统一交互

- **独立课程目录页与底部导航**：课程目录已从详情页侧栏抽成独立页面——共享组件 `CourseCatalogPage` 渲染 `renjiao/catalog.html`（94 个知识点）与 `sujiao/catalog.html`（128 个知识点），支持按年级筛选、搜索（含首页 `?q=` 带入的初始关键词）、继续上次学习、版本切换与返回首页（右上角版本切换为高对比黄色底座 + 深色当前项，避免选错教材版本，浅/深主题均满足 WCAG 对比度）。详情页（人教/苏教 222 页，含手写页与内容树页）不再挂载侧栏或悬浮目录按钮，正文居中显示；底部由共享组件 `CoursePager` 提供「上一课 / 查看完整目录 / 下一课」。两套课程骨架（`LessonLayout.tsx` / `SujiaoLessonLayout.tsx`）与两套静态资源（`renjiao-*` / `sujiao-*`）彼此独立，目录数据只维护 `src/data/catalog.json` 与 `src/data/catalog-sujiao.json`。目录页按教材版本在 `sessionStorage`（键 `math-viz:catalog-scroll:<edition>`）记住上次滚动位置：滚动时节流写入、离开页面时兜底补写，从课程页【返回目录】或重新打开目录页时在首帧前用 `useLayoutEffect` 恢复（两帧 rAF 校准），带 `?q=` 从首页搜索进入时不恢复旧位置、直接从顶部展示搜索结果。
- **实验台骨架**：手写实验页复用 `LabWorkbench` / `LabControls` / `LabStage` / `StatStrip` / `OptionButtons` / `ControlAction`；仅和差问题 `SumDifferenceLab` 因主题化布局保留自定义结构。
- **三关一屏一卡**：全部 222 个课程页的三关区（尾章 `section.lesson-section` 内的 3 张 `.challenge-card`）由 `page-snap.ts` 的 `splitQuizSection()` 在挂载时拆成 3 个 `.quiz-screen` 整屏，每屏只显示 1 张题卡：首屏保留原 `.section-heading`，后两屏使用 `aria-hidden` 的克隆标题，三屏章节编号按原编号拆成 `3-1 / 3-2 / 3-3`（原 02 则 2-1/2-2/2-3，徽标自适应宽度）；`.score-bar` 移入末屏；每屏网格带 `.challenge-grid-single` 与 `quiz-step-1/2/3`（还原 ② ③ 关卡色与序号：浅色走 `--green`/`--accent`，深色在 `course-dark.css` 覆盖为 `#2f523c`/`#662914` 保持达标对比度）；题卡、标题与得分条宽度 100%，与 01/02 章节实验台同宽（不再单独收窄到 880px），题干/输入框字号放大；题卡内的 `.mini-*` 模型小图限制 `max-width: min(100%, 320px)` 居中，避免随宽卡片等比变高。知识卡片区（17 页的 `.knowledge-card` 三卡同屏）保持原样不拆。桌面与 1024 触屏为 3 个独立整屏吸附（`scaled=0`），手机/窄屏每屏 `min-height:100svh` 自然滚动。
- **第一屏描述多行短句**：全部 222 个课程页第一屏 `.lesson-lead` 统一用 `\n` 分行（CSS `white-space: pre-line`），每条描述拆成 2–5 行短句，避免小朋友面对一长串句子；内容树页在 lead 字符串里写 `\n`，手写页用 JSX 表达式字符串。同时集中校正了串题/不完整描述：混合运算/四则运算页按「1、有括号时，先算括号里的内容；2、没有括号时，先算乘法、除法，再算加法、减法；3、只有同一级运算时，从左往右依次计算。」三行呈现；三角形页补齐按角分类与内角和 180°；`sj-date-calendar`、`sj-dec-div`、`sj-cuboid`/`-3`/`-4`、`sj-shapes-2-2`/`-3`、`sj-pattern-2`、`sj-big-number-2`/`-3`、`sj-num-10000-3`、`sj-prep-count-2`、`sj-classify-3`、`sj-proportion-2`、`sj-ratio-2`、`sj-motion-3`、`sj-optimize`、`sj-four-operations`/`-2`/`-4`、`sj-percent-2-2` 等原复用模板而跑题的描述已改成与该页主题一致。
- **数学小史整屏（多屏）**：32 个课程页（32 个主题、48 屏；每个主题只保留唯一 1 个主页面，同一内容全站只出现一次）在末尾增补「数学小史」整屏（`.history-section`，每屏 4–5 段面向小学生的短段落，每段一两句、≤50 字，依据维基百科简化改写 + 1 张维基共享资源本地化历史图片 + 图注/作者许可署名/维基百科来源）。主题不再局限一屏：0（婆罗摩笈多/巴赫沙利手稿 + 斐波那契《算盘书》）、位值制（印度-阿拉伯数字 + 中国算筹/四位分级）、负数（九章算术 + 婆罗摩笈多与欧洲接受）、分数（古埃及单位分数 + 分数线）、方程（古埃及“堆”与花拉子米 + 等号/x、y、z）、圆周率（阿基米德/刘徽 + 祖冲之）、面积（古埃及量地 + 刘徽出入相补）、时间（六十进制/日晷 + 摆钟）、统计图（普莱费尔 + 南丁格尔玫瑰图）、二进制（莱布尼茨 + 八卦/香农）、黄金比（欧几里得 + 斐波那契兔子）、克与千克/长度单位（曹冲称象 + 米制基准）、概率（帕斯卡-费马 + 伯努利《猜度术》）、乘法（九九表/清华简算表 + 纳皮尔筹）、图形运动（轴对称 + 瓷砖密铺）、位置（笛卡尔坐标 + 指南针）为 2 屏；圆括号（来历，不扩展方括号/花括号等超纲内容）、鸡兔同笼、七巧板、三角形内角和与新增的计数（伊尚戈骨）、算盘、小数、百分数、比和比例、角、因数与倍数（质数）、立体图形与体积、货币（交子/人民币）、集合与推理（韦恩图）、年月日（公历）、找规律（杨辉三角）为 1 屏。多屏时每屏在学科标签旁显示“第 1 / 2 屏”，全部 `.history-section` 各自作为独立整屏参与吸附，数学小史之后紧接 3 屏单元综合练习，页脚与底部上一课/下一课挂在全页最后一屏（综合练习末屏）；内容树页由 `ContentLessonPage.withEndMatter()` 注入 `math-history` 与 `unit-practice` 节点（`ContentNodes` 识别渲染），手写页由 `RenjiaoLessonLayout`/`SujiaoLessonLayout` 的 `pageId` 挂载；数据与映射在 `src/data/math-history.ts`（`MathHistoryEntry.screens[]`），图片位于 `src/static/site/assets/history/`（48 张，含新增斐波那契雕像、婆罗摩笈多浮雕、祖冲之铜像、南丁格尔玫瑰图、清华简算表、纳皮尔筹、维特鲁威人、巴比伦泥板 YBC 7289 等）；2026-12-31 去重：此前 32 个主题映射到 196 个页面造成同一小史在多页重复出现，现改为每个主题只挂在唯一一个最匹配的课程页（32 页 = 30 个苏教版 + 2 个人教版 `chicken-rabbit`、`set-venn`），其余页面不再显示小史：圆括号→sj-mixed-ops-2、0→sj-num-1to5、位值制→sj-big-number、负数→sj-negative、分数→sj-frac-intro、方程→sj-equation、圆→sj-circle、面积→sj-polygon-area、时间→sj-time-second、统计图→sj-data-collect、七巧板→sj-shapes-2-2、二进制→sj-big-number-3、黄金比→sj-ratio-2、曹冲称象/单位→sj-gram-kg、三角形→sj-triangle、概率→sj-probability、计数→sj-prep-count、算盘→sj-addsub-100、乘法→sj-mult-one-digit-2、小数→sj-decimal-meaning、百分数→sj-percent-2、比和比例→sj-ratio、角→sj-angle-measure、对称与密铺→sj-motion-1、位置与方向→sj-position-dir-2、质数→sj-factor-multiple、体积→sj-cuboid-2、货币→sj-money、集合与逻辑→set-venn、年月日→sj-date-calendar、找规律→sj-pattern；其余页面不再挂载。2026-12-31 图文相符复查：逐屏核对 48 屏的图片、标题、正文与图注——曹冲称象配图由 19 世纪黄铜天平换成水中亚洲象（Basile Morin 摄，CC BY-SA 4.0），辨认方向配图由现代指南针换成香港太空馆司南模型（Relammik 摄，CC BY-SA 3.0），并改写 16 条图注（同步 3 条 alt、2 条署名与 2 条维基百科来源）使图注只描述图中真实内容（如分数屏《莱因德纸草书》、负数屏《九章算术》书影、欧几里得/莱布尼茨/帕斯卡等肖像）；总屏数与图数不变（48 屏 / 48 张）。
- **视觉一致性修正**（2026-12-31）：集中排查并修复“同排方框高低/宽窄不一、按钮折行、圆角风格不统一”等视觉问题。① 运算符方框：`.parentheses-workbench button`（＋ / ×）改为固定方框（`inline-flex` 居中、`width/height:1.55em`、`min-width/min-height:54px`、`padding:0`），`.expression-token` 统一 `height:50px`（手机 44px）、运算符 `width:44px`（手机 42px）、`border-radius:0`，解决全角 `＋` 的行盒比 `×` 高导致的方框高低与圆角（按钮 12px / 数字格 0）不一致；② 等宽网格：`.hundred-chart`、`.mini-times-table`、`.stat-strip`、`.digit-controls` 由 `repeat(n,1fr)` 改为 `repeat(n,minmax(0,1fr))` 并给单元格 `min-width:0`（百数表/乘法表 10 列等宽，10、100 不再撑宽末列；统计条 3 卡等宽），`.bundle-grid` 手机端 `.add-bundle-slot` 与 `.ten-bundle` 同为 68px，`.segment-track` 手机端 `.add-segment` 与 `.unit-segment` 同为 38px；③ 竖式 `算个位/算十位`：`.vertical-action` 改 `font-size:1.05rem;line-height:1.2;white-space:nowrap;min-height:38px`，单行显示且结果格与 `?` 格等高；④ 苏教图形拼组工具栏：`.sj-compose-tools button` 不换行 + `.sj-shape` 固定 20px 图标（长方形 24×14），4 个按钮等高等宽且不再竖排折行；⑤ 圆角统一：`.decimal-grid button`、`.algorithm-grid button`、`.logic-grid button`、`.digit-ribbon .point-slot` 等表格网格内按钮改 `border-radius:0` 与方格一致，`.chain-step`、`.law-side`、`.compass-center` 统一 `border-radius:12px`；⑥ `games/make-24.html`：内联样式补 `.expr .primary`，『检查』按钮为 50px 高、左右 22px 内边距、16px 圆角深蓝按钮，不再被默认按钮样式压成 36×50 细框。
- **苏教版三年级上册交互增强（第一批，2026-12-31）**：不改变任何页面的教学内容、题目答案与章节顺序，只把已有操作台从“只能点选”升级为“可拖拽 + 点击仍可用”。① `sj-mixed-ops-2` 运算顺序台：可把运算符直接拖到当前步骤槽（拖错给出运算级别提示且不推进）；② `sj-date-calendar` 月份分类：可把月份卡拖进 31 天/30 天/二月盒（拖错保留提示不误归类）；③ `sj-gram-kg` 双盘秤：砝码可在砝码架与秤盘间双向拖拽；④ `sj-data-collect` 与 `sj-data-collect-2`：可把调查卡拖进猫/狗/兔统计栏；⑤ `sj-times-meaning-2` 倍数伸缩带：拖动橙色段或虚线“＋一份”一次增减多份，算式同步。实现为共享脚本 `assets/sujiao-lesson.js` 新增 `SujiaoLesson.enableDragPlace()`（不新增共享脚本文件，页面数据与脚本顺序未变）与 `sujiao-lesson.css` 的拖影/投放高亮/按压/成功弹跳样式；未拖动时完全走原点击流程，触屏使用 Pointer Events + `touch-action:none`，键盘点击与现有 TV 遥控逻辑不受影响。
- **苏教版三年级上册富媒体交互（第二批，2026-12-31，不改教学内容与顺序）**：① `sj-observe-2` 观察物体使用 **ICE3 WebGL2** 渲染真实三维积木：`src/features/sujiao/cube-observer/cube-observer-ice3.ts` 用 `ICEBoxGeometry`/`ICEBasicMaterial` 搭建前后两排三摞积木（蓝/绿/金分层着色、方向光与棱线），支持拖拽自由旋转、滚轮缩放、『斜着看 / 从前面看 / 从上面看 / 从右面看』平滑过渡到对应视角（绕模型中心旋转，避免俯视偏心）；WebGL 不可用时行为模块自动回退到原 Canvas 观察器 `sujiao-cube-observer.js`，三视图投影与按钮联动逻辑不变；② `sj-motion-1` 运动板新增动态 **SVG 导引层**：平移画出带箭头的移动向量（虚线流动动画）、轴对称画出原图/镜像多边形轮廓与对应点连线、旋转画出绕中心旋转弧与箭头，随拖动/滑块/模式切换实时重绘；③ `sj-date-calendar` 24 时计时法新增 **SVG 太阳表盘**：24 小时刻度、白天（6–18 时金色）与夜晚（深蓝）圆弧、指针随『退1小时/进1小时/回到下午3时』以 0.42s 缓动旋转并联动 `15时 ↔ 下午3时`；④ `sj-data-collect` 与 `sj-data-collect-2` 新增 **Canvas 动态条形统计图**：监听统计栏 DOM 变化，从正字/竖线记录读取猫/狗/兔数量，柱子用 rAF 缓动长高、显示刻度线与数值，『重新调查』后回落到空图，颜色取当前主题 CSS 变量。
- **真实双盘天平插画（`sj-gram-kg` 曹冲称象与 `renjiao/gram-kg`，2026-12-31）**：把原先用 CSS 拼的简陋双盘秤换成行为模块注入的 SVG 真实天平——深绿立柱与阶梯底座、黄铜横梁/轴帽/链绳、红色指针与刻度盘、两只银色秤盘；物品与插画一一对应——一个苹果、一瓶牛奶、一袋米、一个西瓜、硬币、小朋友均用专属 SVG 插画（一袋米画成印有“米”字的米袋、一瓶牛奶画成奶瓶，不再用饭碗/杯子 emoji；苏教版与人教版《克和千克》同步修复）；砝码画成带提钮的砝码造型（1kg/500g/100g 大小递减并带标签），不再是圆圈色块；重量估计卡片改为统一边框卡片并替换米袋插画；保留原 `#objectPan`/`#weightPan` 透明交互层（点击、拖拽投放照旧），行为脚本不再整体旋转 DOM，改为给 `.balance` 写 `--beam-tilt` 并派发 `balance-tilt` 事件，SVG 横梁绕 300,70 平滑旋转、链盘随横梁上下移动且始终水平；页面文字、题目答案与顺序未改。砝码标签改为奶油色标签牌 + 深墨字（颜色以内联样式固定，避免深色主题编译器把文字反转为浅色）；深/浅主题与桌面/手机下标签对比度均 ≥7:1。**秤盘内砝码排布进一步真实化（2026-12-31）**：双盘秤秤盘加宽（rx 56→78、悬挂点内移到 86/514、杠杆臂 230→214）、秤盘内砝码按盘宽缩小到 38/37/35px（标签 11px 仍清晰），桌面 1–4 枚砝码同排坐在盘底、不再悬浮到链条/横梁中间；手机与 5 枚以上时按底部起排换行，行与行以 -12px 上边距贴合叠放成小堆；物品插画底对齐落到盘底并放大到 58/46px。另全量排查其它积累型容器（钱币托盘/钱包、概率袋、方程左右盘、除法份额、集合区域、月份盒、数据统计栏等）无类似溢出或悬空问题。
- **详情页图形标签可读性集中修复（2026-12-31）**：排查全站 312 页与所有注入 SVG/Canvas 的行为模块，修复与砝码标签同类的“固定浅色图形上的文字被深色主题反转成浅色/过小”问题：① `boost/addition-and-multiplication-principles` 路径树节点文字（A/B/叶子）固定高对比颜色、叶子序号 11px 适配圆点；② `games/euler-path` 顶点字母、`games/folding-nets` 展开图面标签（甲乙丙丁…）固定深墨字压在浅色顶点/面上；③ `renjiao/clock` 钟面数字、`renjiao/time-second` 与 `sujiao/sj-time-second` 模拟钟数字/分钟刻度/60 条刻度线固定在浅色钟盘上用深色；④ 舞台背景随主题变化的 SVG 标签（`boost/shape-composition-and-splitting` 说明文字、`boost/periodicity-problems` 组内序号/高亮序号/说明、`boost/direct-inverse-proportion-problems` 坐标轴 x/y/0）改用 `color + fill: currentColor` 类，由深色编译器生成对应深色覆盖；⑤ 克和千克（人教/苏教副本）奶瓶图标去掉 4.5px 微缩“奶”字改为奶滴图形、米袋“米”字放大到 14；⑥ Canvas 条形统计图（`sj-data-collect`/`-2`）标签改用高对比 `--ink` 并把字号提到 12–13px。页面文字、题目答案与顺序未改。
- **单元综合练习（2026-12-31，222 个课程详情页）**：在数学小史之后为每一个详情页追加 **3 屏 × 6 题 = 18 道** 综合练习（人教 94 页 + 苏教 128 页，共 **3,996 道**，不修改原教学内容、题目与顺序）。三屏依次为“基础巩固 / 变式提升 / 综合应用”，支持**填空与选择**两种作答：填空按回车或点“核对”即时判题（答错提示“再想想”并允许重试，答对显示解析），选择即时判定；每屏显示“本屏已答对 x / 6 题”并可“重做本屏”。题目由 `src/data/practice/` 的确定性引擎生成：`specs.ts` 为 222 个单元逐一配置与本单元知识点对应的出题配方，`generators-*.ts` 提供计数、数位、口算/笔算、表内乘除、多位数乘除、混合运算与运算定律、分数/小数/百分数、比和比例、量与计量（长度/质量/面积/时间/日历/人民币）、平面与立体图形、位置方向与图形运动、观察物体、统计与可能性、搭配/植树/鸡兔同笼/鸽巢/优化/打电话/集合/逻辑推理、因数倍数/负数/奇偶性、规律与二进制等 40 类生成器；同一页面每次刷新题目完全一致，全站无重复题干。组件 `UnitPracticeSection.tsx` 只读取主题变量（自动适配深/浅主题），桌面 2 列、≤760px 单列，1024×768 采用紧凑排版保证整屏不缩放；单元测试 `tests/lessons/unit-practice.test.mjs` 校验 222 页全部覆盖、3 屏 × 6 题、题干唯一、答案与解析齐全及抽样主题对齐。
- **其他共享件**：`QuizDeck`（三关答题器）、`QuizVisual`（竖式、数位表、百数表、小棒、五格阵、十格阵、凑十圆点等小图）、`RangeControl`（滑杆）。
- **图标全部来自 npm**：统一使用 `@ant-design/icons@6.3.4`，随 webpack 打包进本地页面块，不引用任何远程字体、CDN 或在线图标服务。

### 2.4 首页与顶部导航

- 首页 `index.html`（`CatalogPage`，单屏落地页，不再内嵌选课列表）：
  - 主视觉标题为「**看得见的数学**」，配搜索框（按标题、年级、单元、动作、描述匹配，仅提示匹配到的知识点数量）；
  - 搜索框正下方是醒目的【开始学习】按钮（浅色主题蓝底白字、深色主题珊瑚底深色字，均在暗色对比度审计内）：默认跳转到当前版本的独立目录页（人教版 `renjiao/catalog.html`、苏教版 `sujiao/catalog.html`）；在搜索框输入关键词后，按钮链接变为 `catalog.html?q=<关键词>`，回车同样跳转，目录页读取后预填搜索框并筛选结果；
  - 原首页「按年级找课」年级筛选栏与按册次/单元折叠的课程列表已彻底删除（DOM 与 `.catalog-workspace`/`.grade-*`/`.topic-*` 样式一并移除），选课统一在独立目录页完成；
  - 右侧「学习入口」卡片：有学习记录时展示「继续上次学习」，否则引导至「分数是什么」；下方提供「拔高专题 76」「思维训练营 10」「期中期末试卷 24」三个入口（试卷入口按当前首页版本指向 `renjiao/exam.html` 或 `sujiao/exam.html`）。
- 顶部一级导航（桌面端与抽屉端顺序一致）：
  1. 「小学数学」按钮内直接显示当前选中的版本徽标（如「小学数学 人教版」），下拉菜单列出人教版（`#/`）、苏教版（`#/sujiao`，带出版社说明、「当前」标记与对勾高亮）；菜单支持鼠标悬停（带延迟）、点击、触屏点按、方向下键展开，Escape/点击外部/选择后收起
  2. 「拔高专题」→ `boost/hub.html`
  3. 「思维训练营」→ `games/hub.html`
  4. 「可视化实验台」→ `#/lab`（位于最右侧）
- 导航条右上角提供 **dark / light 主题切换按钮**（圆形按钮，太阳 / 月亮图标以旋转 + 缩放动画互相变换，44px 热区只占一个圆钮宽度，比双图标滑块更省导航空间）：默认 **dark**，选中结果写入 `localStorage` 的 `math-viz:theme`；`src/index.html` 头部内联脚本在首屏绘制前同步 `<html data-theme>`，避免默认深色闪白；`<html data-theme>`、`color-scheme` 与 `<meta name="theme-color">` 由 `src/theme.ts` 统一维护。
- 窄屏下顶部导航收进右侧抽屉（主题开关仍留在导航条右上角，紧邻菜单按钮）；首页与实验台之间使用 hash 路由（`#/`、`#/lab`）。
- **版本下拉交互**：按钮用 `aria-haspopup="menu"`、`aria-expanded`、`aria-label`（含当前版本）描述状态，`is-open` 时下拉箭头旋转 180°；触屏点按只切换开关、不依赖 hover，`≤1023px` 收起桌面导航进抽屉（抽屉里当前版本同样为选中态）。
- **多版本口径**：首页眉题与页脚按版本显示年级范围（人教/苏教/北京版为 `1–6 年级`，沪教版为 `1–5 年级（五四制）`）；顶部版本下拉菜单和目录页/试卷页版本切换条统一提供 **人教版 / 苏教版 / 北京版 / 沪教版** 四个版本；首页路由为 `#/`、`#/sujiao`、`#/beijing`、`#/shanghai`。
- 左上角品牌区：大标题「看得见的数学」右侧显示版本徽标 `vX.Y.Z`（`brand-version` 胶囊，`title`/`aria-label` 为「当前版本 vX.Y.Z」），版本号构建时从 `package.json` 的 `version` 注入。

### 2.8 Dark / Light 主题

- **范围**：首页应用（`index.html`：人教版目录 `#/`、苏教版目录 `#/sujiao`、北京版 `#/beijing`、沪教版 `#/shanghai`、可视化实验台 `#/lab`）与全部 **500 个页面**（人教/苏教/北京/沪教/拔高/游戏/目录/在线试卷）共用同一份主题偏好（`localStorage` 的 `math-viz:theme`），默认 dark。首页顶部导航的开关切换后，已打开的课程页通过 `storage` 事件实时跟随，新开或刷新课程页由头部内联引导脚本（`src/theme-boot.js`，构建时注入每个页面 HTML）在首屏绘制前写入 `data-theme`，不闪白；课程页本身不放开关。
- **默认深色**：`src/theme.ts` 的 `DEFAULT_THEME = "dark"`；未存过偏好、存储不可用或存了非法值时一律按 dark 渲染。
- **CSS 变量**：`src/styles/app.css` 顶部 `:root` 为「晨光纸墨」浅色变量（`--paper #f6f2e9`、`--paper-raised #fffdf8`、`--ink #1d3245`、`--blue #2e63c4`、`--coral #b34823`），文末 `:root[data-theme="dark"]` 提供「夜墨」深色变量（`--paper #121821`、`--paper-raised #1a222e`、`--ink #e9eef6`、柔和低饱和的 `--blue #8aabf5` / `--coral #f69176` 等）与浅色硬编码的深色覆盖；年级主题色在 `GRADE_THEMES` 中额外提供 `darkInk` / `darkSoft`。
- **Ant Design**：`src/main.tsx` 用 `ConfigProvider` 按主题切换 `darkAlgorithm` / `defaultAlgorithm` 与 token（浅色主色 `#2e63c4` / 深色主色 `#8aabf5`，深色 `colorTextLightSolid` 用 `#121821` 深墨文字保证主按钮/选中菜单项对比度）。
- **画布组件**：`InteractiveBarChart`（坐标轴/刻度/数值标签）与 `SpatialCube`（棱线与环境光）读取当前主题，切换时即时重绘/重建。
- **对比度检查**：深色模式下对首页（人教版/苏教版、搜索框、【开始学习】按钮、关键词提示、下拉菜单、手机端抽屉）、实验台与全部 500 个页面逐元素计算 WCAG 对比度（正文 ≥ 4.5、大字 ≥ 3.0；纯渐变/图片背景跳过），结果 0 处不达标。课程页的实现架构见 2.11。

### 2.9 电视遥控器（小米电视）

- **入口与加载**：`src/tv-remote.ts` + `src/tv-remote.css` 随 `main.tsx`（首页应用）与 `page-runtime.tsx`（全部 500 个页面）一起加载，无需任何页面单独引入；样式只作用于 `html[data-tv-mode="1"]`，不影响桌面端。
- **启用方式**：TV 浏览器 UA（`MiTV` / `Xiaomi TV` / `Android TV` / `GoogleTV` 等）自动启用；或收到遥控器专用键码（方向 19–22、OK 23、返回 4）；调试/强制启用可在地址后加 `?tv=1`（或执行 `window.TvRemote.enable()`）。
- **方向键空间导航**：在按钮、链接、输入框、滑杆、折叠标题等标准控件之间按几何方向移动焦点，并把目标滚动到屏幕中部；没有目标时按屏滚动。推箱子（`games/page-009`）保留方向键给游戏本身；画布类自定义组件（如立体观察）聚焦时方向键仍交给组件。
- **数值输入（屏幕数字键盘）**：数值类输入框（`inputmode="numeric|decimal"`、`type="number"`，以及三关答题卡里的文本输入框）聚焦后按「确定 / OK」弹出大号数字键盘：方向键选键位、OK 输入、`退格` 删除、`清空` 清空、`确定` 写回并关闭、返回键（Escape / keyCode 4）关闭；键盘打开时直接按数字键也可快速输入。写入使用原生 value setter 并派发 `input` / `change` 事件，兼容纯 DOM 行为脚本与 React 受控输入（`QuizDeck`）。
- **符号键自适应**：根据输入框占位/答案自动显示 `.`（小数）、`/`（分数）、`:`（比、时刻）、`,`（数对）、`-`（负数/温度）；`type="number"` 只给 `.` 与 `-`。例如分数题可输入 `3/8`、时刻题可输入 `7:30`、负数题可输入 `-3`。
- **滑杆**：`input[type="range"]` 聚焦后用 ◀ ▶ 原生调值（`input` 事件正常触发行为脚本 / React onChange），▲ ▼ 跳出到其它控件，并显示一行操作提示；范围滑杆在 `sujiao/sj-num-1to5.html` 与 `renjiao/percent-2.html` 均验证可用。
- **暂不支持的场景（可后续再补）**：需要输入中文/字母的文本答案（如“直角”“上面”）、拖拽类操作、点击画布坐标的交互、需要多指手势的特殊组件；这些页面仍可用常规触控/鼠标/键盘操作。

### 2.10 版本号与首页版本徽标

- **唯一来源**：应用版本号只维护 `package.json` 的 `version`（当前 `2.1.0`），组件与文档不再硬编码版本字符串。构建时 `webpack.config.cjs` 通过 `DefinePlugin` 注入 `__APP_VERSION__`，`src/app-version.ts` 负责取值回退与 `vX.Y.Z` 格式化，`AppHeader` 在品牌大标题右侧渲染 `.brand-version` 徽标；测试等未经过 webpack 的环境回退为 `0.0.0`。
- **更新方式**：`npm run version:bump -- patch|minor|major` 递增对应位（如 `npm run version:bump -- minor`），或 `npm run version:bump -- 2.3.0` 直接指定；脚本会同步 `package.json` 与 `package-lock.json`（根节点与 `packages[""]`）的版本号，支持 `--dry-run` 预览。更新后重新 `npm run build` 即可在首页看到新徽标。
- **SemVer 约定**：`major` 用于教材版本增减、三维引擎/技术栈替换、URL 或数据结构不兼容等里程碑；`minor` 用于成批新增页面/专题或新交互能力（如主题、遥控器、新实验）；`patch` 用于缺陷修复、样式/文案与响应式微调。
- **守卫**：`tests/lessons/version.test.mjs` 校验 `package.json` 与 `package-lock.json` 版本一致且为合法 SemVer，并校验徽标来自 `APP_VERSION` 注入而非硬编码。

### 2.11 课程页深色主题架构（500 页，代码复用）

- **共享编译器**：`src/dark-css/compile-dark-css.ts` 的纯函数 `compileDarkCss(css, options)` 把浅色 CSS 编译为只作用于 `html[data-theme="dark"]` 的覆盖样式：选择器加作用域（保留 `!important`）、按属性语义映射颜色（背景/表面压暗到亮度上限、文字提亮、边框转深、强调色按文字/填充/边框分别处理；`var(--x)` 按使用处上下文解析，支持别名变量、CSS 命名色、深色半透明网格线转浅色）；跳过 `@keyframes` / `@font-face` / `@import`。
- **共享 CSS（构建时编译）**：`scripts/build-course-dark-css.mjs`（`npm run build:dark`，已挂在 `prebuild` / `prestart` / `prewatch` 自动执行）把 22 个全局共享样式（人教版 14 个静态样式，苏教版同构直接复用；课程组件、手写实验样式）合并编译为 `src/styles/course-dark.generated.css`；只服务单页的 `SumDifferenceLesson.css`、`pattern-game.css`、`sokoban-game.css` 加 `:where([data-page-id=...])` 作用域单独编译，避免 `:root` / `body` 规则跨页污染；同时提取共享颜色 token 到 `src/generated/shared-course-vars.json`。
- **页面内联样式（运行时编译）**：`ContentLessonPage` 用同一个编译器对 `page.inlineStyles` 生成随页面挂载的深色 `<style>`（传入共享 token 表解析 `var(--accent)` 等引用），拔高/游戏等 87 页无需逐页手写深色样式；`page-runtime.tsx` 统一引入两份共享深色样式、调用 `initThemeSync()` 并写入 `html[data-page-id]`。
- **色系与首页一致**：深色课程页采用与首页相同的「夜墨」纸面色板（`--paper #121821`、`--paper-light #1a222e`、`--paper-deep #222c3b`、`--line #2b3545`、`--ink #e9eef6`、`--ink-soft #a9b5c5`）；编译器把暖纸色 / 奶油底 / 深棕面板统一映射到 hue 220 的深炭蓝表面，只保留强调色与彩色高亮底纹的色相；`course-dark.css` 再用统一画布规则把课程页、拔高区与游戏区的深色 body 底色收口到同一纸底。
- **人工调校层**：`src/styles/course-dark.css` 在生成样式之后加载，只保留一到六年级深色主题色（`--grade-*`）与少量设计细节（控制面板反白按钮、推箱子关卡胶囊、未设背景的原生按钮默认底色、人物配色与深墨混合、两处内容节点内联文字色变量）。
- **验证**：`tests/lessons/dark-course.test.mjs` 5 条守卫（作用域与 `!important`、变量上下文映射、别名/命名色、生成物最新、接入点）；500 页深色逐元素对比度审计 0 处不达标；首页开关 → 课程页 light/dark 实时跟随、默认 dark、无 JS 时首屏仍按存储主题着色均验证通过。

### 2.12 配色设计系统（晨光纸墨 / 夜墨）

2027-01 依据教育类学习站点配色实践与网页无障碍规范重做全站色板：参考 [WCAG 2.2 对比度要求](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)（正文 ≥4.5:1、大字/UI 元素 ≥3:1，长文本尽量 ≥7:1）、[教育类站点配色指南](https://paletterx.com/blog/color-for-education-websites)（长时阅读用暖中性底色、深色底用柔和炭色而非纯黑、柔和强调色）与 [Material 深色主题指引](https://developer.android.google.cn/design/ui/wear/guides/m2-5/styles/color)（深色底使用低饱和强调色避免光晕），并结合已安装的 `effective-ui-design` 设计技能（GitHub `sebastian-software/effective-ui-design-skill`）中的 60-30-10 用色比例、带品牌倾向的着色中性色（tinted neutrals）与 OKLCH 配色思路。

- **浅色「晨光纸墨」**：暖象牙纸底 `#f6f2e9`、卡片 `#fffdf8`、次级表面 `#f1ede3`、墨蓝正文 `#1d3245`（对纸底 11.8:1，达 AAA）、次级墨色 `#536574`、辅助文字 `#5f6e7a`；主色海蓝 `#2e63c4`（白字 5.7:1，纸底文字 5.1:1）、强调色陶土橙 `#b34823`（白字 5.4:1，纸底文字 4.9:1）、翠绿 `#2b7356`、金色 `#8f5d06`、鸢尾 `#6547a8`。全站首页、目录页、试卷页、310 个课程页（含 88 个北京版/沪教版试点页）共用同一纸底、表面、墨色与主色；课程页金色小面积点缀保留亮蜜金 `#efc766`（压在深青绿上 4.6:1）。
- **深色「夜墨」**：微暖炭蓝画布 `#121821`、表面 `#1a222e`、浮层 `#202938` / `#222c3b`、墨白 `#e9eef6`（对画布 15.3:1，达 AAA）、次级文字 `#a9b5c5`、辅助文字 `#8b9aae`；强调色整体降低饱和度避免暗底荧光感：海蓝 `#8aabf5`、珊瑚 `#f69176`、翠绿 `#5fd0aa`、蜜金 `#ecc05a`、鸢尾 `#bda8f5`。首页、目录页、试卷页、课程详情页、拔高区与游戏区深色画布统一为同一夜墨底色，`theme-color` 与首屏引导脚本同步为 `#121821` / `#1d3245`。
- **一到六年级主题（六色）**：翡翠（g1 `#176e59` / 深色 `#1b7a64`）、海蓝（g2 `#1e61a0` / `#2065a3`）、蜜金（g3 `#e6aa2b` / `#8c640d`，配深墨字）、蔷薇（g4 `#b83a6e` / `#a23160`）、鸢尾（g5 `#6346ad` / `#5e45aa`）、陶土（g6 `#bf4a28` / `#b14024`）；每组都配套 `--grade-on / --grade-soft / --grade-text`，色块上的文字、浅底胶囊文字与纸底强调文字在浅/深主题均 ≥4.5:1，深色手写页布局类（`.renjiao-lesson-grade-*` / `.sujiao-lesson-grade-*`）与 `body[data-grade]` 同步覆盖。
- **浅色主题可读性提升**：课程页控制区选中按钮/操作按钮改为纸白底 + 年级强调文字（修复蜜金年级深底深字 2.39:1 的问题）；`--accent / --blue / --green` 调深后白字徽章与强调文字全部达标；课程页 `--ink / --ink-soft` 提升到 AAA/AA；方向罗盘中心与圆的半径按钮补充白色文字；实验台 ECharts / 标签配色同步新色板。浅色主题对比度不达标页面由改造前 **312 / 317 页** 降至 **87 页且全部位于沿用各自内联画板的拔高区/游戏区**，首页、目录页、试卷页、404 个课程页（含 182 个试点页）浅色对比度 0 处不达标（浅色门禁 415 页，已纳入 `suite_audits.py`）。
- **深色主题**：全站 503 个 URL 对比度审计 0 处不达标；新增 `course-dark.css` 统一画布与拔高/游戏深色底色规则，修正各页面残留的旧暖棕/蓝黑底差异。
- **守卫**：`tests/lessons/palette.test.mjs` 4 条（令牌一致性、浅色核心色对 AA/AAA、深色核心色对 AA 与低饱和约束、六个年级主题浅/深与布局类全覆盖）；浏览器 `suite_audits.py` 新增浅色主题对比度门禁（415 页：首页 / 目录页 / 试卷页 / 404 个课程页，含 182 个试点页）。

### 2.14 北京版 / 沪教版一年级试点（首批上线，2027-01-01）

- **教材来源与范围**：按 2022 版课标修订的 **北京版（2024 新教材，北京出版社）** 与 **沪教版（五四制，2024 新教材，上海教育出版社）** 官方目录整理，目录核对参考公开教材目录页（人民教育出版社教学资源网、教习网、学科网、电子课本网等）。北京版小学 1–6 年级共 12 册，沪教版五四制小学只有 1–5 年级共 10 册（不设六年级）；首批按用户确认先做两版 **一年级上册 + 下册共 4 册**，分别收录 16 / 13 个知识点页（北京版一上 8 + 一下 8，沪教版一上 6 + 一下 7），覆盖各册主要教学单元（北京版：我是小学生、5 以内数的认识和加减、认识立体图形、10 以内数的认识和加减、20 以内数的认识和进位加法、时间在哪里、20 以内退位减法、100 以内数的认识、数据分类、100 以内加减法、欢乐购物街、认识平面图形、数学百花园；沪教版：我是小学生、认识图形、10 以内的数、10 以内数的加减法、20 以内的数、20 以内进位加法、20 以内退位减法、100 以内的数、整时与半时、100 以内加减法、长度比较与测量、身体上的尺子、数学广场找规律与数墙）。后续年级按同一套数据与组件继续扩展目录、页面、练习配方与试卷。
- **页面与交互**：`src/data/pilot-lessons.ts` 统一维护 29 课数据（课头、2 行以内短导语、1–2 个实验小节、印章、三关题源、页脚记忆语）；`PilotLessonPage.tsx` + `PilotLabs.tsx` 提供 8 类可直接点击的实验舞台（数一数/比多少/数的组成小棒、分与合、加减法凑十/破十/百以内、立体与平面图形辨认、12 小时钟面拨钟、人民币凑钱、数据分类、找规律、长度与身体尺测量），每页 3 张 `.challenge-card` 三关（题源复用 `src/data/practice/generators-*.ts`，同一课确定性生成）并挂载 `UnitPracticeSection` 3 屏 × 6 题综合练习；`CoursePager` 提供上一课/下一课与完整目录，进入页面即写入最近学习记录（首页对应版本显示「继续上次学习」）。
- **目录与入口**：`catalog-beijing.json`（16）/ `catalog-shanghai.json`（13）；独立目录页 `beijing/catalog.html`、`shanghai/catalog.html` 复用 `CourseCatalogPage`（按实际年级与册数显示概况：2 册教材、1 个年级；试卷区按 2 册 × 期中/期末给出 4 套入口）；首页新增 `#/beijing`、`#/shanghai` 路由与版本下拉 4 个版本，目录页与试卷页顶部版本切换同步为 4 个版本；`learning-progress.ts` 支持 `beijing` / `shanghai` 最近学习记录与 `math-viz:last-lesson` 解析。
- **试卷与练习**：`PRACTICE_SPECS` 新增 29 条配方（共 251 页）；`exam-scopes.ts` 新增北京版/沪教版一年级上下册 4 册范围（共 28 册、56 套试卷），期中范围按前半册单元切分（如北京版一上期中至第 5 单元、沪教版一上期中至第 4 单元、一下期中至第 4 单元）。
- **验证**：单元测试新增 `pilot-editions.test.mjs`（3 条：版本与目录、29 页数据完整、三关题源合法）；`unit-practice.test.mjs` 扩到 251 页全部 3 屏 × 6 题；`exam-papers.test.mjs` 扩到 28 册 / 56 套；浏览器新增用例集 `pilot`（当时 117 条断言，覆盖 4 版入口/下拉/目录、数一数/比多少/分与合/加减法/图形/钟表/人民币/分类/找规律/测量全部实验交互、三关先错后对、综合练习判题与重做、上下课导航、学习进度、试点试卷 4 套与全对 100 分、深浅主题、390 手机端无溢出）。（沪教版二至五年级已于 2027-01-01 补全，见 2.15；本段保留一年级试点首批上线时的记录。）

### 2.17 北京版 / 沪教版单元测试卷与完整试题集（2027-01-01）

- **范围与数量**：为北京版（1–6 年级 12 册 96 个教材单元）和沪教版（1–5 年级 10 册 69 个教材单元）每个教材单元新增 1 套**单元测试卷**（共 165 套：北京版 96 + 沪教版 69），与已有的期中/期末卷合并成完整试题集：北京版 120 套（96 套单元卷 + 24 套期中期末）、沪教版 89 套（69 套单元卷 + 20 套期中期末）、四版合计 257 套（期中/期末 92 套 + 单元卷 165 套）；人教/苏教保持 24 套期中/期末不变。
- **单元测试卷结构**：每套 **四大题 20 小题、每题 5 分、满分 100 分**，考试时长按年级 40 / 45 / 50 分钟：一、填空题（8 题，40 分）；二、判断题（4 题，20 分，由填空题改造为对/错判断）；三、选择题（6 题，20 分，优先用选择题不足时把填空题改造为选择题）；四、解答与探究（剩余题数，20 分）。若某单元题库无法凑满判断题或选择题，会自动合并题型（最少 3 道大题，题量仍为 20 题、满分 100 分）。单元测试卷 ID 为 `beijing-g<1-6>-<shang|xia>-u<单元序号>`、`shanghai-g<1-6>-<shang|xia>-u<单元序号>`。
- **出题规则**：`exams.ts` 新增 `buildUnitExam()`：从当前单元所含知识点的 `PRACTICE_SPECS` 配方按 3 个难度层级收集候选题（本单元优先），不足时只从本册前面已学单元（第 1..k 单元）补充，不出现在未学内容；每个单元独立随机种子确定性生成并缓存；新增导出 `UNIT_TEST_EDITIONS`（`exam-scopes.ts`，仅 `beijing`、`shanghai`）、`getUnitExamPaperId`、`getUnitExamPaper`、`countUnitExamPapers`、`examDuration`，`ExamTerm` 扩展为 `"mid" | "final" | "unit"`，`ExamPaper` 增加可选 `unitIndex` / `unitName`。
- **试卷页与目录页入口**：`ExamPaperPage` 对北京版/沪教版标题改为「单元测试 · 期中期末检测卷」，概况显示册数 / 单元卷数 / 期中期末套数 / 满分；每个册次的期中、期末卡片下方新增「单元测试卷」分区（`.exam-unit-block` / `.exam-unit-card`，显示单元序号、单元名、知识点页数、20 题 100 分与最好成绩）；`CourseCatalogPage` 的 `.cd-exams` 区每册新增 `.cd-unit-links` 单元测试胶囊入口（`.cd-unit-link`，如「第1单元」），首页学习入口卡片在版本有单元卷时显示「单元测试 · 期中期末试卷」及总数（北京版 120 / 沪教版 89）；`?paper=<...>-u<k>` 直链可直接打开对应单元测试卷；样式沿用 `--ex-*` / `--cd-*` 令牌（深/浅主题对比度与 6 视口响应式矩阵全部通过）。
- **验证**：React 53 条测试（`exam-papers.test.mjs` 4 条覆盖 46 册 + 165 套单元卷、257 套结构/取卷/缓存/自动阅卷；`pilot-editions.test.mjs` 等其余不变）；`npm run check` 全绿；浏览器回归 8 组 12,383 条断言 0 失败：`pages` 7942、`audits` 3553（深 503 页 / 浅 415 页 / 6 视口 / TV）、其余 6 组 888（含 `pilot` 234 条、`exams` 136 条）。

### 2.16 北京版补全（1–6 年级 12 册，2027-01-01）

- **范围**：按北京版（2024 新教材，北京出版社）官方目录，将北京版从一年级试点补全至 **1–6 年级上下册 12 册共 110 个知识点页**（一上 8、一下 8、二上 8、二下 8、三上 10、三下 9、四上 9、四下 10、五上 9、五下 12、六上 9、六下 10）；本次新增二至六年级 10 册 94 页（`src/data/pilot-lessons-beijing.ts`），覆盖各册主要单元与综合实践（身体上的尺子、曹冲称象、土圭之法、周末一日游、节约用水、公顷和千米²、包装中的数学、相反意义的量、制订 1 分钟跳绳标准、体育中的数学、绘制校园平面图等）。
- **课程数据**：`src/data/pilot-lessons.ts` 合并 `PILOT_LESSONS_BASE`（北京版一年级 16 + 沪教版一年级 13）+ `BEIJING_LESSONS`（94）+ `SHANGHAI_LESSONS`（59）共 **182 页**；`catalog-beijing.json` 扩至 **110 条**（按一上→六下学习顺序）；新增 94 个 `src/pages/beijing/<id>.tsx` 薄壳（`createPilotLessonPage("beijing/<id>")`）；`page-manifest.json` 充实到 **500 页**（`beijing` 110 页）；`PilotLabsAdvanced.tsx` 新增 `decimals compare` 小数大小比较舞台（`data-result` 形如 `3.4＜3.45`），其余复用已有 9 类基础舞台与 13 类高级舞台。
- **综合练习与试卷**：`PRACTICE_SPECS` 追加 94 条配方（共 **404 页**、7,272 题，覆盖全部 404 个课程页）；`exam-scopes.ts` 追加北京版二至六年级 10 册范围（含单元与 `midUnits` 期中切点），四版合计 **46 册 92 套试卷**（北京版 12 册 24 套、沪教版 10 册 20 套、人教/苏教各 24 套）；`catalog.ts` 北京版 `stageLabel` 改为 `1–6 年级`，`AppHeader` 版本说明（`北京出版社 · 1–6 年级（12 册）`）与目录页导语同步。
- **文案与入口**：首页 `#/beijing` 眉题、页脚、搜索说明与目录页统计随 110 页/12 册/6 个年级自动更新；北京版目录页按 6 个年级 × 上下册 12 册分组、试卷区 24 套入口；北京版试卷页列出 24 套试卷；沪教版入口与目录（72 页/10 册/5 个年级/20 套）保持不变。
- **验证**：`npm run check` 全绿（React 12 文件 53 条，其中 `pilot-editions.test.mjs` 断言 182 页试点数据、`unit-practice.test.mjs` 404 页、`exam-papers.test.mjs` 46 册 92 套；构建 500 个按页代码块；Pages 产物校验 112 个北京版 HTML）；浏览器回归 8 组 503 URL：`pages` 7942 条、`home_lab+lessons+games+theme+exams` 654 条、`audits` 3553 条（503 页深浅对比度 + 6 视口矩阵 + TV）、`pilot` 200 条（北京版 110 卡/6 年级/12 册/24 套试卷 + 二至六年级高级实验抽样 38 条），全站 0 失败。

### 2.15 沪教版补全（1–5 年级 10 册，2027-01-01，历史记录）

- **范围**：按沪教版（五四制，2024 新教材）官方目录，将沪教版从一年级试点补全至 **1–5 年级上下册 10 册共 72 个知识点页**（一上 6、一下 7、二上 7、二下 6、三上 8、三下 7、四上 8、四下 9、五上 8、五下 6；上海小学只设 1–5 年级，不设六年级）；本次新增二至五年级 8 册 59 页（`src/data/pilot-lessons-shanghai.ts`），北京版仍保持一年级试点 16 页不变。
- **课程数据**：新增 59 页沿用 `PilotLesson` 数据结构（课头、导语、印章、1–3 个实验小节、页脚记忆语、三关题源），`src/data/pilot-lessons.ts` 将原数组拆为 `PILOT_LESSONS_BASE`（北京版 16 + 沪教版一年级 13）并合并 `SHANGHAI_LESSONS` 导出 88 页 `PILOT_LESSONS`；`catalog-shanghai.json` 扩至 72 条；新增 59 个 `src/pages/shanghai/<id>.tsx` 薄壳（`createPilotLessonPage("shanghai/<id>")`）；`page-manifest.json` 充实到 406 页（`shanghai` 72 页）。
- **互动实验**：`PilotLabs.tsx` 基础舞台扩展——加减法新增 **三位数 `big` 模式**（100–900，进位/退位，和不超过 1000，隐藏圆点区）、钟表新增 **分钟 `minute` 模式**（分针 ±1/±5 小格，显示 `h:mm`）、数位 `place` 模式超过 99 时显示 **数位表与展开式**；新建 `PilotLabsAdvanced.tsx` 提供 **13 类中高年级高级舞台**（`multidiv` 表内乘除/有余数除法/整十两位数乘/一位数除/带括号混合运算、`fractions` 分数认识/等价/比较/加减/乘除、`decimals` 数位/小数点移动/四舍五入/乘除/加减、`geometry` 长方形正方形周长面积/平行四边形/三角形/梯形/圆/线与角、`stats` 条形/平均数/折线统计图、`algebra` 交换/结合/分配/减法性质、`factors` 因数与倍数、`solid` 长方体表面积与体积、`calendar` 年月日、`direction` 四个方向/八个方向/数对、`combo` 搭配/单循环/淘汰赛/植树、`motion` 平移旋转轴对称、`calculator` 计算器），共 10 组交互步骤均带 `data-lab` / `data-mode` / `data-result` 等属性供测试；样式在 `PilotLessonPage.css` 追加 `.adv-*` 系列（沿用「晨光纸墨 / 夜墨」令牌，深/浅对比度与 6 视口布局矩阵全部通过）。
- **综合练习与试卷**：`PRACTICE_SPECS` 追加 59 条配方（共 310 页，覆盖全部 310 个课程页）；`exam-scopes.ts` 追加沪教版二至五年级 8 册范围（含单元与 `midUnits` 期中切点），四版合计 36 册 72 套试卷（沪教版 10 册 20 套）；`catalog.ts` 沪教版 `stageLabel` 改为 `1–5 年级（五四制）`，`AppHeader` 版本说明与目录页导语同步。
- **文案与入口**：首页 `#/shanghai` 眉题、页脚、搜索说明与目录页统计随 72 页/10 册/5 个年级自动更新；沪教版目录页按 5 个年级 × 上下册 10 册分组、试卷区 20 套入口；沪教版试卷页列出 20 套试卷；北京版入口与目录（16 页/2 册/4 套）保持不变。
- **验证**：`npm run check` 全绿（React 12 文件 53 条，其中 `pilot-editions.test.mjs` 断言 88 页试点数据、`unit-practice.test.mjs` 310 页、`exam-papers.test.mjs` 36 册 72 套；构建 406 个按页代码块；Pages 产物校验 74 个沪教版 HTML）；浏览器回归 8 组 409 URL：`pages` 6532 条、`home_lab+lessons+games+theme+exams` 654 条、`audits` 2895 条（406 页深浅对比度 + 6 视口 Matrix + TV）、`pilot` 159 条（含二至五年级 13 类高级实验抽样 33 条、沪教版 20 套试卷、目录 72 卡/5 年级/10 册），全站 0 失败。

### 2.13 期中 / 期末在线试卷与单元测试卷（4 页，257 套）

- **覆盖范围**：人教版、苏教版 1–6 年级上下册各 12 册，北京版 1–6 年级上下册 12 册，沪教版（五四制）1–5 年级上下册 10 册，每册 1 套期中检测卷（覆盖前 `midUnits` 个单元）与 1 套期末检测卷（覆盖全册），四版合计 92 套期中/期末卷；北京版、沪教版另按教材单元各出 1 套单元测试卷（北京版 96 套、沪教版 69 套，共 165 套），四版合计 257 套；范围与单元页 key 由 `src/data/practice/exam-scopes.ts` 按四版教材目录生成，期中/期末分界沿用各地近年期中进度（如人教三上期中至第 5 单元「倍的认识」、苏教五上期中至第 6 单元「☆ 农田收入调查」）。
- **试卷结构**（对齐 2024—2025 / 2025—2026 学年各地小学期中期末真题）：一、填空题 8×2；二、判断题 5×2（对/错二选一）；三、选择题 6×2；四、计算题 6×4；五、操作与探究 2×4；六、解决问题 5×6，共 32 小题、满分 100 分；考试时长按年级 60 / 80 / 90 分钟。**单元测试卷**（北京版 / 沪教版）：一、填空题 8×5；二、判断题 4×5（对/错二选一）；三、选择题 6×5；四、解答与探究（剩余题数）×5，共 20 小题、满分 100 分，时长 40 / 45 / 50 分钟；卷面标注「2025—2026 学年 · 依据现行教材与近两年期中期末/单元检测卷题型编写」。
- **出题引擎**：`src/data/practice/exams.ts` 复用 40 类题目生成器，从范围内每个单元专属的生成器与 `PRACTICE_SPECS` 配方中按模板多样性均衡抽题（同模板分组轮转，避免整卷同一题型），填空题按需改造为判断题、选择题，计算/操作/应用三类再按年级与册次补充题源；同一试卷 id 确定性生成并缓存，257 套（92 套期中/期末 + 165 套单元测试卷）在 Node 中约 0.15 秒生成完毕。
- **在线作答与阅卷**（`src/components/lesson/ExamPaperPage.tsx` + `ExamPaperPage.css`，深浅主题变量 `--ex-*`）：试卷选择页按年级 × 册次分组：人教/苏教每册 2 张期中/期末卡（共 24 张）；北京版/沪教版每册 2 张期中/期末卡 + 该册每单元 1 张单元测试卡（北京版 120 张、沪教版 89 张，`.exam-unit-block` 分区显示单元序号、单元名与 20 题 / 100 分 / 时长 / 最好成绩）；打开试卷后可填写填空/计算答案、点选判断「对 / 错」与选择题选项，顶部吸附工具条显示用时、已作答进度与交卷按钮；交卷后由 `exam-grade.ts` 自动阅卷，给出总分、评级建议、六大题得分明细、逐题对错与正确答案/解析，锁定答案并记录本机最好成绩（`localStorage` 键 `math-viz:exam-best`）；支持「再做一遍」「返回试卷列表」「换一套试卷」，并用 `history.pushState` / `popstate` 同步 `?paper=` 直链（`<edition>-g<1-6>-<shang|xia>-<mid|final|u<k>>`，跨版本或非法 `paper` 参数回退到选择页）。
- **入口**：各版首页右侧「学习入口」都有试卷卡片：人教/苏教显示「期中期末试卷」（24 套），北京版/沪教版显示「单元测试 · 期中期末试卷」（120 套 / 89 套）；各版独立目录页首屏下方列出对应册次的试卷入口（北京版/沪教版每册在期中/期末链接下另有 `.cd-unit-links` 单元测试卷入口，共 96 / 69 个）；试卷页顶部版本切换提供 4 个版本。
- **守卫**：`tests/lessons/exam-papers.test.mjs` 4 条（46 册范围覆盖 + 165 套单元测试卷范围、257 套试卷结构/题号/答案/解析/题目唯一性（期中/期末六 大题 32 小题、单元测试卷四大题 20 小题）、按册/按单元取卷与确定性缓存、全对 100 / 全空 0 / 错一题按分值扣分与判断题判定）；浏览器回归 `suite_exams.py` 136 条断言 + `suite_pilot.py` 44 条单元测试/期中期末试卷断言覆盖入口、选择页、作答阅卷、重做与最好成绩、主题与 390/820 响应式。

### 2.5 学习进度持久化

- 进入任意课程页（人教版 / 苏教版 / 拔高区 / 游戏区）时，写入浏览器 `localStorage`：
  - 键：`math-viz:last-lesson`
  - 值：JSON `{ id, kind, title, href, subtitle, grade?, visitedAt }`
- 写入入口统一在 `src/data/learning-progress.ts`：
  - 内容树页面：`ContentLessonPage` 的 `useEffect` 记录；
  - 手写人教版页面：`CourseLessonLayout` 按 `currentId` 匹配目录后记录；
  - 手写苏教版页面：`SujiaoCourseLessonLayout` 按 `currentId` 匹配苏教版目录后记录；
  - 手写拔高页 `boost/page-026.tsx`：自行调用 `rememberLesson`；
  - 首页右侧「学习入口」卡片读取最近学习记录展示「继续上次学习」（在独立目录页选中课程后返回首页即可看到）。
- 兼容旧键 `math-viz:last-react-lesson`（仅存 catalog id），读取时会映射回目录条目；存储不可用（隐私模式、配额满）时静默降级，不影响页面渲染。

### 2.6 响应式与 iPad / 大屏手机适配

已按主流 iPad 竖屏 / 横屏视口与主流大屏手机（360–430px 宽）逐页审计 500 页 + 首页 + 实验台：页面级横向溢出 0、右侧越界元素 0、文字裁切 0、侧栏按钮遮挡 0、控制台错误 0。

- 详情页不再有左侧目录侧栏：`≥1400px` 与更窄视口都保持单列居中（最大宽度 1120px）；独立目录页卡片网格在 `>760px` 一行 2 张（`repeat(2, minmax(0, 1fr))`，页面自然纵向滚动），`≤760px` 折叠为单列卡片流；
- `≤1080px` 人教版课程页 `.lab-grid` 单列铺开，舞台获得完整宽度；
- `≤900px` 人教版课头单列；三关卡片按「一屏一卡」整屏纵向排布（每屏 `min-height:100svh`）；顶部导航收进抽屉；同时课程/实验台/首页/拔高页进入**窄屏自然滚动**（不缩小整屏、不缩小舞台内部 zoom，按内容自然高度做软吸附），手机阅读不再出现缩成一小块的页面；
- 首页为单屏落地页（`.catalog-hero` + 页脚），`≤760px` 与 `.lab-page` 共用 `min(100% - 28px, 1320px)` 宽度；手机窄屏下自然滚动（`page-snap-soft`）；
- 触屏设备（`pointer: coarse`）：课程页与拔高页主要按钮、标签、返回链接统一 ≥44px 触控热区，输入框字号 16px 防止 iOS 聚焦缩放；
- `≤1200px` 拔高页手写批注 `.scribble` 收起；`≤1150px` 大数数位条收缩；
- 游戏页：肯肯棋盘宽度收进容器（`max-width: 100%`）；推箱子关卡条按页内胶囊布局重新排布（12 关、最多 12 颗星也不再挤断名称或溢出），≤600px 棋盘按卡片实际内宽计算格子宽度并居中，320–1440px 均不裁切；
- 拔高原页图片 `max-width: 100%`，乘法工坊、百分格等模型随容器自适应。

### 2.7 最近一次全量验收

`npm run check` 全部通过：

| 检查项 | 结果 |
| --- | --- |
| 依赖锁定检查 | 18 个直接依赖精确锁定，Node `24.22.1` / npm `11.19.1` |
| TypeScript 类型检查 | 通过（`tsc --noEmit`） |
| React 课程与守卫测试 | 12 个文件、53 条测试全部通过（含苏教版独立性守卫、深色主题与课程页深色编译守卫、版本号一致性守卫、配色令牌与 WCAG 对比度守卫、404 页综合练习覆盖与答案判定测试、257 套在线试卷（92 套期中期末 + 165 套北京版/沪教版单元测试卷）结构与自动阅卷测试、182 页试点版数据完整测试） |
| 人教版内容回归 | 93 页、279 道挑战题、`requiredTopics` 全部通过 |
| 直接操作契约 | 93 页操作标记与交互契约全部通过 |
| 游戏数学断言 | 16 组测试套件全部通过 |
| 生产构建 | webpack 5 编译成功，500 个按页代码块 |
| Pages 产物校验 | 7 个产物目录（`assets`/`renjiao`/`sujiao`/`beijing`/`shanghai`/`boost`/`games`）、96 人教 + 130 苏教 + 112 北京版 + 74 沪教版 + 77 拔高 + 11 游戏 HTML、英文 URL、全 ASCII 路径、`.nojekyll` 全部通过 |

---

## 3. 内容体系

> 区域与目录一一对应：人教版 `renjiao/`、苏教版 `sujiao/`、拔高区 `boost/`、思维训练营 `games/`；其中拔高区与思维训练营为两个教材版本共用。

### 3.1 人教版 `renjiao`（94 页）

- 按 `src/data/catalog.json` 的 94 条记录排列：年级（一～六）→ 册次（上/下）→ 单元，保持教材学习顺序。
- 每页结构：紧凑课头（年级/单元、核心问题、印章）→ 第 1 个学习章节（直接操作实验台或主模型）→ 第 2 个章节（补充模型或三关练习）→ 「一句话记住」页脚。
- 93 页各保留 3 道挑战题，共 **279 题**；答案、顺序、提示与 `requiredTopics` 由 `scripts/verify_renjiao_refactor.mjs` 断言。
- 9 个手写页：`page-001`～`page-006`（数感与 20/100 以内加减法）、`page-018`（凑十法）、`page-030`（分数是什么）、`page-051`（破十法）；其余 84 页为内容树页。

### 3.1.1 苏教版（128 个知识点）

- 依据 **2024 年审定、2022 版课标修订**的苏教版小学数学 1–6 年级 12 册目录编排，覆盖全部教学单元与综合实践活动（如数学游戏分享、生活中的位置、奇妙的七巧板、曹冲称象的故事、年月日的秘密、二进制、黄金比、分段计费等）。
- 目录位于 `src/data/catalog-sujiao.json`，只描述苏教版自身的年级、册次、单元、标题、说明与链接，不包含指向人教版的 `sourceId` 或 `headline` 映射字段。
- 128 页全部独立编写：114 个内容树页的苏教版课头（年级册次·单元）、页脚册次、返回链接（`../index.html#/sujiao`）直接写在 `src/content/pages/sujiao/<slug>.ts` 数据里，交互行为在 `src/content/behaviors/sujiao/<slug>-N.ts`，样式与共享脚本使用 `assets/sujiao-*` 独立副本；13 个手写页位于 `src/pages/sujiao/<slug>.tsx`，使用 `SujiaoCourseLessonLayout` 与 `src/features/sujiao/` 特性库。
- 苏教版页面同样支持整屏滚动（`data-page-snap="lesson"`），目录覆盖 6 个年级、12 册，每个知识点都有独立可访问页面。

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

- 入口 `index.html#/lab`（`LabPage`）：Ant Design 控件联动 ECharts 柱状图与 ICE3 引擎的可旋转立方体，演示「看得见的数学」的交互方式。
- 状态区标注 500 页已完成 React 化。

---

## 4. 技术架构

### 4.1 技术栈

| 层 | 技术 | 职责 |
| --- | --- | --- |
| 界面 | React 19.3 + Ant Design 6.7 | 应用外壳、首页落地页与搜索、课程页外壳、共享课程组件 |
| 图标 | `@ant-design/icons` 6.3.4 | 全站 UI 图标（本地打包） |
| 二维可视化 | ECharts 6.1 | 实验台统计图与动态柱状图 |
| 三维可视化 | ICE3 0.2.5（`ice3`） | 实验台可旋转立方体与空间模型（自研 WebGL2 三维运行时，六面体由 6 个 `ICEIndexedGeometry` + `ICEBasicMaterial` 组成，`ICENode.setLocalMatrix` 驱动旋转） |
| 构建 | webpack 5 + TypeScript 7 | 模块打包、页面外壳生成、按页懒加载、静态资源复制 |
| 测试 | Node.js 原生断言 | 数学契约、内容回归、直接操作契约、依赖与产物校验 |
| 工具链 | Node.js `24.22.1` + npm `11.19.1` | `.nvmrc` / `.npmrc` / `package-lock.json` 锁定 |

### 4.2 手写原生 React 实验（23 页）

每个实验按四层组织：

1. `src/features/[sujiao/]<domain>/<name>-model.ts`：纯函数模型、随机出题器、三关题目数据（含 `QuizVisual` 小图描述）。
2. `src/features/[sujiao/]<domain>/use<Name>.ts`：把状态与事件收敛成 Hook。
3. `src/features/[sujiao/]<domain>/<Name>Lab.tsx`：用共享实验台组件拼装舞台与控件。
4. `src/pages/<kind>/page-xxx.tsx`（苏教版为 `src/pages/sujiao/<slug>.tsx`）：声明课头、学习章节与三关，组合 `CourseLessonLayout`（人教版）或 `SujiaoCourseLessonLayout`（苏教版）、`LessonSection`、`QuizDeck`。

人教版特性 domain（`src/features/`）：

- `counting/`：`FiveFrameLab`（1～5）、`TenFrameLab`（6～10）
- `place-value/`：`LooseSticksLab`（11～20）、`SticksAndHundredLab`（100 以内数的认识）、`PlaceValueBlocksLab`（100 以内加减法一）、`VerticalColumnsLab`（100 以内加减法二）
- `ten-strategy/`：`MakeTenLab`（凑十法）、`BreakTenLab`（破十法）、`TenStrategyParts`
- `fractions/`：`FractionStripLab`（分数是什么）
- `algebra/`：`SumDifferenceLab`（和差问题）

苏教版特性库（`src/features/sujiao/`，独立副本，样式引用 `assets/sujiao-*.css`）：

- `counting/`：`FiveFrameLab`、`TenFrameLab`（苏教版 0~5、6~9、10 的认识和加减法）
- `place-value/`：`LooseSticksLab`（认识 11~19）、`SticksAndHundredLab`（认识 20~99、50 有多大）、`PlaceValueBlocksLab`（两位数加、减整十数和一位数 / 简单的数量关系）、`VerticalColumnsLab`（两位数加、减两位数）
- `ten-strategy/`：`MakeTenLab`（好玩的“抢10”、进位加法）、`BreakTenLab`（退位减法）、`TenStrategyParts`
- `fractions/`：`FractionStripLab`（分数的初步认识）

### 4.3 结构化内容树页面（285 页）

> 人教版 84 页、苏教版 114 页、拔高区 76 页、游戏区 11 页均为下列结构；苏教版内容树的数据与行为模块是独立编写的副本（`src/content/pages/sujiao/<slug>.ts`、`src/content/behaviors/sujiao/<slug>-N.ts`），不包装或引用人教版页面。

1. **数据模块** `src/content/pages/<kind>/page-xxx.ts`（苏教版为 `src/content/pages/sujiao/<slug>.ts`）：`// @ts-nocheck` + `export const page: ContentPageDefinition = {...}`，包含 `id`、`sourcePath`、`title`、`description`、`styleLinks`、`inlineStyles`、`content`（`ContentNode` 元组 `[标签, 属性表, 子节点]`，文本为字符串）、`scripts`（共享脚本与页面行为顺序）。
2. **行为模块** `src/content/behaviors/<kind>/page-xxx-N.ts`（苏教版为 `src/content/behaviors/sujiao/<slug>-N.ts`）：每个原内联脚本一个模块，代码原样放在 `export function run()` 内，带 `// <<<PAGE_BEHAVIOR_START>>>` / `// <<<PAGE_BEHAVIOR_END>>>` 标记，供 `scripts/lib/page-source.mjs` 还原源码给测试使用。
3. **页面组件** `src/pages/<kind>/page-xxx.tsx`（苏教版为 `src/pages/sujiao/<slug>.tsx`）：1～6 行薄壳，`export default createContentPage(page, [行为模块...])`，头部中文注释由 `scripts/build-content-pages.mjs` 生成。

共享运行时 `src/components/content/`：

- `ContentLessonPage.tsx`：渲染样式表引用与内联样式，用 `ContentNodes` 渲染内容树；`useLayoutEffect` 按 `page.scripts` 顺序执行共享脚本（`shared-scripts.ts`，key 会去掉 `?v=7` 之类查询串）与页面行为；`useEffect` 记录最近学习；对 `renjiao/*` 与 `sujiao/*` 不再挂载侧栏，而是在内容末尾挂载共享组件 `CoursePager`（上一课 / 查看完整目录 / 下一课），不再有版本上下文覆盖。
- `ContentNodes.tsx` + `props.ts`：递归渲染内容树；处理 `class/for/tabindex/inputmode` 属性映射、布尔属性、SVG 驼峰属性、内联 `style`、表单 `defaultValue/defaultChecked`，并过滤表格结构标签中的空白文本节点。
- `createContentPage.tsx`：页面组件工厂，避免 285 个内容树页面重复写外壳。
- `content-page.css`：内容树页面公共响应式补丁（`.scribble` 平板收起、图片自适应）。

### 4.4 共享组件与样式

- `src/components/lesson/`：`LessonPrimitives`（`LessonHero` / `LessonSection`）、`LessonLayout`（`RenjiaoLessonLayout` / `CourseLessonLayout`，人教版）、`SujiaoLessonLayout`（`SujiaoLessonLayout` / `SujiaoCourseLessonLayout`，苏教版，配套 `SujiaoLessonLayout.css`）、`CourseCatalogPage`（独立课程目录页，配套 `CourseCatalogPage.css`）、`ExamPaperPage`（期中/期末在线试卷页，配套 `ExamPaperPage.css`）、`PilotLessonPage` / `PilotLabs`（北京版/沪教版一年级试点课程页与 8 类互动实验，配套 `PilotLessonPage.css`）、`CoursePager`（详情页底部导航，配套 `CoursePager.css`）、`LabWorkbench`（控件区 / 舞台 / 统计条 / 切换 / 预设按钮）、`QuizDeck`（三关答题器）、`QuizVisual`、`RangeControl`。
- `src/components/`：`App`、`AppHeader`、`CatalogPage`、`LabPage`、`InteractiveBarChart`、`SpatialCube`。
- `src/data/`：`catalog.json`（94 条人教版）、`catalog-sujiao.json`（128 条苏教版）、`catalog-beijing.json`（110 条北京版 1–6 年级）、`catalog-shanghai.json`（72 条沪教版 1–5 年级）、`catalog.ts`（四版本元数据、目录与首页路由）、`pilot-lessons.ts`（182 页试点课程数据：北京版 110 + 沪教版 72；`pilot-lessons-beijing.ts` 为北京版二至六年级 94 页，`pilot-lessons-shanghai.ts` 为沪教版二至五年级 59 页）、`learning-progress.ts`（最近学习读写）、`practice/`（251 页单元综合练习配方与生成器，以及 28 册期中/期末试卷范围 `exam-scopes.ts`、出题引擎 `exams.ts`、自动阅卷 `exam-grade.ts`）。
- 公共样式：`src/styles/app.css`（应用外壳与响应式）、`src/components/lesson/*.css`、`src/components/content/content-page.css`、`src/static/site/assets/renjiao-*.css`（人教版）与 `sujiao-*.css`（苏教版独立副本），随站点发布。

### 4.5 页面生成链路

1. `src/generated/page-manifest.json` 是 500 页唯一清单（含 `kind`：`renjiao` / `sujiao` / `beijing` / `shanghai` / `boost` / `games` / `catalog` / `exam`）：`id`、`kind`、`sourcePath`、`outputPath`、`title`、`description`、`componentModule`；内容树页面额外记录 `dataModule`。
2. webpack 的 `PageManifestPlugin` 为每页生成独立 HTML 外壳：`#root[data-page-id]`、相对路径的 `page-runtime` 脚本；样式由 React 组件运行时渲染。
3. `src/page-runtime.tsx` 按 `data-page-id` 懒加载对应页面组件并挂载，每页一个异步 chunk（共 500 个）；首页 `index.html` 使用 `src/main.tsx` 入口。
4. `CopyWebpackPlugin` 把 `src/static/site/` 整体复制到 `dist/`，把 `src/catalog-entry.html` 复制为 `catalog.html`，并把 `src/.nojekyll` 复制为 `.nojekyll`。

### 4.6 URL 与资源路径约定

| 内容 | 源码位置 / 输出 URL | 说明 |
| --- | --- | --- |
| 首页 | `dist/index.html` | React 应用外壳（目录 + 实验台 hash 路由 `#/lab`） |
| 总目录入口 | `dist/catalog.html` | 由 `src/catalog-entry.html` 生成，默认跳转到 `./sujiao/catalog.html`（保留查询串） |
| 人教版 `renjiao` 93 页 | `dist/renjiao/<catalog-id>.html` | 人教版 id 取自 `src/data/catalog.json`，如 `renjiao/frac-intro.html` |
| 苏教版 128 页 | `dist/sujiao/<slug>.html` | 苏教版 id 取自 `src/data/catalog-sujiao.json`，如 `sujiao/sj-num-1to5.html` |
| 北京版 / 沪教版试点 | `dist/beijing/<slug>.html`、`dist/shanghai/<slug>.html` | 北京版 110 页（1–6 年级 12 册）、沪教版 72 页（1–5 年级 10 册）；目录 `<edition>/catalog.html`、试卷 `<edition>/exam.html` |
| 在线试卷页 | `dist/<edition>/exam.html`（4 版） | 人教/苏教各 24 套，北京版 24 套、沪教版 20 套；`?paper=<edition>-g<1-6>-<shang\|xia>-<mid\|final>` 打开指定试卷 |
| 拔高区 77 页 | `dist/boost/<english-slug>.html` | 大厅 `boost/hub.html` + 76 个英文专题 slug |
| 游戏区 11 页 | `dist/games/<english-slug>.html` | 大厅 `games/hub.html` + 10 个游戏 |
| 页面组件 | `src/pages/{renjiao,boost,games}/page-NNN.tsx`、`src/pages/sujiao/<slug>.tsx` | 285 个薄壳（含苏教版 114 个）+ 23 个手写页（含苏教版 13 个） |
| 内容树 / 行为模块 | `src/content/pages/<kind>/page-NNN.ts`、`src/content/pages/sujiao/<slug>.ts`、`src/content/behaviors/<kind>/page-NNN-N.ts`、`src/content/behaviors/sujiao/<slug>-N.ts` | 285 个内容模块（含苏教版 114 个）、345 个行为模块（含苏教版 148 个） |
| 公共脚本与样式 | `src/static/site/assets/` → `dist/assets/` | 人教版 `renjiao-*.css` / `renjiao-lesson.js` / `renjiao-cube-observer.js`，苏教版独立副本 `sujiao-*.css` / `sujiao-lesson.js` / `sujiao-cube-observer.js`，`boost-practice-coach.js` 等 |
| 拔高图片 | `src/static/site/boost/assets/counting-segments-and-shapes/…-p190.jpg`～`p196.jpg` | 7 张，全部英文名 |
| 游戏静态资源 | `src/static/site/games/` | `fold-game.bundle.js`、`sokoban-game.css`、`pattern-game.css`、`assets/sokoban/*.png` |

### 4.7 图标与外部资源约束

- 全站图标使用精确依赖 `@ant-design/icons@6.3.4`，涵盖：`AppHeader`（导航）、`CatalogPage`（搜索、开始学习箭头）、`LabPage`（实验台与播放控制）、`CourseCatalogPage` / `CoursePager`（目录页与底部导航）、`QuizDeck`（得分星星与答对动效）、`LessonLayout`（「一句话记住」灯泡）。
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
│  ├─ verify_renjiao_refactor.mjs   93 页 / 279 题 / 必保主题断言
│  ├─ verify_direct_manipulation.mjs 93 页直接操作契约断言
│  ├─ verify-pages-build.mjs         产物、英文 URL 与全 ASCII 路径校验
│  ├─ run-game-tests.mjs             依次运行 tests/games/verify_*.mjs
│  ├─ build-content-pages.mjs        刷新 285 个内容树薄页面组件与中文注释
│  └─ lib/page-source.mjs            从内容树与行为模块还原 HTML/脚本（测试复用）
├─ tests/
│  ├─ lessons/                       53 条 React 课程模型、进度、版本、主题、深色编译、配色令牌、单元综合练习、试卷与试点版守卫测试
│  └─ games/                         16 组游戏数学断言
├─ src/
│  ├─ App.tsx / main.tsx             应用外壳与首页入口
│  ├─ page-runtime.tsx               500 页按 data-page-id 懒加载的入口
│  ├─ components/
│  │  ├─ content/                    内容树运行时（ContentNodes / ContentLessonPage / 工厂 / 共享脚本 / 属性映射 / CSS）
│  │  ├─ lesson/                     共享课程组件（布局 / 独立目录页 / 在线试卷页 / 试点课程页与实验室 / 底部导航 / 实验台 / 三关 / 小图 / 滑杆）
│  │  └─ 应用外壳与可视化组件（AppHeader / CatalogPage / LabPage / InteractiveBarChart / SpatialCube）
│  ├─ theme.ts                       dark / light 主题常量、默认值（dark）、localStorage 读写与课程页主题同步
│  ├─ theme-boot.js                  注入首页与 500 个页面头部的首屏主题引导脚本
│  ├─ dark-css/compile-dark-css.ts   浅色 CSS → 深色覆盖的共享编译器（构建脚本与运行时共用）
│  ├─ tv-remote.ts / .css            电视遥控器增强（小米电视）：TV 模式检测、方向键空间导航、屏幕数字键盘、滑杆提示
│  ├─ features/                      手写实验特性库：根目录为人教版（10 个实验），sujiao/ 为苏教版独立副本
│  ├─ content/
│  │  ├─ AGENTS.md                   内容树与行为模块目录专项约束（编号章节）
│  │  ├─ pages/{renjiao,boost,games}/     171 个 ContentPageDefinition 数据模块
│  │  ├─ pages/sujiao/                    114 个苏教版独立内容树数据模块
│  │  ├─ behaviors/{renjiao,boost,games}/ 197 个行为模块（run()）
│  │  └─ behaviors/sujiao/                148 个苏教版独立行为模块（run()）
│  ├─ data/
│  │  ├─ catalog.json                93 个人教版知识点目录（年级/册次/单元/英文 URL）
│  │  ├─ catalog-sujiao.json         127 个苏教版 2024 审定版知识点目录
│  │  ├─ catalog.ts                  目录分组与年级主题
│  │  └─ learning-progress.ts        最近学习记录（localStorage）
│  ├─ generated/page-manifest.json   500 页构建清单
│  ├─ hooks/useHashRoute.ts          hash 路由
│  ├─ pages/{renjiao,boost,games,sujiao,beijing,shanghai,catalog,exam}/ 500 个按页懒加载 React 页面组件
│  ├─ static/site/
│  │  ├─ assets/                     人教版 renjiao-* 与苏教版 sujiao-* 两套独立公共样式、共享脚本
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
| `npm run build` | 单次生产构建，输出 `dist/`（prebuild 自动运行 `build:dark`） |
| `npm run build:dark` | 重新生成课程页共享深色样式 `course-dark.generated.css` 与共享变量表（改共享 CSS 后运行） |
| `npm run version:bump -- <patch\|minor\|major\|x.y.z>` | 按 SemVer 更新 `package.json` 并同步 `package-lock.json` 版本号 |

| `npm run check` | 全量验收：依赖 + 类型 + React 测试 + 内容回归 + 直接操作 + 游戏断言 + 构建 + 产物校验 |
| `npm run check:deps` | 依赖版本声明、lockfile、已安装模块、Node/npm 版本检查 |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:react` | `node --test tests/lessons/*.test.mjs`（12 文件 53 条） |
| `npm run test:content` | 人教版 93 页 / 279 题内容回归 + 93 页直接操作契约 |
| `npm run test:games` | 运行 16 组游戏断言（`tests/games/verify_*.mjs`） |
| `npm run verify:pages` | 校验 `dist/` 的目录结构、英文 URL、ASCII 路径、资源引用、`.nojekyll` 与 500 个按页代码块 |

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
3. `test:react`：12 个测试文件、53 条测试。
4. `test:content`：`verify_renjiao_refactor.mjs`（93 页 / 279 题）+ `verify_direct_manipulation.mjs`（93 页直接操作契约）。
5. `test:games`：16 组游戏数学断言。
6. `build`：webpack 生产构建（500 个按页代码块）。
7. `verify:pages`：产物结构、URL、资源、ASCII 路径与 `.nojekyll`。

### 7.2 React 课程与守卫测试（53 条）

- 新增 `tests/lessons/version.test.mjs`（2 条）：`package.json` 与 `package-lock.json` 版本一致且为合法 SemVer；首页版本徽标来自构建注入的 `package.json.version`，组件不硬编码版本。


| 文件 | 条数 | 覆盖内容 |
| --- | --- | --- |
| `tests/lessons/content-pages.test.mjs` | 8 | 500 页全为 React、无 LegacyPage / HTML 字符串；285 个内容树 + 345 个行为模块可还原；548 个 `.tsx` 文件头部中文注释；英文 slug 与全 ASCII 路径；图标 / 样式只来自 npm 本地模块；课程页复用共享 `CourseSidebar` 且版本映射上下文已移除；苏教版目录覆盖 1–6 年级 12 册且 128 页全部独立编写（内容、行为、样式与特性库不引用人教版资源） |
| `tests/lessons/react-lessons.test.mjs` | 6 | 分数条与和差问题模型、随机范围、三关答案与顺序 |
| `tests/lessons/number-sense-lessons.test.mjs` | 9 | 6 个手写数感页的模型、随机出题、三关顺序、直接操作状态转换 |
| `tests/lessons/ten-strategy-lessons.test.mjs` | 4 | 凑十法 / 破十法模型状态机、随机题约束、三关顺序 |
| `tests/lessons/learning-progress.test.mjs` | 2 | 最近学习记录读写、旧键兼容、非法存储过滤、标题清理 |
| `tests/lessons/theme.test.mjs` | 3 | 深色为默认主题、空存储/非法值回落 dark、`math-viz:theme` 读写与存储异常降级、`applyTheme` 同步 `data-theme` / `color-scheme` / `theme-color` |
| `tests/lessons/dark-course.test.mjs` | 5 | 深色编译器作用域 / `!important` / 关键帧跳过、变量按文字与背景上下文分别映射、别名与命名色、共享深色样式与变量表最新、课程页主题接入守卫 |
| `tests/lessons/unit-practice.test.mjs` | 3 | 404 个课程页（人教 94 + 苏教 128 + 北京版 110 + 沪教版 72）综合练习配方全覆盖（3 屏 × 6 题、18 题/页不重复、答案与解析齐全）、数值/分数/小数/负数/选择题答案判定、抽样页面主题关键词对齐 |
| `tests/lessons/exam-papers.test.mjs` | 4 | 46 册期中/期末范围（人教/苏教各 12 册 + 北京版 12 册 + 沪教版 10 册）与 `midUnits` 切点；北京版 96 套 + 沪教版 69 套单元测试卷（仅 `beijing`/`shanghai` 提供，单元序号越界返回 null）；257 套试卷结构：期中/期末六大题 32 小题、单元测试卷四大题 20 小题每题 5 分、题号连续、题干唯一、判断对/错、选择答案在选项中、填空答案与解析齐全；按册/按单元取卷与按 id 取卷一致且确定性缓存；自动阅卷（含单元卷）全对 100、全空 0、错一题按分值扣分、未答不计分 |
| `tests/lessons/pilot-editions.test.mjs` | 3 | 北京版/沪教版版本元数据、`#/beijing`、`#/shanghai` 路由与 4 版本切换；110 / 72 条目录与 182 个试点页面清单、组件壳与练习配方一一对应；182 课三关题源生成器确定性产出至少 3 道合法题目 |
| `tests/lessons/palette.test.mjs` | 4 | 「晨光纸墨 / 夜墨」全套设计令牌跨页面族一致性（首页应用、目录页、试卷页、课程页浅色与深色、`theme-color` 引导脚本、拔高/游戏深色画布）；核心色对 WCAG 对比度（正文 ≥7:1，次级文字/主色/按钮 ≥4.5:1）；深色强调色低饱和约束；六个年级主题在浅色、深色与课程布局类下全部满足 AA 且六色互不相同 |

### 7.3 内容与直接操作回归

- `scripts/lib/page-source.mjs` 的 `readPageSource()` 与 `renderPageHtml()` 能从内容树还原 HTML、从行为模块还原原始内联脚本，因此内容保真、直接操作与游戏逻辑断言都直接针对页面真实数据与脚本运行。
- `verify_renjiao_refactor.mjs` 检查：每页 1 个 `h1`、≥2 个核心章节、3 张挑战卡、答案顺序、`requiredTopics`、本地资源存在、内联脚本语法正确、无重复 `id`。
- `verify_direct_manipulation.mjs` 检查 94 个人教版页面：手写页在 `reactSources` 中核对操作标记与交互契约；内容树页在还原后的 HTML 中核对 `data-direct-manipulation` 标记、契约字符串与禁止泄露项。

### 7.4 游戏数学断言（16 组）

- 16 组套件位于 `tests/games/verify_*.mjs`，覆盖各游戏出题器的唯一解 / 可解性、线索一致性与「ported」逻辑对照。
- 「ported」测试直接从 `src/content/behaviors/games/page-xxx-N.ts` 还原原脚本源码，抽取核心函数后跑同一批断言，证明页面逻辑与独立模型一致。

### 7.5 响应式验收

- 断点：`1023px`（顶栏桌面导航收起进抽屉，1024 起显示完整导航）、`1080px`（实验台单列）、`900px`（课头 / 三关单列、窄屏自然滚动）、`760px`（独立目录页单列卡片）、`780px`、`600px`、`520px`、`480px`；`pointer: coarse` 触控热区与 16px 输入字号。
- 已审计视口：大屏手机 `360×800`、`390×844`、`393×852`、`412×915`、`430×932`；平板 `820×1180`、`1024×768`；桌面 `1440×900`（及历史矩阵 `320×568`、`768×1024`、`810×1080`、`834×1194`、`1024×1366`、`1080×810`、`1133×744`、`1180×820`、`1194×834`、`1366×1024`）。
- 结论（2026-12-31 复测）：全部 500 个页面（492 课程页/试点课程页 + 4 独立目录页 + 4 在线试卷页）+ 首页 + 实验台在手机/平板/桌面视口下页面级横向溢出 0、右侧越界元素 0、文字裁切 0、控制台错误 0；手机端缩放页 0（全部自然高度软吸附），平板 `820×1180` 缩放页 0，`1024×768` 仅个别拔高页轻量缩放（11 页），桌面 `1440×900` 仅 `boost/counting-solid-blocks` 一页缩放（0.95）。

### 7.6 静态产物校验（`verify:pages`）

- 检查 `dist/` 必须含 `index.html`、`catalog.html`、`.nojekyll`、`favicon.svg` 与 4 个目录 `assets/`、`renjiao/`、`boost/`、`games/`；
- 检查 `renjiao` 96 个（含 `catalog.html` 与 `exam.html`）、`sujiao` 130 个、`beijing` 112 个（110 课 + catalog + exam）、`shanghai` 74 个（72 课 + catalog + exam）、`boost` 77 个、`games` 11 个 HTML，以及 500 个 `assets/chunks/*.js` 页面块；
- 检查所有页面 URL 匹配 `^(renjiao|sujiao|boost|games)/[a-z0-9-]+\.html$`，递归检查 `dist/` 无任何非 ASCII 路径；
- 检查每页资源相对引用在 GitHub Pages 子路径 `/math-viz/` 下可解析；
- 检查项目根目录没有残留旧源目录 / 入口。

### 7.7 浏览器端到端回归（`tests/browser/`）

- 位置：`tests/browser/`（Python + Playwright，不新增 npm 依赖；说明见 `tests/browser/README.md`）。先 `npm run build`，再运行：
  ```bash
  /Users/felix/.workbuddy/binaries/python/envs/default/bin/python3 tests/browser/run_regression.py
  # 可选：--list / --only pages,theme,audits,games / --base-url http://127.0.0.1:4173/
  ```
- 脚本自带随机端口多线程静态服务（直接服务 `dist/`），无需先启动 `npm start`；Chromium 默认取本机 ms-playwright 缓存，可用 `CHROME_PATH` 覆盖。
- 用例集（8 组）：
  | 用例集 | 覆盖 |
  | --- | --- |
  | `pages` | 503 个 URL 全部 200 加载、标题/页面 id/data-page-snap 匹配、默认 dark、无控制台/资源错误、无横向溢出、人教+苏教 222 页各 3 张三关卡片与底部上一课/下一课、每条第一屏描述 ≥2 行且 `white-space: pre-line`、4 个独立目录页、4 个在线试卷页、182 个北京版/沪教版试点课程页（1–3 个互动实验、3 张挑战卡、3 屏综合练习与返回目录/底部导航）、站内 `a/link/script/img` 无死链、版本徽标一致、同排/等宽控件尺寸一致（运算符按钮、百数表、乘法表、数位按钮、统计条、图形工具栏、竖式结果格）、数学小史各屏结构合规（每屏 4–5 段、每段 ≤50 字、标题/图片/署名/维基来源，多屏带进度标签）、数学小史全站去重（32 页 / 48 屏 / 每屏标题唯一）、每页综合练习 3 屏 × 6 题结构合规且排在数学小史之后 |
  | `home_lab` | 首页落地页（旧目录区已删除、搜索框 + 【开始学习】位于其正下方、无关键词/带 `?q=` 关键词跳转对应版本 catalog、回车跳转、目录页预填与筛选、下拉切苏教版、学习进度、主题开关持久化、390 移动端抽屉）；实验台 ICE3 立方体绘制/自动旋转/暂停/拖动/重置 + ECharts 画布与滑杆 + 主题切换 |
  | `lessons` | 人教/苏教内容树页与手写页（无侧栏、catalog.html 返回目录、底部上一课/下一课）、独立目录页（筛选/搜索/卡片进入/版本切换、桌面卡片网格一行 2 张 / 手机 390 单列、黄色版本切换在深/浅主题下的文字对比度 ≥4.5、根目录 catalog.html 默认跳转苏教版目录页并保留 `?q=`）、固定【返回目录】按钮（逐屏滚动后仍固定在视口左上角、不被遮挡不压正文、中间屏点击可回目录，桌面与 390 触屏）、第一屏描述多行短句（混合运算/四则运算三行规则原文、三角形按角分类与内角和、24 时记时法、小数除以整数、表面涂色正方体等串题描述修正、手写页 `lead` 换行）、三关一屏一卡（全部 222 页的三关拆成 3 个整屏，每屏 1 张题卡）、数学小史整屏（多屏：32 页 / 32 主题 / 48 屏；括号主题精简为 1 屏且无进度标签/无括号家族超纲内容、每屏 4–5 段短段落与本地化历史图片/署名/图注/维基来源、圆页 2 屏结构与『第 1 / 2 屏』进度标签及祖冲之第二屏、手写页 2 屏吸附、去重校验（人教版 mixed-ops-2 不再重复出现括号小史）、小数/乘法/图形运动主题页、未配置页不渲染、小史屏之后紧接综合练习、页脚与底部导航挂在最后一屏综合练习末屏）、单元综合练习（3 屏 × 6 题、排在数学小史之后，填空答错再试/答对解析、选择题点错再点对、本屏计分与重做、手写页同样覆盖、手机 390 单列无横向溢出，7 条）、目录页滚动记忆（人教/苏教：滚到中部→点课程→返回目录恢复原滚动位置，带 `?q=` 从搜索进入时不恢复、回到顶部）、苏教版三年级上册交互增强（拖拽月份卡/砝码/调查卡/运算符到步骤槽/倍数条延伸，点击流程保留，拖影与落点高亮清理，21 条）、富媒体交互（ICE3 WebGL2 三维积木观察器与三视图切换、SVG 平移向量/对称连线/旋转弧导引层、24 小时 SVG 表盘联动、Canvas 条形统计图缓动生长与重置，20 条）、真实双盘天平（SVG 天平插画与旧底座隐藏、空盘左沉高度差、加 1kg 差缩小、2kg 配平齐平指针回正、物品与插画一一对应（米袋/奶瓶/硬币/小朋友）、砝码为带提钮造型、人教版《克和千克》同步修复，10 条）、数学小史图文相符（曹冲称象配水中亚洲象与 Basile Morin 署名、辨认方向配司南模型、分数图注描述《莱因德纸草书》，4 条）、视觉一致性（桌面 1440 与手机 390：括号工作台 ＋/× 方框等宽等高、算式符号按钮与数字格等高同圆角、图形工具栏 4 按钮等高不折行、凑 24 点『检查』按钮圆角与内边距、百数表/乘法表 10 列等宽、统计条 3 卡等宽、竖式『算个位』单行且结果格等高、数位 −/＋ 按钮等宽、倍数条与捆绑格按钮等高）、拔高专题页、拔高大厅（133 卡片/L1–L7/搜索/章节视图/内部滚动/打开专题）的真实交互与判题反馈 |
  | `games` | 游戏大厅筛选与 10 个游戏逐一交互（猜数字、凑 24 点、方块计数、逻辑推理、数独、KenKen、展开图推演、推箱子、一笔画、找规律） |
  | `theme` | 课程页默认 dark、首页开关后新开/已开课程页同步、分包 JS 阻断时首屏内联脚本着色、500 页 HTML 均含引导脚本与 theme-color |
  | `audits` | 503 页深色 WCAG 文本对比度（0 处不达标）+ 415 页浅色主题对比度（首页/目录页/试卷页/404 课程页含 182 试点页，0 处不达标）；6 视口（360×800/390×844/430×932/820×1180/1024×768/1440×900）× 503 页布局矩阵（横向溢出/左右越界/文字裁切 0，窄屏不缩放，1024 仅少量拔高页、1440 ≤2 页）；电视遥控器 TV 模式交互 |
  | `exams` | 首页学习入口试卷卡片、人教/苏教目录页 24 套试卷入口与课程卡片数不受影响；试卷选择页 24 张卡（6 年级 × 12 册 × 期中/期末）、版本切换、`?paper=` 直链与跨版本/非法参数兜底；在线作答（填空 21 框、判断 5 题对/错、选择 6 题）与计时/进度、交卷自动阅卷 100 分与 94 分部分得分、逐题解析与正确答案、重做清空、最好成绩写入 localStorage 且低分不覆盖、列表显示最好成绩、浏览器前进/后退、『换一套试卷』定位试卷区；深浅主题跟随、iPad 820 与手机 390 单列无溢出、触屏作答与吸附工具条，共 136 条 |
  | `pilot` | 北京版 1–6 年级 / 沪教版 1–5 年级（234 条）：`#/beijing`、`#/shanghai` 首页与 4 版本下拉/目录页切换（首页学习入口显示单元测试 + 期中期末 120 / 89 套）；北京版目录 110 张卡（12 册 6 年级 / 24 套期中期末 + 96 个单元测试入口）、沪教版 72 张卡（10 册 5 年级 / 20 套期中期末 + 69 个单元测试入口）与 `?q=` 搜索；182 个试点页的互动实验（基础 9 类舞台 + 京沪二至六年级 13 类高级实验抽样：北京版 38 条覆盖乘法口诀点阵、有余数除法、三位数加减、分钟钟面、找规律、年月日、分数、图形运动、小数比较、运算律、计算器、条形统计图、数对、多边形面积、长方体表面积、小数乘法、因数倍数、分数加减、圆、百分数与黄金矩形；沪教版 32 条覆盖乘除点阵/平均分、三位数加减、分钟钟面、年月日、长方形周长面积、计算器、数对、小数、搭配与淘汰赛、折线统计图、平均数、多边形面积、因数倍数、分数条、长方体体积））、三关先错后对、综合练习判题/计分/重做、上一课/下一课、学习进度写入与首页继续学习；试卷：北京版 120 套（96 套单元卷 + 24 套期中期末）、沪教版 89 套（69 套单元卷 + 20 套期中期末），单元测试卷四大题/3–4 题块 20 小题、一上第 1 单元与二上第 5 单元/沪教五下第 4 单元直链、单元卷全对 100 分、一上期中全对 100 分、六下期末与四上期中直链、五下期末/一下期末/二上期中直链；深浅主题底色与 390 手机端（目录 69 个单元测试入口、试卷 120 / 89 套）无溢出/触屏操作 |
- 最近一次全量结果：**8 组用例集全部通过，共 12,383 条断言通过、0 条失败**（约 12 分钟）。

---

## 8. 构建与部署

### 8.1 GitHub Pages 工作流

- `.github/workflows/pages.yml` 在推送到 `main` 时：`actions/checkout` → `setup-node`（`.nvmrc`）→ 安装 `npm@11.19.1` → `npm ci` → `npm run check` → 上传 `dist/` → 部署 Pages。
- 任何断言、类型或产物检查不通过都不会发布。
- **注意**：本地 `git commit` 本身不会自动构建 `dist/`，仓库也不提交 `dist/`；只有 `git push` 到 `main` 才会触发 Actions 构建并部署。本地要看最新构建需手动 `npm run build`（或 `npm run watch`）。

### 8.2 `dist/` 产物结构

```text
dist/
├─ index.html          新首页（单屏落地页 + 实验台）
├─ catalog.html        总目录入口（默认跳转 sujiao/catalog.html）
├─ .nojekyll
├─ favicon.svg
├─ assets/             app/page-runtime 脚本与样式、chunks/page-*.js（500 个）、公共 CSS/JS
├─ renjiao/           96 个人教版页面（94 课程 + catalog.html + exam.html）
├─ sujiao/             130 个苏教版页面（128 课程 + catalog.html + exam.html）
├─ beijing/           112 个北京版页面（110 个课程 + catalog.html + exam.html）
├─ shanghai/          74 个沪教版页面（72 个课程 + catalog.html + exam.html）
├─ boost/              77 个拔高页面 + assets/<slug>/ 图片
└─ games/              11 个游戏页面 + fold-game.bundle.js / 游戏 CSS / assets/sokoban/
```

### 8.3 子路径部署

- `output.publicPath` 为空，所有资源用相对路径；`page-runtime.tsx` 运行时把异步 chunk 的公共路径指向站点根 `assets/`，因此在域名根目录或 `/math-viz/` 子路径下都可运行。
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
- 苏教版页面必须独立编写：不得引用 `pages/renjiao`、`features/`（人教版）、`content/{pages,behaviors}/renjiao` 或 `renjiao-*` 资源，也不得再引入版本映射上下文；改动苏教版只改 `sujiao` 目录下的文件，测试会拦截跨版本引用。
- 学习进度只允许通过 `src/data/learning-progress.ts` 读写，新增页面必须接入同一套记录，不要另建存储键。
- 改完代码至少运行 `npm run check`；改动页面渲染 / 样式后，再按 7.5 的 iPad / 手机视口做浏览器检查。

### 9.3 常见修改入口速查

| 任务 | 主要改动位置 | 需要跑的校验 |
| --- | --- | --- |
| 修改手写实验课（23 页） | 人教版：`src/features/<domain>/` + `src/pages/renjiao/page-xxx.tsx`；苏教版：`src/features/sujiao/<domain>/` + `src/pages/sujiao/<slug>.tsx` | `typecheck`、`test:react`、`test:content`、`build`、浏览器 |
| 修改苏教版页面（127 页） | 内容树页：`src/content/pages/sujiao/<slug>.ts` + `src/content/behaviors/sujiao/<slug>-N.ts`；手写页：`src/pages/sujiao/<slug>.tsx` | `test:react`（独立性守卫）、`typecheck`、`build`、浏览器 |
| 修改内容树页的文案 / 结构 | `src/content/pages/<kind>/page-xxx.ts` | `test:content`、`test:react`、浏览器 |
| 修改内容树页的交互 | `src/content/behaviors/<kind>/page-xxx-N.ts`（保留标记） | 对应 `test:content` / `test:games`、浏览器 |
| 修改共享组件 / 样式 | `src/components/**`、`src/styles/app.css`、`src/static/site/assets/*.css` | `typecheck`、`test:react`、`build`、iPad / 手机浏览器 |
| 修改目录顺序 / 链接 | `src/data/catalog.json`、`src/components/lesson/CourseCatalogPage.tsx`、`src/components/lesson/CoursePager.tsx`、`src/components/CatalogPage.tsx` | `test:react`（英文路径、注释）、`verify:pages` |
| 新增或重命名页面 | 更新 `page-manifest.json`、目录、内容 / 行为模块、页面组件、`verify_*` 与测试计数 | `node scripts/build-content-pages.mjs`（内容树页）+ 全量 `npm run check` + 浏览器导航回归 |

---

## 10. 许可与致谢

- 本项目沿用 [MIT](LICENSE) 许可。
- 原始课程与设计版权归原作者 [userheyy](https://github.com/userheyy) 及 [xiaoxue-math-viz](https://github.com/userheyy/xiaoxue-math-viz) 贡献者所有，详见文件头部的【特别声明】。
