/**
 * 苏教版 · 两、三位数除以两位数
 * 学习内容：先估商，再用商乘除数加余数检查，余数必须小于除数。
 * 页面章节：在倍数试商尺上找最合适的一格 / 把试商放进竖式，亲手判断调大还是调小 / 三关：估商后必须乘回检查
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-division-2digit";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-division-2digit-0";

export default createContentPage(page, [runBehavior0]);
