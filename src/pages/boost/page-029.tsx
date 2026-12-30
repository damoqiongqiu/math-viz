/**
 * 拔高区 · 几和第几
 * 学习内容：小学数学几和第几互动专题：在队伍中区分总数量与位置，学会从不同方向确定第几个。
 * 页面章节：一字之差，问题不同 / 站到队伍里看一看 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-029";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-029-0";

export default createContentPage(page, [runBehavior0]);
