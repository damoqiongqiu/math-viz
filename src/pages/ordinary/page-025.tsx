/**
 * 普通区 · 分类与整理
 * 学习内容：一年级分类与整理互动课件：亲手按颜色或形状整理物品并统计数量。
 * 页面章节：把混在一起的图形送回分类盒 / 换个标准，象形统计图也会跟着变 / 三关：看标准，也看数量
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-025";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-025-0";

export default createContentPage(page, [runBehavior0]);
