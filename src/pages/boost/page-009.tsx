/**
 * 拔高区 · 重叠问题
 * 学习内容：小学数学重叠问题互动专题：集合重叠、队列两端计数和区间拼接中的重复部分。
 * 页面章节：先找出被数了两次的部分 / 重叠透视实验台 / 三道重叠挑战 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-009";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-009-0";

export default createContentPage(page, [runBehavior0]);
