/**
 * 普通区 · 观察物体（一）
 * 学习内容：二年级观察物体一互动课件：从前面、上面和侧面观察积木组合。
 * 页面章节：先看清立体，再走到三个方向观察 / 三关：先定方向，再数轮廓
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-037";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-037-0";

export default createContentPage(page, [runBehavior0]);
