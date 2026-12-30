/**
 * 拔高区 · 估算
 * 学习内容：小学数学估算互动专题：取接近的整十整百、判断数量级，并用误差雷达检查答案合理性。
 * 页面章节：数量级雷达的三次扫描 / 估算数量级雷达 / 三次雷达判断 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-024";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-024-0";

export default createContentPage(page, [runBehavior0]);
