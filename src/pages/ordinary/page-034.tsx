/**
 * 普通区 · 公顷和平方千米
 * 学习内容：四年级公顷和平方千米互动课件：逐条铺出大面积单位，理解单位之间的进率。
 * 页面章节：用10条土地带拼出一个大面积单位 / 先看有多大，再走换算阶梯 / 三关：大面积单位换算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-034";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-034-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-034-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
