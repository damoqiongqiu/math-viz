/**
 * 拔高区 · 定义新运算
 * 学习内容：小学数学定义新运算互动专题：把陌生符号翻译成题目规则，完成直接代入、嵌套运算和逆向求解。
 * 页面章节：规则编译器的三步流程 / 新运算规则编译台 / 三次规则编译 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-013";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-013-0";

export default createContentPage(page, [runBehavior0]);
