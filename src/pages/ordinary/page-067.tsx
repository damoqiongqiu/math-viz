/**
 * 普通区 · 图形的运动（一）
 * 学习内容：二年级图形的运动一互动课件：比较轴对称、平移和旋转三种运动。
 * 页面章节：让同一块图形做三种运动 / 三关：从动作判断运动
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-067";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-067-0";

export default createContentPage(page, [runBehavior0]);
