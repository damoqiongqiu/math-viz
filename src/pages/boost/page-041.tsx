/**
 * 拔高区 · 牛吃草问题
 * 学习内容：牛吃草问题互动专题：原有草量、每日生长量与牛群消耗速度。
 * 页面章节：把变化量和原有量分开 / 调节牧场库存与生长速度 / 三道牧场推理
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-041";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-041-0";

export default createContentPage(page, [runBehavior0]);
