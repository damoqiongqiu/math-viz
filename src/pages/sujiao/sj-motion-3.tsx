/**
 * 苏教版 · 图案的还原
 * 学习内容：用平移、旋转和轴对称还原图案，记录还原过程。
 * 页面章节：在方格中转动点，坐标变化有轨迹 / 风车转了，什么变？什么始终不变？ / 三关：坐标与不变量
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-motion-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-motion-3-0";

export default createContentPage(page, [runBehavior0]);
