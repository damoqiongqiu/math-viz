/**
 * 普通区 · 小数的初步认识
 * 学习内容：三年级小数初步认识互动课件：用十分格理解零点几就是十分之几。
 * 页面章节：给十分格逐格涂色 / 用钱和数轴看见 0.1 / 比大小和加减，都先数“几个0.1” / 三关：在分数、长度和小数之间转换
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-078";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-078-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-078-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
