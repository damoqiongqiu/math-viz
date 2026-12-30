/**
 * 普通区 · 扇形统计图
 * 学习内容：六年级扇形统计图互动课件：整体与部分、百分比、圆心角和统计图选择。
 * 页面章节：数量先除以总数，份额才进入圆里 / 百分比乘360°，就是扇区张开的角 / 选统计图，要看你想回答什么问题 / 三关：占比、角度、图表选择
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-059";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-059-0";

export default createContentPage(page, [runBehavior0]);
