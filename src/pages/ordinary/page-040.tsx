/**
 * 普通区 · 集合
 * 学习内容：三年级集合互动课件：把1到12放进倍数集合，理解交集、并集和集合外。
 * 页面章节：把1到12送进倍数集合 / 为什么两圈相加后还要减交集？ / 三关：读懂交集和并集
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-040";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-040-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-040-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
