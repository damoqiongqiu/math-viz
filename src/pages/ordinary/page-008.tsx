/**
 * 普通区 · 倍的认识
 * 学习内容：二年级倍的认识互动课件：用单位带理解一个数的几倍、一个数是另一个数的几倍。
 * 页面章节：用单位带把“几倍”铺开 / 同一根倍数条，三种问法 / 三关：先圈标准量，再找倍数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-008";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-008-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-008-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
