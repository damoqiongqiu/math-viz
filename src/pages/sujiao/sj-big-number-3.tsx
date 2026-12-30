/**
 * 苏教版 · 二进制的秘密
 * 学习内容：认识只用 0 和 1 的二进制，和十进制比一比。
 * 页面章节：把长数字送进四位分级机 / 三关：按级定位大数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-big-number-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-big-number-3-0";

export default createContentPage(page, [runBehavior0]);
