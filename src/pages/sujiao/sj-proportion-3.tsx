/**
 * 苏教版 · 正比
 * 学习内容：两个比相等就是比例（交叉相乘）；正比例是直线、反比例是曲线。
 * 页面章节：交叉相乘：判断比例，也能解未知项 / 正比例看商，反比例看积 / 比例尺把真实世界缩进图纸 / 五条主线，把比例知识串起来 / 三关：解比例、辨关系、用比例尺
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-proportion-3";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-proportion-3-0";

export default createContentPage(page, [runBehavior0]);
