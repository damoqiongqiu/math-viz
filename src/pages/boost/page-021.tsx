/**
 * 拔高区 · 较复杂的分数应用题
 * 学习内容：较复杂的分数应用题互动专题：单位1会切换，两三步连续取分率。一条会二次分割的条形，逐步高亮每一步以谁为单位1，看清连续分率相乘与增减型甲=乙×(1±几分之几)。
 * 页面章节：每一步先认准「单位1」 / 拖滑块，看单位1怎样二次分割 / 三道题，盯住每一步的单位1
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-021";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-021-0";

export default createContentPage(page, [runBehavior0]);
