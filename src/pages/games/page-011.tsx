/**
 * 游戏区 · 找规律
 * 学习内容：思维训练营游戏“找规律”，训练方向：接下来是哪个。
 * 页面章节：先试一种观察方法
 * 组件职责：渲染游戏外壳与操作区，并挂载 1 个行为模块提供出题、判题与操作逻辑。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/games/page-011";
import { run as runBehavior0 } from "../../content/behaviors/games/page-011-0";

export default createContentPage(page, [runBehavior0]);
