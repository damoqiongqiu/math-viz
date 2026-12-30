/**
 * 游戏区 · 选择训练
 * 学习内容：思维训练营游戏“选择训练”。
 * 页面章节：先从找规律热身 / 选择今天要练的思考动作 / 每道题先验证，再交给你
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-003";
import { run as runBehavior0 } from "../../content/behaviors/games/page-003-0";

export default createContentPage(page, [runBehavior0]);
