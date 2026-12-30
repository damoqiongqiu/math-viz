/**
 * 拔高区 · 比较长短
 * 学习内容：小学数学比较长短互动专题：对齐起点、统一单位测量、折线分段相加，建立可靠的长度比较方法。
 * 页面章节：让比较有同一把尺子 / 长度校准工作台 / 三题校准 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-005";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-005-0";

export default createContentPage(page, [runBehavior0]);
