/**
 * 拔高区 · 方程问题
 * 学习内容：小学数学方程互动专题：设未知数、建立等量关系、等式两边同步变换并检验。
 * 页面章节：方程是“关系翻译器” / 拨动参数，看天平怎样恢复平衡 / 三道方程挑战 / 列方程时最值得检查的两件事
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-015";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-015-0";

export default createContentPage(page, [runBehavior0]);
