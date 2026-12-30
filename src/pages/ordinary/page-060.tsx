/**
 * 普通区 · 时、分、秒
 * 学习内容：三年级时分秒互动课件：用时长轨道理解60秒等于1分、60分等于1时。
 * 页面章节：把总时长装进“60格”时间盒 / 秒针跑一圈，分针前进一小格 / 经过时间＝结束时刻－开始时刻 / 三关：估时长，做换算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-060";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-060-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-060-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
