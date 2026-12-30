/**
 * 拔高区 · 有余数的除法
 * 学习内容：有余数除法互动专题：分组、验算和余数范围。
 * 页面章节：商、余数与验算 / 调节物品数与每组数量 / 三道余数挑战
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-067";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-067-0";

export default createContentPage(page, [runBehavior0]);
