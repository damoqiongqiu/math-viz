/**
 * 苏教版 · 圆柱和圆锥
 * 学习内容：圆柱侧面展开是长方形；圆锥体积是等底等高圆柱的1/3——灌3次正好满。
 * 页面章节：圆柱侧面展开，长方形的长从哪里来？ / 底面积铺一层，高决定有多少层 / 等底等高，圆锥为什么只有圆柱的1/3？ / 三关：侧面积、圆柱体积、圆锥体积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-cylinder-cone";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-cylinder-cone-0";

export default createContentPage(page, [runBehavior0]);
