/**
 * 拔高区 · 搭配的学问
 * 学习内容：小学数学搭配问题互动专题：固定第一类选择、逐项连线、生成完整搭配清单，理解乘法原理。
 * 页面章节：让每个选择都“握一次手” / 搭配路线实验室 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-010";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-010-0";

export default createContentPage(page, [runBehavior0]);
