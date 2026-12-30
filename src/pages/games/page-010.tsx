/**
 * 游戏区 · 一笔画
 * 学习内容：思维训练营游戏“一笔画”，训练方向：欧拉路径闯关。
 * 页面章节：这张图，能不能一笔画？
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-010";
import { run as runBehavior0 } from "../../content/behaviors/games/page-010-0";

export default createContentPage(page, [runBehavior0]);
