/**
 * 苏教版 · 用字母表示数量关系（二）
 * 学习内容：把方程看成天平：两边一起加减、一起分，把 x 单独留下来。
 * 页面章节：从天平两边成对拿走砝码 / 乘法方程：把两边同时平均分 / 三关：让 x 单独留下
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-equation-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-equation-3-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-equation-3-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
