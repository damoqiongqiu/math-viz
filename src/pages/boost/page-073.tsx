/**
 * 拔高区 · 植树问题
 * 学习内容：小学数学植树问题互动专题：两端都种、一端种和两端不种时棵数与间隔数的关系。
 * 页面章节：三个端点模型，一眼分清 / 改变园路长度和间距 / 三条园路挑战 / 这个模型还能解决什么？
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-073";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-073-0";

export default createContentPage(page, [runBehavior0]);
