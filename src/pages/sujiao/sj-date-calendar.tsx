/**
 * 苏教版 · 一天的时间
 * 学习内容：认识 24 时记时法，计算经过的时间，合理安排一天。
 * 页面章节：把12个月送进正确的天数盒 / 平年闰年：普通年份看4，整百年份看400 / 24时计时法：下午钟点加12 / 三关：大小月与闰年
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-date-calendar";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-date-calendar-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-date-calendar-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
