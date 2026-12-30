/**
 * 拔高区 · 相遇问题
 * 学习内容：相遇问题互动专题：同时相向、错时出发、相遇后继续，用双车逼近看清速度和×时间。
 * 页面章节：相遇，看的是速度和 / 拨动滑块，看两车相遇 / 三道相遇题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-064";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-064-0";

export default createContentPage(page, [runBehavior0]);
