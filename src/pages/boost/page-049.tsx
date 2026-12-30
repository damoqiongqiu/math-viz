/**
 * 拔高区 · 切西瓜
 * 学习内容：小学数学切西瓜互动专题：区分平面切分、立体切分和重新叠放，观察每一刀新增的块数。
 * 页面章节：同样三刀，先分清三种题 / 西瓜切分实验室 / 三题开瓜 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-049";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-049-0";

export default createContentPage(page, [runBehavior0]);
