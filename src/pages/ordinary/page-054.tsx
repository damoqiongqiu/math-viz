/**
 * 普通区 · 认识图形（二）
 * 学习内容：一年级认识图形二互动课件：按边和角认识长方形、正方形、三角形、圆和平行四边形。
 * 页面章节：把五种平面图形放进分类盘 / 从立体图形拓印平面，再用小图拼大图 / 三关：从特征认图形
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-054";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-054-0";

export default createContentPage(page, [runBehavior0]);
