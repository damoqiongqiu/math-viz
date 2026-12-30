/**
 * 苏教版 · 钉子板上的多边形
 * 学习内容：在钉子板上围多边形，记录边上的钉子数和面积之间的关系。
 * 页面章节：把缺少的规律卡逐张补回去 / 三关：说出下一项
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-pattern-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-pattern-2-0";

export default createContentPage(page, [runBehavior0]);
