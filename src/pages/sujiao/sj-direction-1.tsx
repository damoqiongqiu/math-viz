/**
 * 苏教版 · 生活中的方向
 * 学习内容：在教室和生活中辨认东南西北，用方向词说清位置。
 * 页面章节：按路线指令把机器人送到星标 / 补全八个方向，再认清相对方向 / 三关：辨认地图方向
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-direction-1";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-direction-1-0";

export default createContentPage(page, [runBehavior0]);
