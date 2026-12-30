/**
 * 苏教版 · 两、三位数乘一位数
 * 学习内容：把多位数按百、十、个拆开，再分别乘一位数。
 * 页面章节：把多位数切成三段面积条 / 回到竖式，一位一位地乘并处理进位 / 三关：拆数位，再合部分积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-mult-one-digit-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-mult-one-digit-2-0";

export default createContentPage(page, [runBehavior0]);
