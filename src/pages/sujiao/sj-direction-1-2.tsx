/**
 * 苏教版 · 寻找“宝藏”
 * 学习内容：从东南西北扩展到八个方向，在图上描述位置和路线。
 * 页面章节：按路线指令把机器人送到星标 / 补全八个方向，再认清相对方向 / 三关：辨认地图方向
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-direction-1-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-direction-1-2-0";

export default createContentPage(page, [runBehavior0]);
