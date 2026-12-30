/**
 * 拔高区 · 按比例分配
 * 学习内容：按比例分配互动专题：把总量画成一条分份色带，总份数＝各比之和，每份＝总量÷总份数，某量＝每份×它的份数。
 * 页面章节：照着比，把色带切成份 / 拨动滑块，重新分段色带 / 三道按比例分配题
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-002";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-002-0";

export default createContentPage(page, [runBehavior0]);
