/**
 * 拔高区 · 流水行船问题
 * 学习内容：流水行船问题互动专题：顺水航行、逆水航行、往返求静水速，看清顺水＝船速＋水速、逆水＝船速−水速。
 * 页面章节：一条船，两个速度 / 拨动滑块，看水怎么帮或拖 / 三道行船题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-038";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-038-0";

export default createContentPage(page, [runBehavior0]);
