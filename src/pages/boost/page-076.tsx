/**
 * 拔高区 · 组合图形的面积
 * 学习内容：组合图形的面积互动专题：分割相加、添补相减、平移重组，把 L 形户型拆成会算的长方形。
 * 页面章节：先决定怎么拆 / 拨动滑块，换一种拆法 / 三道组合题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-076";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-076-0";

export default createContentPage(page, [runBehavior0]);
