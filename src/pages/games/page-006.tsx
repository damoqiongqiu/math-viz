/**
 * 游戏区 · 数独
 * 学习内容：思维训练营游戏“数独”，训练方向：唯一解闯关。
 * 页面章节：每格只能有一个数
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-006";
import { run as runBehavior0 } from "../../content/behaviors/games/page-006-0";

export default createContentPage(page, [runBehavior0]);
