/**
 * 苏教版 · 确定位置
 * 学习内容：北偏东30°、5千米——用方向加角度加距离，精确定位一个点。
 * 页面章节：点在图上哪里，就读出方向和距离 / 甲看乙与乙看甲，方向相反、距离相同 / 同一条射线可以有两种正确说法 / 三关：方位读法与相对关系
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-position-dir-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-position-dir-2-0";

export default createContentPage(page, [runBehavior0]);
