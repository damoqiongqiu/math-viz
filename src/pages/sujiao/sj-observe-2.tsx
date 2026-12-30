/**
 * 苏教版 · 观察物体（二）
 * 学习内容：同一堆小方块，从前面、上面、侧面看到的平面图形不同。
 * 页面章节：绕着真实立体，收集三个方向的投影 / 不同立体，也可能有完全相同的一个视图 / 三关：把立体信息压成平面
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-observe-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-observe-2-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-observe-2-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
