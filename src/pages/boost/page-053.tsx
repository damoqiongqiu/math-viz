/**
 * 拔高区 · 三角形的面积
 * 学习内容：三角形的面积互动专题：两三角拼平行四边形、割补成长方形、等底等高等积变形，看清面积＝底×高÷2。
 * 页面章节：三角形是平行四边形的一半 / 拨动滑块，看面积怎么来 / 三道面积题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-053";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-053-0";

export default createContentPage(page, [runBehavior0]);
