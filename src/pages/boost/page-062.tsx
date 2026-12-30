/**
 * 拔高区 · 数线段与巧数图形
 * 学习内容：小学数学图形计数互动专题：按长度数线段，按大小数正方形，用分层记录避免重复遗漏。
 * 页面章节：先定“这一轮数什么” / 分层计数实验 / 三题过关 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-062";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-062-0";

export default createContentPage(page, [runBehavior0]);
