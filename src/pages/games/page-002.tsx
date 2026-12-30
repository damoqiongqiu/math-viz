/**
 * 游戏区 · 凑24点
 * 学习内容：思维训练营游戏“凑24点”，训练方向：数感训练。
 * 页面章节：用这些数，凑出来
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-002";
import { run as runBehavior0 } from "../../content/behaviors/games/page-002-0";

export default createContentPage(page, [runBehavior0]);
