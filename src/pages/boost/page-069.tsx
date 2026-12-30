/**
 * 拔高区 · 圆周长与弧长
 * 学习内容：圆周长与弧长互动专题：半径、直径与圆心角决定的弧长。
 * 页面章节：从整圆到一段弧 / 调整车轮与截取角度 / 三次圆周里程计算 / 半圆周长别漏直径
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-069";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-069-0";

export default createContentPage(page, [runBehavior0]);
