/**
 * 拔高区 · 填运算符号
 * 学习内容：小学数学填运算符号互动专题：根据目标数判断运算方向，系统试算加减乘除，并理解混合运算顺序。
 * 页面章节：把乱试变成有方向的搜索 / 算式信号调度台 / 三站符号通关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-059";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-059-0";

export default createContentPage(page, [runBehavior0]);
