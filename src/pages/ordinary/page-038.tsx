/**
 * 普通区 · 混合运算
 * 学习内容：二年级混合运算互动课件：用运算指挥灯理解先乘除后加减、同级从左往右。
 * 页面章节：让运算指挥灯选出下一步 / 把括号和同级运算补进顺序规则 / 三关：先圈出第一步
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-038";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-038-0";

export default createContentPage(page, [runBehavior0]);
