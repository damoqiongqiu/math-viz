/**
 * 拔高区 · 移多补少
 * 学习内容：小学数学移多补少互动专题：用差的一半和平均数理解两堆、转移后与三堆均衡。
 * 页面章节：开闸前先看懂差怎样变化 / 均衡水闸实验场 / 三次均衡调度 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-065";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-065-0";

export default createContentPage(page, [runBehavior0]);
