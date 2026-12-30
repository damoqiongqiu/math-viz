/**
 * 苏教版 · 圆
 * 学习内容：滚一圈看π是怎么来的；把圆切碎拼成长方形，面积就是πr²。
 * 页面章节：从圆心到圆上，处处都是半径 / 让圆滚一圈，弯曲周长就铺成直线 / 把圆切细再交错拼，越来越像长方形 / 三关：直径、周长、面积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-circle";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-circle-0";

export default createContentPage(page, [runBehavior0]);
