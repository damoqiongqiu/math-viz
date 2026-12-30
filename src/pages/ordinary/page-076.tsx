/**
 * 普通区 · 小数乘法
 * 学习内容：五年级小数乘法互动课件：先按整数乘法算，再按小数位数定位积的小数点。
 * 页面章节：用小数位计数器给积点小数点 / 用数轴和面积格子验证小数乘法 / 三关：整数积算准，小数点数准
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-076";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-076-0";

export default createContentPage(page, [runBehavior0]);
