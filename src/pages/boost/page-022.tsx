/**
 * 拔高区 · 复杂工程问题
 * 学习内容：复杂工程问题互动专题：分阶段接力、效率变化和轮流施工。
 * 页面章节：先画时间轴，再算工程量 / 切换施工调度方案 / 三道调度挑战
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-022";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-022-0";

export default createContentPage(page, [runBehavior0]);
