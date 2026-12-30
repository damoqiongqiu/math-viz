/**
 * 拔高区 · 追及问题
 * 学习内容：追及问题互动专题：同地同时、相距一段、延迟出发，用赛道追逐看清速度差×时间。
 * 页面章节：追及，看的是速度差 / 拨动滑块，看快者追上慢者 / 三道追及题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-075";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-075-0";

export default createContentPage(page, [runBehavior0]);
