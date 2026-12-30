/**
 * 普通区 · 鸡兔同笼
 * 学习内容：四年级鸡兔同笼互动课件：点击动物切换鸡兔，用腿数验证假设。
 * 页面章节：把 8 只鸡调成 22 条腿 / 另一条路：列表法一行一行试 / 三关：用替换法推回数量
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-039";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-039-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-039-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
