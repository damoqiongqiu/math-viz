/**
 * 苏教版 · 一个数除以小数
 * 学习内容：除数是小数怎么办？两个小数点一起右移，把它变成整数来除。
 * 页面章节：沿两条轨道同步移动小数点 / 移点之后，按整数除法列竖式 / 三关：先把除数变整数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-dec-div-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-dec-div-2-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-dec-div-2-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
