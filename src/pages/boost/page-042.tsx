/**
 * 拔高区 · 平均数问题
 * 学习内容：小学数学平均数问题互动专题：基础平均、新增数据与两组合并加权平均。
 * 页面章节：平均数的三条总量路线 / 平均数调平台 / 三道平均数挑战 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-042";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-042-0";

export default createContentPage(page, [runBehavior0]);
