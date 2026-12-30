/**
 * 苏教版 · 图形的初步认识（二）
 * 学习内容：平面图形从哪来？立体图形的一个面印下来——再用小图拼大图。
 * 页面章节：把五种平面图形放进分类盘 / 从立体图形拓印平面，再用小图拼大图 / 三关：从特征认图形
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-shapes-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-shapes-2-0";

export default createContentPage(page, [runBehavior0]);
