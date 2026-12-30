/**
 * 拔高区 · 鸡兔同笼
 * 学习内容：鸡兔同笼互动专题：假设法、抬腿法和反求鸡兔数量。
 * 页面章节：三条通向答案的路 / 改变鸡兔数量，观察总腿数 / 三道同笼挑战
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-031";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-031-0";

export default createContentPage(page, [runBehavior0]);
