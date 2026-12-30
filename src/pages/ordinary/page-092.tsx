/**
 * 普通区 · 植树问题
 * 学习内容：五年级植树问题互动课件：比较两端种、一端种、两端不种和封闭路线。
 * 页面章节：同样4个间隔，四种情况摆出来 / 先用总长÷间距求间隔数 / 三关：条件只差一点，答案差一个1
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-092";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-092-0";

export default createContentPage(page, [runBehavior0]);
