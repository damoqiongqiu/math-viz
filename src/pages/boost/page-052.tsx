/**
 * 拔高区 · 溶液与浓度
 * 学习内容：溶液与浓度互动专题：浓度计算、加水稀释和混合配液。
 * 页面章节：跟踪两种质量 / 调节配液参数 / 三道配液记录
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-052";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-052-0";

export default createContentPage(page, [runBehavior0]);
