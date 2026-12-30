/**
 * 普通区 · 图形的运动（三）
 * 学习内容：五年级图形的运动（三）互动课件：旋转中心、方向、角度、坐标和不变量。
 * 页面章节：在方格中转动点，坐标变化有轨迹 / 风车转了，什么变？什么始终不变？ / 三关：坐标与不变量
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-066";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-066-0";

export default createContentPage(page, [runBehavior0]);
