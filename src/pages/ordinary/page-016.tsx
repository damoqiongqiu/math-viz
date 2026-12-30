/**
 * 普通区 · 除数是两位数的除法
 * 学习内容：四年级除数是两位数的除法互动课件：用倍数试商尺理解估商、调商和余数。
 * 页面章节：在倍数试商尺上找最合适的一格 / 把试商放进竖式，亲手判断调大还是调小 / 三关：估商后必须乘回检查
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-016";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-016-0";

export default createContentPage(page, [runBehavior0]);
