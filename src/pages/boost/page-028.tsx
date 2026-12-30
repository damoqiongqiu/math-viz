/**
 * 拔高区 · 还原问题
 * 学习内容：小学数学还原问题互动专题：从结果倒推，把运算顺序反过来并使用逆运算。
 * 页面章节：顺序倒过来，运算也反过来 / 让过程正放，再亲手倒放 / 三道倒推挑战 / 两个最常见的倒推错误
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-028";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-028-0";

export default createContentPage(page, [runBehavior0]);
