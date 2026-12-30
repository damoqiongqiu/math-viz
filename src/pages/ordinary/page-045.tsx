/**
 * 普通区 · 克和千克
 * 学习内容：二年级克和千克互动课件：用天平和砝码理解质量单位及1千克等于1000克。
 * 页面章节：给物品配一组等重砝码 / 先掂一掂选单位，再看秤盘读质量 / 三关：选单位并完成换算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-045";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-045-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-045-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
