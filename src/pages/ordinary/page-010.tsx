/**
 * 普通区 · 比例
 * 学习内容：六年级比例互动课件：比例意义、交叉相乘、解比例、正反比例与比例尺。
 * 页面章节：交叉相乘：判断比例，也能解未知项 / 正比例看商，反比例看积 / 比例尺把真实世界缩进图纸 / 五条主线，把比例知识串起来 / 三关：解比例、辨关系、用比例尺
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-010";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-010-0";

export default createContentPage(page, [runBehavior0]);
