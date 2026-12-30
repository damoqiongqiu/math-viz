/**
 * 普通区 · 推理
 * 学习内容：二年级推理互动课件：根据线索在逻辑表中逐格排除，找到唯一对应关系。
 * 页面章节：在九宫逻辑表中找出三人的运动 / 三关：沿线索继续推理
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-068";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-068-0";

export default createContentPage(page, [runBehavior0]);
