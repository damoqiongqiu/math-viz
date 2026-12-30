/**
 * 普通区 · 分数除法
 * 学习内容：六年级分数除法互动课件：用倒数翻卡理解除以一个非零数等于乘它的倒数。
 * 页面章节：翻转除数卡片，生成它的倒数 / 先数“里面有几个”，再理解为什么乘倒数 / 三关：只翻除数，不翻被除数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-027";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-027-0";

export default createContentPage(page, [runBehavior0]);
