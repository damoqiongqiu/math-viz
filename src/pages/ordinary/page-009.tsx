/**
 * 普通区 · 比
 * 学习内容：六年级比互动课件：比的意义、基本性质、化简比、求比值与按比分配。
 * 页面章节：同步改变前项和后项，比值为什么不变？ / 按比分配：先数总份数，再求每一份 / 化简比、求比值、按比分配，三件事分清 / 三关：化简与分配
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-009";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-009-0";

export default createContentPage(page, [runBehavior0]);
