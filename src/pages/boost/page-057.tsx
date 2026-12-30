/**
 * 拔高区 · 水管问题
 * 学习内容：水管问题互动专题：双管注水、进排水净效率和延时开管。
 * 页面章节：先确定水流方向 / 切换阀门组合 / 三道阀门挑战
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-057";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-057-0";

export default createContentPage(page, [runBehavior0]);
