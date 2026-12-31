# 本机浏览器回归测试（Playwright）

面向 `dist/` 静态产物的端到端浏览器回归，覆盖单元测试（`npm run check`）覆盖不到的渲染、主题、交互、死链、对比度与响应式布局。用例与产品代码同仓，可直接重复执行。

## 前置条件

1. 先构建产物：`npm run build`（`prebuild` 会自动重新生成课程页深色样式）。
2. Python 3 + Playwright（Python 版）：本机使用 WorkBuddy 内置环境
   `/Users/felix/.workbuddy/binaries/python/envs/default/bin/python3`。
3. Chromium：默认使用 ms-playwright 缓存中的 `chrome-headless-shell`；换机器时用环境变量 `CHROME_PATH` 指定可执行文件。
4. 脚本自己启动随机端口的多线程静态服务（直接服务 `dist/`），无需先开 `npm start`；也可用 `--base-url` 复用已有服务。

```bash
PY=/Users/felix/.workbuddy/binaries/python/envs/default/bin/python3
$PY tests/browser/run_regression.py --list
$PY tests/browser/run_regression.py                 # 全部用例集（约 4–6 分钟）
$PY tests/browser/run_regression.py --only games    # 只跑某个用例集
```

## 用例集

| 用例集 | 文件 | 覆盖 |
| --- | --- | --- |
| `pages` | `suite_pages.py` | 315 个 URL（首页、苏教路由、实验台、312 课程页）全部 200 加载、#root 渲染、标题/页面 id/data-page-snap 匹配、默认 dark、无控制台/资源错误、无横向溢出；人教+苏教 222 页 `.lesson-shell`、3 张 `.challenge-card`、三关三屏编号 n-1/n-2/n-3 且题卡与实验台同宽、第一屏描述 ≥2 行且 `white-space: pre-line`；拔高/游戏大厅卡片与返回链接；站内 `a/link/script/img` 引用全部可解析（无死链），版本徽标与 `package.json` 一致 |
| `home_lab` | `suite_home_lab.py` | 首页落地页（旧 `.catalog-workspace`/`.grade-*`/`.topic-*` 已从 DOM 删除、搜索框保留、【开始学习】按钮位于搜索框正下方且默认指向 `renjiao/catalog.html`、输入关键词后 `href` 带 `?q=` 且说明显示匹配数、点击进入目录页后搜索框预填并筛出 2 张卡片、无关键词直接进入完整 94 张、回车带关键词进入苏教版目录页、苏教版按钮指向 `sujiao/catalog.html` 与 128 张卡片、顶部导航入口、默认学习入口卡片指向『分数是什么』）、下拉切苏教版、学习进度（访问课程页后首页出现「继续上次学习」）、主题开关与持久化、390 手机端抽屉导航；实验台 ICE3 双 canvas 绘制/自动旋转/暂停静止/拖动旋转/回到初始角度/ECharts 画布与滑杆/主题切换 |
| `lessons` | `suite_lessons.py` | 人教内容树页（无侧栏、年级主题、catalog.html 返回目录、底部上一课/下一课、模式切换、滑杆、100 格、三关提示/判题/重做）；人教手写页（实验台、模式切换、积木点击、三关）；苏教内容页（无侧栏、返回目录、滑杆、百数表、三关）；苏教手写页（点格、滑杆、三关）；独立目录页（renjiao/sujiao catalog：标题、卡片数、搜索、年级筛选、进入课程、版本切换、桌面卡片网格一行 2 张 / 手机单列、黄色版本切换在深/浅主题下两项文字对比度 ≥4.5；根目录 `catalog.html` 默认跳转 `sujiao/catalog.html`、当前项为苏教版、128 张卡片、`?q=` 关键词保留并预填筛选）；固定【返回目录】按钮（`position: fixed`，逐屏滚动后仍在视口左上角可点击、不与章节文字重叠，中间屏点击回 catalog.html，桌面 1440×900 与手机 390×844 触屏）；三关一屏一卡（内容树页 / 手写页各验证 3 个 `.quiz-screen` 均参与吸附、每屏 1 张 `.challenge-card`、三屏编号 3-1/3-2/3-3 与 2-1/2-2/2-3、题卡与 `.lab-grid` 同宽、标题克隆 aria-hidden、得分条仅末屏、逐屏滚动视口内仅当前卡片、末屏含得分条+页脚+底部导航、第 2 屏提示/判题与 PageDown 逐屏翻页、知识卡片区不拆）；第一屏描述（混合运算/四则运算三行规则原文、三角形按角分类与内角和、24 时记时法、小数除以整数、表面涂色正方体等串题修正、手写页 `lead` 换行）；数学小史整屏（17 主题 50 页：sj-mixed-ops-2 末尾小史为末屏、4–5 段短段落（每段 ≤52 字）/维基历史图片 img.history-photo 本地路径与 alt/实际加载/作者许可署名/图注/维基百科来源、末屏页脚与导航、手写页挂载、未配置页面不渲染）；拔高专题（题型标签、总量滑杆、随机、三题判题与重新作答）；拔高大厅（133 卡片、L1–L7 筛选、搜索、章节视图切换、内部滚动、打开专题链接） |
| `games` | `suite_games.py` | 游戏大厅（10 卡片、方向筛选、跳转）；10 个游戏逐一交互：猜数字、凑 24 点、方块计数、逻辑推理、数独、KenKen、展开图推演、推箱子、一笔画、找规律 |
| `theme` | `suite_theme.py` | 课程页默认 dark；首页切 light 后新开课程页为浅色；多标签实时跟随（storage 事件双向）；分包 JS 被阻断时首屏内联脚本仍按偏好着色；312 页 HTML 均含引导脚本与 `meta theme-color`；课程页不放开关、首页开关位于导航右上角 |
| `audits` | `suite_audits.py` | 315 页深色 WCAG 文本对比度审计（正文 ≥4.5、大字 ≥3.0，0 处不达标）；响应式布局矩阵 360×800 / 390×844 / 430×932 / 820×1180 / 1024×768 / 1440×900（每视口 315 页：横向溢出/左右越界/文字裁切为 0，≤820 不整屏缩放，1024 仅少量拔高页缩放，1440 ≤2 页）；电视遥控器（`?tv=1`、Enter 弹数字键盘、方向键选键、数字输入、确定写回、Escape 关闭、滑杆方向键、首页方向键与主题开关） |

## 输出与退出码

- 逐条 `FAIL` 会标明 `用例集 / 检查项` 与细节；末尾输出各用例集通过/失败统计。
- 退出码 `0` 表示全部通过，`1` 表示存在断言失败，`2` 表示环境/参数问题。

## 维护约定

- 新增页面/游戏/交互后，在对应 `suite_*.py` 补用例；断言应以用户可见行为为准，不依赖实现细节。
- 静态断言（模型、题目答案、路径、产物结构、深色编译器生成物）继续放在 `npm run check`；本目录只补充浏览器层验证。
- 改动共享样式/深色编译器/主题脚本后，至少重跑 `pages`、`theme`、`audits` 三个用例集。
