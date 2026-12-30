/**
 * 普通区 · 鸽巢问题
 * 学习内容：六年级鸽巢问题互动课件：亲手分配、尽量平均、保证数、反证法和生日问题。
 * 页面章节：随便你怎么放，总有一个抽屉挤 / 保证数不是平均数，而是向上取整 / 尽量平均与反证法，说的是同一件事 / 三关：算出逃不掉的保证数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-033";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-033-0";

export default createContentPage(page, [runBehavior0]);
