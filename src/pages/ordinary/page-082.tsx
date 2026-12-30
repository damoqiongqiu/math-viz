/**
 * 普通区 · 优化
 * 学习内容：四年级优化互动课件：尝试不同服务顺序，比较总等待时间并找到最优方案。
 * 页面章节：安排三位顾客的服务顺序 / 沏茶问题：把准备工作藏进等待时间 / 烙饼不空锅，赛马巧换顺序 / 三关：比较不同优化策略
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-082";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-082-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-082-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
