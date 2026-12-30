/**
 * 苏教版 · 大数的运算
 * 学习内容：把两位数拆成个位和整十，分别乘，再把部分积合起来。
 * 页面章节：逐层展开部分积竖式 / 把长方形切成两块，看懂两个部分积为什么相加 / 三关：注意整十部分的位置
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-mult-3x2-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-mult-3x2-2-0";

export default createContentPage(page, [runBehavior0]);
