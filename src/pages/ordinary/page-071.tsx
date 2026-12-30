/**
 * 普通区 · 万以内数的认识
 * 学习内容：二年级万以内数的认识互动课件：用千百十个数位仓理解数的组成、读写和位值。
 * 页面章节：向千、百、十、个数位仓放数字 / 从数的组成走向读写和比大小 / 三关：看数字，更要看位置
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-071";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-071-0";

export default createContentPage(page, [runBehavior0]);
