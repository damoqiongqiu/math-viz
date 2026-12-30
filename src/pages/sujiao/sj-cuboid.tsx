/**
 * 苏教版 · 盒子的展开与折叠
 * 学习内容：把一个盒子拆开、展开、再折回去，认识立体图形的展开图。
 * 页面章节：展开六个面，表面积就是外皮总和 / 一层有多少个，再看一共有几层 / 三关：特征、表面积、体积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-cuboid";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-cuboid-0";

export default createContentPage(page, [runBehavior0]);
