/**
 * 苏教版 · 两位数乘两位数
 * 学习内容：把两位数拆成整十和个位，分别乘再合起来。
 * 页面章节：拉伸一块两位数乘法面积图 / 把四块面积重新收进两行竖式 / 三关：两次乘，再相加
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-mult-two-digit";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-mult-two-digit-0";

export default createContentPage(page, [runBehavior0]);
