/**
 * 拔高区 · 最短路线
 * 学习内容：小学数学最短路线互动专题：网格最少步数、最短路线计数和障碍绕行的标数法。
 * 页面章节：最短，意味着不走回头路 / 让路线数沿街口生长 / 三次路线规划 / 标数法为什么有效？
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-077";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-077-0";

export default createContentPage(page, [runBehavior0]);
