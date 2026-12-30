/**
 * 拔高区 · 盈亏问题
 * 学习内容：小学数学盈亏问题互动专题：通过两次分配的总差和每份差求份数与总量。
 * 页面章节：把“剩”和“缺”接成一条差 / 调度一批物品，观察盈亏变化 / 三张仓单挑战 / 一句话验算仓单
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-066";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-066-0";

export default createContentPage(page, [runBehavior0]);
