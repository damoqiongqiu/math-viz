/**
 * 普通区 · 数一数
 * 学习内容：一年级准备课互动课件：逐个点数、一一对应比较多少，并完成三道递进挑战。
 * 页面章节：动手点数，再一一配对 / 三关，把方法真的用起来
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-093";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-093-0";

export default createContentPage(page, [runBehavior0]);
