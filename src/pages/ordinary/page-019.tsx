/**
 * 普通区 · 搭配
 * 学习内容：二年级搭配互动课件：逐一组合上装和下装，不重复不遗漏地找出所有搭配。
 * 页面章节：给三件上装配两件下装 / 三关：用乘法数搭配
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-019";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-019-0";

export default createContentPage(page, [runBehavior0]);
