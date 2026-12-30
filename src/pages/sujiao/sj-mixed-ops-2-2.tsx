/**
 * 苏教版 · 混合运算与数量关系（二）
 * 学习内容：有括号先算括号，没有括号先乘除后加减。
 * 页面章节：让运算指挥灯选出下一步 / 把括号和同级运算补进顺序规则 / 三关：先圈出第一步
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-mixed-ops-2-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-mixed-ops-2-2-0";

export default createContentPage(page, [runBehavior0]);
