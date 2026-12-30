/**
 * 普通区 · 认识钟表
 * 学习内容：一年级认识钟表互动课件：拨动整时和半时，观察分针与时针同步变化，练习读写时间。
 * 页面章节：拨半小时，看两根针一起走 / 三关，长针短针都要看
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-056";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-056-0";

export default createContentPage(page, [runBehavior0]);
