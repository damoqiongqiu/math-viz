/**
 * 苏教版 · 曹冲称象的故事
 * 学习内容：认识常用的质量单位，用“等量替换”称出大象有多重。
 * 页面章节：给物品配一组等重砝码 / 先掂一掂选单位，再看秤盘读质量 / 三关：选单位并完成换算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-gram-kg";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-gram-kg-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-gram-kg-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
