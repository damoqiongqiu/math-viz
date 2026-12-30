/**
 * 拔高区 · 分类列举
 * 学习内容：分类列举互动专题：先定分类标准，再用表格、数对和金额方案有序列全所有可能。
 * 页面章节：枚举档案员的三步流程 / 分类列举档案柜 / 三道完整列举 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-017";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-017-0";

export default createContentPage(page, [runBehavior0]);
