/**
 * 苏教版 · 我们的身高和体重
 * 学习内容：把投票和记录整理成条形图，一眼看出谁多谁少。
 * 页面章节：把10张喜欢的动物调查卡记入统计栏 / 记数方式可以换，统计表中的数量不变 / 三关：从统计结果中读信息
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-data-collect-6";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-data-collect-6-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-data-collect-6-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
