/**
 * 苏教版 · 角
 * 学习内容：认识线段、射线和直线，用量角器量角、画指定度数的角。
 * 页面章节：在量角器弧线上读出角度 / 不只会量，还要亲手画一个指定角 / 三关：度数与角的分类
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-angle-measure";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-angle-measure-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-angle-measure-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
