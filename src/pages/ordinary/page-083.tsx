/**
 * 普通区 · 有余数的除法
 * 学习内容：二年级有余数的除法互动课件：用完整小组和余数围栏理解商、余数及余数必须小于除数。
 * 页面章节：把圆片装成尽可能多的完整组 / 三关：商和余数都要写完整
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-083";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-083-0";

export default createContentPage(page, [runBehavior0]);
