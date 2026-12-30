/**
 * 普通区 · 表内乘法（二）
 * 学习内容：二年级表内乘法二互动课件：用口诀阶梯掌握7、8、9的乘法口诀。
 * 页面章节：走一走 7、8、9 的口诀阶梯 / 从点阵走进九九乘法表 / 三关：用相邻口诀搭桥
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-011";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-011-0";

export default createContentPage(page, [runBehavior0]);
