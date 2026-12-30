/**
 * 拔高区 · 工程问题
 * 学习内容：工程问题互动专题：工作效率、合作时间和剩余工程。
 * 页面章节：统一工程量为 1 / 调整两人的工作天数 / 三道工程进度题
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-023";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-023-0";

export default createContentPage(page, [runBehavior0]);
