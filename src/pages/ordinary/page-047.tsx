/**
 * 普通区 · 面积
 * 学习内容：三年级面积互动课件：逐格铺满长方形，理解面积单位和长乘宽。
 * 页面章节：逐格铺出指定长方形 / 面积铺里面，周长绕外面 / 面积单位是正方形，进率来自 10×10 / 三关：用长乘宽求面积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-047";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-047-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-047-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
