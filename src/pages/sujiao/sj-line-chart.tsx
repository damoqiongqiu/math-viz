/**
 * 苏教版 · 折线统计图
 * 学习内容：折线看的是趋势：哪段在升、哪段在降、最高最低在哪。
 * 页面章节：直接拖动数据点，折线的趋势随之改变 / 两条折线放一起，不只比较谁高 / 三关：趋势、极值、两组比较
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-line-chart";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-line-chart-0";

export default createContentPage(page, [runBehavior0]);
