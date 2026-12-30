/**
 * 拔高区 · 分数应用题
 * 学习内容：分数应用题互动专题：单位1标尺——求部分量、反求单位1、剩下多少，把整条标尺按分率分段高亮。
 * 页面章节：先找单位 1，再看分率取几段 / 拨动滑块，量一量这条标尺 / 三道练习，量准每一段
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-020";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-020-0";

export default createContentPage(page, [runBehavior0]);
