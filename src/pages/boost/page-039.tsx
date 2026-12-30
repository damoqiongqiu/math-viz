/**
 * 拔高区 · 逻辑推理
 * 学习内容：小学数学逻辑推理互动专题：排序、真假话与对应关系中的线索整理和排除。
 * 页面章节：推理的目标：不是“像”，而是“只能” / 逐条拆封线索 / 三道推理挑战 / 案卷结论书写规范
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-039";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-039-0";

export default createContentPage(page, [runBehavior0]);
