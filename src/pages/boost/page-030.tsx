/**
 * 拔高区 · 计算时间的学问
 * 学习内容：小学数学计算时间互动专题：分清时刻与经过时间，用时间线处理跨整点、推算结束时刻和倒推开始时刻。
 * 页面章节：时间调度员的三条规则 / 时间调度站 / 三趟时间任务 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-030";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-030-0";

export default createContentPage(page, [runBehavior0]);
