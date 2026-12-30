/**
 * 游戏区 · 逻辑推理
 * 学习内容：思维训练营游戏“逻辑推理”，训练方向：排除法闯关。
 * 页面章节：读线索 / 做判断
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-005";
import { run as runBehavior0 } from "../../content/behaviors/games/page-005-0";

export default createContentPage(page, [runBehavior0]);
