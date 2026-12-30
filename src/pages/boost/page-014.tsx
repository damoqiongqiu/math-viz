/**
 * 拔高区 · 多边形内角和
 * 学习内容：小学数学多边形内角和互动专题：三角形分割、正多边形内角和外角。
 * 页面章节：从三角形出发，推到任意多边形 / 增加边数，观察角度怎样生长 / 三道角度挑战 / 内角与外角的两条检查线
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-014";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-014-0";

export default createContentPage(page, [runBehavior0]);
