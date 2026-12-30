/**
 * 普通区 · 位置与方向（一）
 * 学习内容：三年级位置与方向互动课件：用东南西北方向键按路线移动机器人。
 * 页面章节：按路线指令把机器人送到星标 / 补全八个方向，再认清相对方向 / 三关：辨认地图方向
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-075";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-075-0";

export default createContentPage(page, [runBehavior0]);
