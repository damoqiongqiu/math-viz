/**
 * 普通区 · 表内乘法（一）
 * 学习内容：二年级表内乘法一互动课件：用点阵理解几个几，掌握2到6的乘法口诀。
 * 页面章节：搭一块“几个几”的点阵 / 三关：从“几个几”到口诀
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-012";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-012-0";

export default createContentPage(page, [runBehavior0]);
