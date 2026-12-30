/**
 * 普通区 · 圆柱与圆锥
 * 学习内容：六年级圆柱与圆锥互动课件：侧面展开、表面积、体积填层与圆锥三次倒满。
 * 页面章节：圆柱侧面展开，长方形的长从哪里来？ / 底面积铺一层，高决定有多少层 / 等底等高，圆锥为什么只有圆柱的1/3？ / 三关：侧面积、圆柱体积、圆锥体积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-085";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-085-0";

export default createContentPage(page, [runBehavior0]);
