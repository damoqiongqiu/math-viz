/**
 * 普通区 · 搭配（二）
 * 学习内容：三年级搭配二互动课件：用数字卡排列三位数，理解有顺序与无顺序问题。
 * 页面章节：用1、2、3组成所有不同三位数 / 三关：先判断顺序是否重要
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-020";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-020-0";

export default createContentPage(page, [runBehavior0]);
