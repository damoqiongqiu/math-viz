/**
 * 苏教版 · 我们的“身体尺”
 * 学习内容：用尺子量一量，认识厘米有多长；1米=100厘米。
 * 页面章节：把铅笔放到刻度尺上 / 把 1 米展开，看清里面的 100 厘米 / 三关：读端点、换单位、选尺度
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-length-unit-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-length-unit-2-0";

export default createContentPage(page, [runBehavior0]);
