/**
 * 拔高区 · 差倍问题
 * 学习内容：差倍问题互动专题：求两数、先求大数、连续差倍，用刻度尺看清差÷(倍数−1)＝一份。
 * 页面章节：差里藏着几份 / 拨动滑块，把差摆到刻度上 / 三道差倍题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-007";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-007-0";

export default createContentPage(page, [runBehavior0]);
