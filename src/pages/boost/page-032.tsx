/**
 * 拔高区 · 加法原理与乘法原理
 * 学习内容：加法原理与乘法原理互动专题：分步用搭配网格与路径树相乘，分类各类相加，学会判断分步还是分类。
 * 页面章节：先分清：分步，还是分类 / 拨动滑块，看网格与路径 / 三道题，认准分步与分类
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-032";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-032-0";

export default createContentPage(page, [runBehavior0]);
