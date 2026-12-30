/**
 * 苏教版 · 生活中的分段计费
 * 学习内容：调查水费、电费、出租车费等分段计费规则并计算。
 * 页面章节：沿表达式层级树从叶子算到根 / 三关：括号改变计算顺序
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-four-operations-4";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-four-operations-4-0";

export default createContentPage(page, [runBehavior0]);
