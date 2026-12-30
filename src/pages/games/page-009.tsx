/**
 * 游戏区 · 推箱子
 * 学习内容：思维训练营游戏“推箱子”，训练方向：死角预判。
 * 页面章节：先判断落点，再推动箱子
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-009";
import { run as runBehavior0 } from "../../content/behaviors/games/page-009-0";

export default createContentPage(page, [runBehavior0]);
