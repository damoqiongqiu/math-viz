/**
 * 普通区 · 位置
 * 学习内容：一年级位置互动课件：用书架认识上下，用俯视机器人认识前后左右，并完成三道递进挑战。
 * 页面章节：摆一摆，位置就说清楚了 / 三关，先找参照物再回答
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-072";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-072-0";

export default createContentPage(page, [runBehavior0]);
