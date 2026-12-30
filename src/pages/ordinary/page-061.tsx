/**
 * 普通区 · 数据收集整理
 * 学习内容：二年级数据收集整理互动课件：逐张记录原始数据，用正字和条形比较数量。
 * 页面章节：把10张喜欢的动物调查卡记入统计栏 / 记数方式可以换，统计表中的数量不变 / 三关：从统计结果中读信息
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-061";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-061-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-061-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
