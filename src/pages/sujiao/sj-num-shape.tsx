/**
 * 苏教版 · 图形与算式
 * 学习内容：在拼拼填填、涂涂想想中发现图形和算式的联系。
 * 页面章节：每加下一个奇数，正方形就长大一层 / 三角形数和分数和，也能被图形照亮 / 数形结合不是装饰，而是一种推理方法 / 三关：从图形读出数列
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-num-shape";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-num-shape-0";

export default createContentPage(page, [runBehavior0]);
