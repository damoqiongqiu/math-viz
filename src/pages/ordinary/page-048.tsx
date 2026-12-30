/**
 * 普通区 · 年、月、日
 * 学习内容：三年级年月日互动课件：把12个月按天数分类，认识大月、小月和二月。
 * 页面章节：把12个月送进正确的天数盒 / 平年闰年：普通年份看4，整百年份看400 / 24时计时法：下午钟点加12 / 三关：大小月与闰年
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-048";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-048-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-048-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
