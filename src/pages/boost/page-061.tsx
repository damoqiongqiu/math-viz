/**
 * 拔高区 · 图形变换
 * 学习内容：图形变换互动专题：坐标网格中的平移、旋转和轴对称。
 * 页面章节：三种刚性变换 / 让三角形在坐标纸上运动 / 三次关键点变换 / 作图后的两步检验
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-061";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-061-0";

export default createContentPage(page, [runBehavior0]);
