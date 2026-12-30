/**
 * 普通区 · 角的初步认识
 * 学习内容：二年级角的初步认识互动课件：转动角的一条边，比较锐角、直角和钝角。
 * 页面章节：转动角的活动边 / 三关：和直角比大小
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-042";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-042-0";

export default createContentPage(page, [runBehavior0]);
