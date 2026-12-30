/**
 * 苏教版 · 多边形的面积
 * 学习内容：剪一剪、拼一拼——平行四边形、三角形、梯形的面积公式是这么来的。
 * 页面章节：亲手把平行四边形剪拼成长方形 / 三个公式，都来自已经会算的图形 / 三关：先找底和高，再选公式
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-polygon-area";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-polygon-area-0";

export default createContentPage(page, [runBehavior0]);
