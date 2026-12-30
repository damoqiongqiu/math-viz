/**
 * 拔高区 · 图形的组合与分割
 * 学习内容：小学数学图形组合与分割互动专题：观察切线、拉开碎片、拖动旋转三角形并重新拼合。
 * 页面章节：先检查“有没有重、有没有漏” / 裁纸与拼图工作室 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 2 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-063";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-063-0";
import { run as runBehavior1 } from "../../content/behaviors/boost/page-063-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
