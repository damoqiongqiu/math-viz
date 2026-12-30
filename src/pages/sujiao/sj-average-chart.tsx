/**
 * 苏教版 · 平均数
 * 学习内容：把条形图拉成一条平均线，看平均数怎样代表整体水平。
 * 页面章节：亲手把四根数据柱拉平 / 复式条形统计图：同一项目，两组并排比较 / 三关：算准平均数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-average-chart";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-average-chart-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-average-chart-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
