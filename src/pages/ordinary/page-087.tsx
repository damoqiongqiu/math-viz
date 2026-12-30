/**
 * 普通区 · 长度单位
 * 学习内容：二年级长度单位互动课件：从零刻度起量，理解厘米、米及端点相减。
 * 页面章节：把铅笔放到刻度尺上 / 把 1 米展开，看清里面的 100 厘米 / 三关：读端点、换单位、选尺度
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-087";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-087-0";

export default createContentPage(page, [runBehavior0]);
