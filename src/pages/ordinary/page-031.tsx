/**
 * 普通区 · 负数
 * 学习内容：六年级负数互动课件：在零点两侧数轴上理解正数、负数、相反数和大小比较。
 * 页面章节：让标记点穿过数轴的0 / 温度、海拔和收支，都用0划分相反意义 / 三关：方向、距离与相反数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-031";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-031-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-031-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
