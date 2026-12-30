/**
 * 拔高区 · 巧算24点
 * 学习内容：小学数学巧算24点互动专题：从24的因数对出发，用四个数和加减乘除自动搜索、分步展示解法。
 * 页面章节：24点牌桌的三步出牌法 / 24点自动解题牌桌 / 三轮24点挑战 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-046";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-046-0";

export default createContentPage(page, [runBehavior0]);
