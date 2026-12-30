/**
 * 苏教版 · 度量衡的故事
 * 学习内容：在古诗文和故事里认识长度、质量、容量单位。
 * 页面章节：沿单位阶梯完成换算 / 长度之外，还要会走质量单位阶梯 / 三关：认方向，再写数值
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-measure-grade3-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-measure-grade3-2-0";

export default createContentPage(page, [runBehavior0]);
