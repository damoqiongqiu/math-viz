/**
 * 苏教版 · 分数乘法
 * 学习内容：3/4的2/3是多少？取一部分的一部分——面积一重叠就看出来了。
 * 页面章节：在双向网格中寻找重叠区域 / 三关：先约分可以让数字更小
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-frac-mul";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-frac-mul-0";

export default createContentPage(page, [runBehavior0]);
