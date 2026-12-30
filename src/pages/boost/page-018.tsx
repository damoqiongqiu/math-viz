/**
 * 拔高区 · 分类整理
 * 学习内容：小学数学分类整理互动专题：换一种标准重新分类，用记录表检查不重复、不遗漏。
 * 页面章节：先守住三条规矩 / 换个标准，重新排队 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-018";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-018-0";

export default createContentPage(page, [runBehavior0]);
