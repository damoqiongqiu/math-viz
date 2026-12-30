/**
 * 普通区 · 万以内加减法（二）
 * 学习内容：三年级万以内加减法二互动课件：在数位工位上理解三位数竖式的进位与退位。
 * 页面章节：把数字送进四列竖式工位 / 三关：对齐、重组、验算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-069";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-069-0";

export default createContentPage(page, [runBehavior0]);
