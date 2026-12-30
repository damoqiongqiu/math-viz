/**
 * 普通区 · 长方形和正方形
 * 学习内容：三年级长方形和正方形互动课件：改变长宽，观察边的性质和周长计算。
 * 页面章节：改变长和宽，看周长怎样变化 / 三关：先认边，再求一圈
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-089";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-089-0";

export default createContentPage(page, [runBehavior0]);
