/**
 * 苏教版 · 1200有多大
 * 学习内容：从千位、百位、十位、个位看几千几百几十几。
 * 页面章节：向千、百、十、个数位仓放数字 / 从数的组成走向读写和比大小 / 三关：看数字，更要看位置
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-num-10000-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-num-10000-3-0";

export default createContentPage(page, [runBehavior0]);
