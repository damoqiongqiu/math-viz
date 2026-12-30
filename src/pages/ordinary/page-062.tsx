/**
 * 普通区 · 数与形
 * 学习内容：六年级数与形互动课件：奇数和与正方形、三角形数、几何级数和数形结合。
 * 页面章节：每加下一个奇数，正方形就长大一层 / 三角形数和分数和，也能被图形照亮 / 数形结合不是装饰，而是一种推理方法 / 三关：从图形读出数列
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-062";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-062-0";

export default createContentPage(page, [runBehavior0]);
