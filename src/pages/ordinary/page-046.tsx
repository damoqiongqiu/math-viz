/**
 * 普通区 · 两位数乘两位数
 * 学习内容：三年级两位数乘两位数互动课件：用四块面积模型理解两次部分积。
 * 页面章节：拉伸一块两位数乘法面积图 / 把四块面积重新收进两行竖式 / 三关：两次乘，再相加
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-046";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-046-0";

export default createContentPage(page, [runBehavior0]);
