/**
 * 苏教版 · 运算律
 * 学习内容：把乘法分配律拆开看：整体乘一个数，也能分开乘再相加。
 * 页面章节：让等号两边始终保持平衡 / 三关：寻找可以凑整的搭档
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-operation-laws";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-operation-laws-0";

export default createContentPage(page, [runBehavior0]);
