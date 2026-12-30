/**
 * 拔高区 · 分数的巧算
 * 学习内容：小学数学分数巧算互动专题：通分与交叉相乘比较、乘法交叉约分、单位分数裂项消去。
 * 页面章节：分数折叠工坊的三种手法 / 分数折叠实验台 / 三张分数折页 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-019";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-019-0";

export default createContentPage(page, [runBehavior0]);
