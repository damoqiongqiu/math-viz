# 前端架构说明

本文档描述「看得见的数学」当前的目录约定、页面生成链路、运行时分包、主题与响应式约束。项目整体特色、题库规模与使用说明见 [`README.md`](../README.md)；协作规则与修改流程见 [`AGENTS.md`](../AGENTS.md)。

## 1. 技术栈与工具链

- React 19.3 + Ant Design 6.7 + `@ant-design/icons` 6.3.4 + ECharts 6.1 + ICE3 0.2.5（WebGL2）+ TypeScript 7.1 + webpack 5.114。
- Node.js `24.22.1`、npm `11.19.1` 精确锁定（`.nvmrc`、`.npmrc`、`package.json#engines`、`packageManager`）；18 个直接依赖全部精确版本。
- 纯静态输出：`dist/` 只含 HTML、CSS、JS、JSON 与图片；除 GA4 统计脚本外无外部运行时请求。

## 2. 目录约定

```text
src/
  App.tsx / main.tsx            首页应用（CatalogPage + 懒加载 LabPage）
  page-runtime.tsx              1006 页按 #root[data-page-id] 懒加载入口
  components/content/           内容树运行时（ContentLessonPage / ContentNodes / createContentPage / props / shared-scripts）
  components/lesson/            共享课程组件与样式（布局、目录/试卷/导图页、试点课程、编辑下拉、练习与试卷、实验台）
  features/                     人教版手写实验特性库（counting / place-value / ten-strategy / fractions / algebra）
  features/sujiao/              苏教版独立手写特性库与 ICE3 观察器
  content/pages/                285 个内容树数据模块（renjiao 84 / sujiao 114 / boost 76 / games 11）
  content/behaviors/            345 个行为模块（renjiao 110 / sujiao 148 / boost 77 / games 10）
  data/                         edition-meta、catalog-*.json、pilot-lessons*.ts、mindmap、math-history、practice/*、search-engine、learning-progress
  storage/                      IndexedDB 客户端存储与 Cookie 工具
  pages/                        1006 个页面组件（9 版课程 + 拔高 + 游戏 + catalog/exam/mindmap）
  static/site/                  公共样式、共享脚本、history/ 历史图片、boost/ 校对图、games/ 贴图
  styles/                       design-base.css、app.css、course-dark.css、course-dark.generated.css
  generated/                    page-manifest.json、search-index.json、shared-course-vars.json
```

所有目录、文件名、URL、资源路径只使用英文小写字母、数字、点和连字符；`verify-pages-build.mjs` 会递归检查 `dist/` 无非 ASCII 路径。

## 3. URL 与页面组织

### 3.1 页面族（1006 页）

| 类型 | 数量 | 组件 / 数据 |
| --- | ---: | --- |
| 结构化内容树页 | 285 | `createContentPage(page, [run...])` 薄壳 + `src/content/pages/**` + `src/content/behaviors/**` |
| 手写原生 React 实验页 | 25 | `src/features/**` 模型/Hook/组件 + `src/pages/{renjiao,sujiao,boost}/...` |
| 试点互动课程页 | 669 | `createPilotLessonPage(key)` 薄壳 + `PilotLessonPage` / `PilotLabs` / `PilotLabsAdvanced`，数据来自 `pilot-lessons-factory.ts` 生成的 7 个版本文件 |
| 共享功能页 | 27 | 目录 9（`CourseCatalogPage`）、试卷 9（`ExamPaperPage` + `RegionalPaperBank`）、导图 9（`MindMapPage`） |

### 3.2 URL 方案

- 首页：`index.html`（hash 路由：`#/` 人教、`#/sujiao` 苏教、`#/beijing`、`#/shanghai`、`#/beishida`、`#/qingdao`、`#/qingdao54`、`#/xinan`、`#/jijiao` 与 `#/lab` 实验台）。
- 课程页：`<edition>/<slug>.html`；拔高 `boost/<slug>.html`；游戏 `games/<slug>.html`；大厅为 `boost/hub.html`、`games/hub.html`。
- 独立目录 / 试卷 / 导图：`<edition>/catalog.html`、`<edition>/exam.html`、`<edition>/mindmap.html`；根入口 `catalog.html` 默认跳转 `sujiao/catalog.html` 并保留查询串。
- 试卷直链：`<edition>/exam.html?paper=<edition>-g<1-6>-<shang|xia>-<mid|final|u<单元序号>>`，地区仿真训练卷 `?paper=reg-…`；导图册次：`?book=g<1-6>-<shang|xia>`。
- 册次选试卷页：`<edition>/exam.html?select=<edition>-g<1-6>-<shang|xia>-<mid|final>`（目录页每册「期中检测卷 / 期末检测卷」按钮进入），列出该册该阶段的 1 套标准检测卷与同版本同册同阶段地区真题卷，选择具体试卷后再进入 `?paper=` 作答；`?select=` 非法或跨版本回退到全部试卷页 `exam.html`。
- 资源引用全部为相对路径；`page-runtime` 运行时把异步 chunk 公共路径设为站点根，因此可部署在任意子路径（如 `/math-viz/`）下。

## 4. 页面生成与生产分包

1. `src/generated/page-manifest.json` 是 1006 页唯一清单，记录 `id`、`kind`、`sourcePath`、`outputPath`、`title`、`description`、`componentModule`（内容树页含 `dataModule`）。
2. `webpack.config.cjs` 的 `PageManifestPlugin` 为每页输出 HTML 外壳：
   - `<meta>`、标题与内联主题引导脚本 `theme-boot.js`；
   - `<style id="page-critical-style">`：按 `html[data-theme]` 设置首屏背景、字体与 `#page-boot` 骨架屏样式，避免样式表加载前白屏闪动；
   - GA4 `gtag.js` + `config`（测量 ID `G-JKXQ80HN01`）；
   - `page-runtime` 入口 CSS 与 `<script defer>`；
   - `#root[data-page-id]` 与 `#page-boot` 骨架屏。
3. `page-runtime.tsx` 按页面 ID 动态 import `src/pages/**`；`PageHost` 在 `useLayoutEffect` 中移除骨架屏并接入整屏吸附。
4. **分包**：生产环境启用 `optimization.splitChunks`（`chunks: "async"`），将 React/AntD/图表引擎、`src/data/practice`、试点课程数据、课程公共组件、公共样式等拆为共享 chunk；共享与按页 chunk 均位于 `assets/chunks/`（按页块以 `page-` 前缀命名，共 1006 个），共享 CSS 输出到 `assets/css/`。`LabPage` 通过 `React.lazy` 按 `#/lab` 延迟加载，`App.tsx` 把 `usePageSnap` 放在 `Suspense` 内的 `LabRoute` / `HomeRoute` 中。`verify-pages-build.mjs` 断言 1006 个按页块、共享块存在、单页块 ≤300KB。
5. 构建前置脚本：`build:dark` 编译共享深色样式；`build:search-index` 生成 979 条搜索语料；`CopyWebpackPlugin` 复制 `src/static/site/`、根入口、`.nojekyll` 与 `search-index.json`。

## 4.1 搜索引擎优化（TDK）

`PageManifestPlugin` 为每个页面输出唯一 `title`、`description`（课程页由版本/年级册次/单元上下文 + 目录描述生成）、`keywords`、`robots`、`canonical`、Open Graph / Twitter Card 与 JSON-LD（课程页 `LearningResource`，目录/试卷页 `CollectionPage`，其余 `WebPage`）；首页模板通过 `seoHead` 注入同样结构与 `WebSite + SearchAction`。构建同时生成 `sitemap.xml`（首页 + 1006 页）与 `robots.txt`，`assets/og-cover.png` 作为分享封面；`verify-pages-build.mjs` 逐页校验 TDK/OG/JSON-LD 与 sitemap/robots。

## 5. 内容树运行时

- `ContentLessonPage` 渲染 `styleLinks` 与 `inlineStyles`，在 `useLayoutEffect` 中按 `page.scripts` 顺序执行共享脚本与行为模块（每页只执行一次，`page-runtime` 不使用 `StrictMode`）。
- `shared-scripts.ts` 通过 `?raw` 内联人教/苏教两套共享脚本、`boost-practice-coach.js` 与 `games/fold-game.bundle.js`；页面 key 映射会剥离查询串。
- `props.ts` 将旧 HTML 属性映射到 React props（`class`/`for`/`tabindex`/`inputmode`、SVG 驼峰属性、内联 `style`、`defaultValue`/`defaultChecked` 等）。
- 页面尾部由 `withEndMatter()` 注入数学小史与单元综合练习占位；手写页与试点页由各自布局渲染同款组件。数学小史 32 主题 / 48 屏、每主题唯一映射 1 页；单元综合练习每页 6 屏 × 6 题，数据由 `practice/index.ts` 确定性生成与缓存。

## 6. 主题、状态与搜索

- **主题**：默认 dark；`theme.ts` 管理 `data-theme`、`color-scheme`、`theme-color`、`math-viz:theme` 与 Cookie 回退；首页开关写入后，其他页面通过 `storage` 事件与首屏引导脚本同步。课程页深色样式由 `dark-css/compile-dark-css.ts` 在构建期（25 个全局样式 + 3 个单页作用域样式）与运行时（页面内联样式）统一生成，人工调校层仅 `styles/course-dark.css`。
- **客户端状态**：`storage/client-store.ts` 封装 IndexedDB `math-viz-client`（activity / searchHistory / searchEntries / searchPostings / meta）、localStorage 镜像与 Cookie；主题、最近学习、搜索历史与试卷最好成绩均在本地保存。
- **搜索**：`scripts/build-search-index.mjs` 生成 979 条语料（891 课程 + 77 拔高 + 11 游戏）；`data/search-engine.ts` 提供中文单字/二元组分词、倒排表构建与加权排序；首页首次聚焦搜索框时建立本地倒排索引，后续查询优先走 IndexedDB。

## 7. 响应式与无障碍约束

- 主要断点：`1023px`（顶部导航收进抽屉）、`1080px`（实验台单列）、`900px` / 高度 `≤520px`（课程课头与三关单列、关闭整屏缩放改用自然滚动）、`760px`（目录页卡片单列）、`780px` / `600px` / `520px` / `480px`（手机细化）、`340px`（极小屏课头字号下限）。
- 目录页（`.cd-cards`）`>760px` 为两列并自然滚动；版本切换在目录/试卷/导图页统一为下拉（`EditionDropdown`），菜单 9 项，点击外部或 Esc 收起。
- 课程详情页无侧栏，底部 `CoursePager` 提供上一课/查看完整目录/下一课；整屏滚动时【返回目录】固定于视口左上角，章节屏顶部预留空间避免遮挡。
- 触屏（`pointer: coarse`）：主要按钮、返回链接与标签热区 ≥44px，非 range 输入框字号 16px；`prefers-reduced-motion` 下关闭全局动效。
- 验收视口：`320×568`、`360×800`、`390×844`、`430×932`、`844×390`、`915×412`、`768×1024`、`820×1180`、`1024×768`、`1440×900`、`1920×1080`；要求页面横向溢出 0、元素越界 0、文字裁切 0。深/浅主题逐元素校验 WCAG 对比度；电视遥控器（`tv-remote.ts`）提供方向键空间导航、数字键盘与滑杆调节。

## 8. 质量保障

- `npm run check`：依赖锁定 → 类型检查 → 14 文件 61 条 React 测试 → 内容回归（93 页 / 279 题）→ 直接操作契约（93 页）→ 16 组游戏断言 → 生产构建 → Pages 产物校验（12 个目录、1006 个 HTML、按页与共享 chunk、相对引用、ASCII 路径、`search-index.json`）。
- 浏览器回归：`tests/browser/run_regression.py` 共 9 组、31,492 条断言，覆盖 1009 个 URL 冒烟、首页与实验台、目录与课程交互、游戏、主题、深/浅对比度与 11 视口响应式矩阵、电视遥控器、试卷与地区真题库、思维导图、试点课程。
- 全量回归通过、`npm run check` 全绿且文档同步后才允许发布到 GitHub Pages。
