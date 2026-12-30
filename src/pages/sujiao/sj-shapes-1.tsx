/**
 * 苏教版 · 图形的初步认识（一）
 * 学习内容：把物体按形状归类：长方体、正方体、圆柱、球。
 * 页面章节：打开立体图形实验架 / 把生活物品按形状分一分 / 三关：根据特征猜图形
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-shapes-1";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-shapes-1-0";

export default createContentPage(page, [runBehavior0]);
