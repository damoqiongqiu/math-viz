/**
 * 拔高区 · 数方块与数立体图形
 * 学习内容：小学数学数方块互动专题：旋转立体图、读取每格柱高、按层拆分统计，理解被遮挡的小方块。
 * 页面章节：给每个位置记一个“高度” / 方块建筑工坊 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-036";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-036-0";

export default createContentPage(page, [runBehavior0]);
