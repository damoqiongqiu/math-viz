/**
 * 拔高区 · 商业中的数学
 * 学习内容：商业中的数学互动专题：成本、售价、利润、加价与折扣的价签收银台。
 * 页面章节：一张价签上的四个数 / 价签收银台实验室 / 三道收银台练习
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-054";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-054-0";

export default createContentPage(page, [runBehavior0]);
