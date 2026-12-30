/**
 * 普通区 · 大数的认识
 * 学习内容：四年级大数的认识互动课件：每四位一级，认识个级、万级和亿级。
 * 页面章节：把长数字送进四位分级机 / 三关：按级定位大数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-022";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-022-0";

export default createContentPage(page, [runBehavior0]);
