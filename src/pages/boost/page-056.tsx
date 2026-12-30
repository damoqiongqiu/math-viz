/**
 * 拔高区 · 简单数阵与数阵图
 * 学习内容：小学数学数阵图互动专题：通过十字数阵理解目标和、中心数与对称位置的关系。
 * 页面章节：三步看懂十字数阵 / 让两条线同时成立 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-056";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-056-0";

export default createContentPage(page, [runBehavior0]);
