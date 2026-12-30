/**
 * 拔高区 · 圆柱与圆锥
 * 学习内容：圆柱与圆锥互动专题：圆柱体积、圆柱表面积和圆锥体积。
 * 页面章节：底面积相同，高度决定叠多少层 / 调整半径与高度 / 三道立体计算
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-070";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-070-0";

export default createContentPage(page, [runBehavior0]);
