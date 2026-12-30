/**
 * 苏教版 · 表面涂色的正方体
 * 学习内容：展开成平面看表面积、用小方块填满看体积——公式是这么来的。
 * 页面章节：展开六个面，表面积就是外皮总和 / 一层有多少个，再看一共有几层 / 三关：特征、表面积、体积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-cuboid-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-cuboid-3-0";

export default createContentPage(page, [runBehavior0]);
