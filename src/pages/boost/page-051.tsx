/**
 * 拔高区 · 染色问题
 * 学习内容：染色问题互动专题：棋盘黑白相间，n×n 黑白各半，用染色数颜色证明多米诺覆盖何时不可能。
 * 页面章节：三条染色定律 / 拨动滑块，摆一盘棋 / 三道染色题
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-051";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-051-0";

export default createContentPage(page, [runBehavior0]);
