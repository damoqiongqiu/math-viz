/**
 * 拔高区 · 加减巧算
 * 学习内容：小学数学加减巧算互动专题：通过凑整、同增同减、配对与小数凑整理解运算中的不变量。
 * 页面章节：巧算不是改答案，是改外形 / 数字改造实验室 / 三题提速 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-048";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-048-0";

export default createContentPage(page, [runBehavior0]);
