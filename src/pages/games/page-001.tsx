/**
 * 游戏区 · 猜数字
 * 学习内容：思维训练营游戏“猜数字”，训练方向：范围缩小。
 * 页面章节：我心里有个数字
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-001";
import { run as runBehavior0 } from "../../content/behaviors/games/page-001-0";

export default createContentPage(page, [runBehavior0]);
