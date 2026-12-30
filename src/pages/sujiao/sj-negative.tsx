/**
 * 苏教版 · 生活中的正数和负数
 * 学习内容：在温度、海拔和收支中认识正数和负数。
 * 页面章节：让标记点穿过数轴的0 / 温度、海拔和收支，都用0划分相反意义 / 三关：方向、距离与相反数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-negative";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-negative-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-negative-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
