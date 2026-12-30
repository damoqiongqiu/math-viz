/**
 * 拔高区 · 和相等的式子
 * 学习内容：小学数学和相等的式子互动专题：用等式天平理解等号、补偿变换和未知加数。
 * 页面章节：先读懂等号，再寻找相等 / 等式称重站 / 三关平衡挑战 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-027";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-027-0";

export default createContentPage(page, [runBehavior0]);
