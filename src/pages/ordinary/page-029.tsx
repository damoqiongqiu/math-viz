/**
 * 普通区 · 分数的意义和性质
 * 学习内容：五年级分数意义和性质互动课件：用等值分数条理解分子分母同时乘除同一个数。
 * 页面章节：把同一段涂色切得更细 / 单位“1”、平均分与分数除法 / 真分数、假分数，以及约分和通分 / 三关：等值、约分与判断
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-029";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-029-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-029-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
