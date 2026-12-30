/**
 * 苏教版 · 小数加法和减法
 * 学习内容：小数加减法要让小数点对齐，本质是相同数位对齐。
 * 页面章节：把两个小数放进同一数位板 / 给答案上保险：用加减互逆验算 / 三关：先对齐小数点
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-decimal-add-sub";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-decimal-add-sub-0";

export default createContentPage(page, [runBehavior0]);
