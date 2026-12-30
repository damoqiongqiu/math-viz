/**
 * 拔高区 · 不规则物体体积
 * 学习内容：不规则物体体积互动实验：水面上升、量筒读数差和溢水法。
 * 页面章节：三种测量方式，本质相同 / 切换三种排水实验 / 三次实验记录 / 实验条件检查
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-006";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-006-0";

export default createContentPage(page, [runBehavior0]);
