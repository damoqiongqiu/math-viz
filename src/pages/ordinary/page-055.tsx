/**
 * 普通区 · 认识图形（一）
 * 学习内容：一年级认识图形一互动课件：通过摸、滚、搭认识长方体、正方体、圆柱和球。
 * 页面章节：打开立体图形实验架 / 把生活物品按形状分一分 / 三关：根据特征猜图形
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-055";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-055-0";

export default createContentPage(page, [runBehavior0]);
