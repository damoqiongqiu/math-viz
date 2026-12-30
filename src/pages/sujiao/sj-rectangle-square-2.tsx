/**
 * 苏教版 · 周长与面积的变化
 * 学习内容：拖动长和宽，沿着边围一圈，看周长公式怎么来。
 * 页面章节：改变长和宽，看周长怎样变化 / 三关：先认边，再求一圈
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-rectangle-square-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-rectangle-square-2-0";

export default createContentPage(page, [runBehavior0]);
