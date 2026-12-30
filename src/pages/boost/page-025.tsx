/**
 * 拔高区 · 和倍问题
 * 学习内容：和倍问题互动专题：求两数、先求大数、三量和倍，用份数积木看清和÷总份数＝一份。
 * 页面章节：把小的量看成 1 份 / 拨动滑块，数份数积木 / 三道和倍题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-025";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-025-0";

export default createContentPage(page, [runBehavior0]);
