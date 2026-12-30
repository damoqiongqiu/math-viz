/**
 * 普通区 · 三角形
 * 学习内容：四年级三角形互动课件：选择三根小棒搭三角形，验证三边关系并分类。
 * 页面章节：选三根小棒搭一个三角形 / 形状会变，内角和始终是 180° / 底和高是一对，稳定性来自三边锁定 / 三关：三边、分类和内角和
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-057";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-057-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-057-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
