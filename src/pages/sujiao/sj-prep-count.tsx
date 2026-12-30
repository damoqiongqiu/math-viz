/**
 * 苏教版 · 数学游戏分享
 * 学习内容：在数一数、搭一搭、理物品的游戏里适应小学数学。
 * 页面章节：动手点数，再一一配对 / 三关，把方法真的用起来
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-prep-count";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-prep-count-0";

export default createContentPage(page, [runBehavior0]);
