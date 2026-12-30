/**
 * 拔高区 · 图文算式
 * 学习内容：小学数学图文算式互动专题：从同图同数、最简算式到代入与消去，逐步破解图形代表的数。
 * 页面章节：破译图形密码的三条规矩 / 图形密码推理台 / 三题破案 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-060";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-060-0";

export default createContentPage(page, [runBehavior0]);
