/**
 * 苏教版 · 笔算加法和减法
 * 学习内容：连续进位和连续退位，本质仍是十进制交换。
 * 页面章节：把数字送进四列竖式工位 / 三关：对齐、重组、验算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-addsub-10000b";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-addsub-10000b-0";

export default createContentPage(page, [runBehavior0]);
