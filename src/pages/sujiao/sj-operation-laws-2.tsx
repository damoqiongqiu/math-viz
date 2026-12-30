/**
 * 苏教版 · 数与运算的再认识
 * 学习内容：把整数、小数、分数的运算联系起来，理解运算律的一致性。
 * 页面章节：让等号两边始终保持平衡 / 三关：寻找可以凑整的搭档
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-operation-laws-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-operation-laws-2-0";

export default createContentPage(page, [runBehavior0]);
