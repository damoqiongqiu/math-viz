/**
 * 普通区 · 万以内加减法（一）
 * 学习内容：三年级万以内加减法一互动课件：用整百整十跳跃数轴理解口算与估算。
 * 页面章节：在开放数轴上分两步跳 / 三关：口算与估算各司其职
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-070";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-070-0";

export default createContentPage(page, [runBehavior0]);
