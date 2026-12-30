/**
 * 游戏区 · KenKen 数学数独
 * 学习内容：思维训练营游戏“KenKen 数学数独”。
 * 页面章节：会算的数独
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-007";
import { run as runBehavior0 } from "../../content/behaviors/games/page-007-0";

export default createContentPage(page, [runBehavior0]);
