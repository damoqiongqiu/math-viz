/**
 * 拔高区 · 奇偶性分析
 * 学习内容：奇偶性分析互动专题：看一个数、两数加减、一串数求和，用两两配对格看清偶数配对成双、奇数落单一个。
 * 页面章节：成双是偶，落单是奇 / 拨动滑块，摆配对格 / 三道练习，试试奇偶眼力
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-043";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-043-0";

export default createContentPage(page, [runBehavior0]);
