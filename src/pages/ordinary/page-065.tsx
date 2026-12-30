/**
 * 普通区 · 图形的运动（二）
 * 学习内容：四年级图形运动互动课件：在方格纸上逐步平移和旋转图形。
 * 页面章节：补全轴对称图形：对应点离轴一样远 / 按动作卡把菱形送到目标格 / 三关：辨认运动特征
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-065";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-065-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-065-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
