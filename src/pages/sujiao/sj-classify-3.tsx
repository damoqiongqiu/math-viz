/**
 * 苏教版 · 垃圾分类中的数学问题
 * 学习内容：同一堆东西，按颜色分、按形状分，分出的堆不一样——数出象形统计图。
 * 页面章节：把混在一起的图形送回分类盒 / 换个标准，象形统计图也会跟着变 / 三关：看标准，也看数量
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-classify-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-classify-3-0";

export default createContentPage(page, [runBehavior0]);
