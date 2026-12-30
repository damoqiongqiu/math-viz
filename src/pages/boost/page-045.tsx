/**
 * 拔高区 · 巧求周长
 * 学习内容：巧求周长互动专题：平移成矩形、凹凸周长不变、组合图形周长，用方格纸看清周长怎么拼齐。
 * 页面章节：把弯折边，平移成直边 / 拨动滑块，把周长拼齐 / 三道周长题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-045";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-045-0";

export default createContentPage(page, [runBehavior0]);
