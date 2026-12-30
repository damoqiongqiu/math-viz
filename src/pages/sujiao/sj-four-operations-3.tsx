/**
 * 苏教版 · 混合运算和数量关系（三）
 * 学习内容：同样的数，括号和运算顺序一变，结果就可能不同。
 * 页面章节：沿表达式层级树从叶子算到根 / 三关：括号改变计算顺序
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-four-operations-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-four-operations-3-0";

export default createContentPage(page, [runBehavior0]);
