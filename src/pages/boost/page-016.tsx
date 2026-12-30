/**
 * 拔高区 · 小方阵与方阵问题
 * 学习内容：小学数学方阵问题互动专题：观察实心方阵与空心方阵，理解边长、行列和总数之间的关系。
 * 页面章节：先认清什么是方阵 / 把方阵拆开来看 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-016";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-016-0";

export default createContentPage(page, [runBehavior0]);
