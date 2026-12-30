/**
 * 普通区 · 小数除法
 * 学习内容：五年级小数除法互动课件：被除数和除数同步移动小数点，把除数变成整数。
 * 页面章节：沿两条轨道同步移动小数点 / 移点之后，按整数除法列竖式 / 三关：先把除数变整数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-077";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-077-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-077-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
