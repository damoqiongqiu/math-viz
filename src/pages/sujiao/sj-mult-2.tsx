/**
 * 苏教版 · 7~9的表内乘法
 * 学习内容：接着点阵学 7、8、9 的口诀，再看整张九九乘法表的规律。
 * 页面章节：走一走 7、8、9 的口诀阶梯 / 从点阵走进九九乘法表 / 三关：用相邻口诀搭桥
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-mult-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-mult-2-0";

export default createContentPage(page, [runBehavior0]);
