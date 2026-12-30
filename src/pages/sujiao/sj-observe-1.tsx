/**
 * 苏教版 · 观察物体（一）
 * 学习内容：同一个物体，从前面、上面、侧面看，形状不一样。
 * 页面章节：先看清立体，再走到三个方向观察 / 三关：先定方向，再数轮廓
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-observe-1";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-observe-1-0";

export default createContentPage(page, [runBehavior0]);
