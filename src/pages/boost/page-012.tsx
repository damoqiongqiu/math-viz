/**
 * 拔高区 · 等量代换
 * 学习内容：小学数学等量代换互动专题：用天平理解单个替换、分组代换和对应消去。
 * 页面章节：等量代换的三层路线 / 等量替换实验室 / 三道代换挑战 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-012";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-012-0";

export default createContentPage(page, [runBehavior0]);
