/**
 * 拔高区 · 列车过桥问题
 * 学习内容：列车过桥问题互动专题：过电线杆、过桥梁、两车错车，用侧视蓝图看清总路程＝车长＋桥长。
 * 页面章节：关键是把车长算进去 / 拨动滑块，量出完整路程 / 三道过桥题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-037";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-037-0";

export default createContentPage(page, [runBehavior0]);
