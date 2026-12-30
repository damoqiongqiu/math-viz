/**
 * 普通区 · 测量
 * 学习内容：三年级测量互动课件：在毫米、厘米、分米、米、千米单位阶梯上进行换算。
 * 页面章节：沿单位阶梯完成换算 / 长度之外，还要会走质量单位阶梯 / 三关：认方向，再写数值
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-015";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-015-0";

export default createContentPage(page, [runBehavior0]);
