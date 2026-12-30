/**
 * 拔高区 · 乘除巧算
 * 学习内容：小学数学乘除巧算互动专题：拆因数、配成整十整百、连续除法结合及小数同步扩大。
 * 页面章节：找到最合拍的因数零件 / 因数装配车间 / 三题装配 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-047";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-047-0";

export default createContentPage(page, [runBehavior0]);
