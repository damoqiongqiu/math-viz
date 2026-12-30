/**
 * 苏教版 · 生活中的大数
 * 学习内容：同一个数字站在不同数位上，表示的大小完全不同。
 * 页面章节：把长数字送进四位分级机 / 三关：按级定位大数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-big-number-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-big-number-2-0";

export default createContentPage(page, [runBehavior0]);
