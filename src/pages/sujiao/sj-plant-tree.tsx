/**
 * 苏教版 · 间隔排列
 * 学习内容：在画图和排列中发现一一间隔的规律。
 * 页面章节：同样4个间隔，四种情况摆出来 / 先用总长÷间距求间隔数 / 三关：条件只差一点，答案差一个1
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-plant-tree";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-plant-tree-0";

export default createContentPage(page, [runBehavior0]);
