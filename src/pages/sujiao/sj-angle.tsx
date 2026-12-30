/**
 * 苏教版 · 图形的初步认识（三）
 * 学习内容：认识角和各部分的名称，比较角的大小。
 * 页面章节：转动角的活动边 / 三关：和直角比大小
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-angle";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-angle-0";

export default createContentPage(page, [runBehavior0]);
