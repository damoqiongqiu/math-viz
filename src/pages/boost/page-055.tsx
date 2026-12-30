/**
 * 拔高区 · 竖式谜
 * 学习内容：小学数学竖式谜互动专题：从个位、进位和退位线索逐列推理，解决缺失数字与重复符号。
 * 页面章节：竖式侦探的三条办案顺序 / 竖式线索鉴定室 / 三份结案练习 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-055";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-055-0";

export default createContentPage(page, [runBehavior0]);
