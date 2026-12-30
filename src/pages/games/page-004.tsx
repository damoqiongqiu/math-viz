/**
 * 游戏区 · 方块计数
 * 学习内容：思维训练营游戏“方块计数”，训练方向：鼠标检视。
 * 页面章节：检视以后，一共几块？
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-004";
import { run as runBehavior0 } from "../../content/behaviors/games/page-004-0";

export default createContentPage(page, [runBehavior0]);
