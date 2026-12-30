/**
 * 拔高区 · 角度的计算
 * 学习内容：角度计算互动专题：平角补角、周角分割和三角形缺角。
 * 页面章节：先认出角度总量 / 调节已知角，实时求缺角 / 三次角度校准 / 角度题的检查顺序
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-035";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-035-0";

export default createContentPage(page, [runBehavior0]);
