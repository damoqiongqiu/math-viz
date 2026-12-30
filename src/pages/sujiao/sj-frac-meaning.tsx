/**
 * 苏教版 · 分数的意义和性质
 * 学习内容：分数就是除法；分子分母同乘同除大小不变——约分通分靠的就是它。
 * 页面章节：把同一段涂色切得更细 / 单位“1”、平均分与分数除法 / 真分数、假分数，以及约分和通分 / 三关：等值、约分与判断
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-frac-meaning";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-frac-meaning-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-frac-meaning-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
