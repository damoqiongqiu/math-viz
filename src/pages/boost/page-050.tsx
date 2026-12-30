/**
 * 拔高区 · 取胜妙策
 * 学习内容：取胜妙策（巴什博弈/抢数游戏）互动专题：找安全位置——让剩余数是 (每次最多取数+1) 的倍数就必胜，用棋子对弈台看清必胜策略与先手第一步取法。
 * 页面章节：安全位置是怎么来的 / 拨动滑块，试出必胜一步 / 三道对弈题，练出手感
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-050";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-050-0";

export default createContentPage(page, [runBehavior0]);
