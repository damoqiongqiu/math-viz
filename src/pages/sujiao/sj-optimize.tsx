/**
 * 苏教版 · 制订旅游计划
 * 学习内容：用烙饼问题看怎样安排更省时间，让空闲尽量少。
 * 页面章节：安排三位顾客的服务顺序 / 沏茶问题：把准备工作藏进等待时间 / 烙饼不空锅，赛马巧换顺序 / 三关：比较不同优化策略
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-optimize";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-optimize-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-optimize-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
