/**
 * 苏教版 · 图形的运动
 * 学习内容：平移只改变位置，不改变图形的大小和形状。
 * 页面章节：让同一块图形做三种运动 / 三关：从动作判断运动
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-motion-1-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-motion-1-2-0";

export default createContentPage(page, [runBehavior0]);
