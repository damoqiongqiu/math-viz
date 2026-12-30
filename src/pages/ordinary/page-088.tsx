/**
 * 普通区 · 长方体和正方体
 * 学习内容：五年级长方体和正方体互动课件：特征、展开图、表面积、体积与容积单位。
 * 页面章节：展开六个面，表面积就是外皮总和 / 一层有多少个，再看一共有几层 / 三关：特征、表面积、体积
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-088";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-088-0";

export default createContentPage(page, [runBehavior0]);
