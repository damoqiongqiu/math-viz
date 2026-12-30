/**
 * 普通区 · 平均数与条形统计图
 * 学习内容：四年级平均数互动课件：直接搬动数据单位，理解移多补少。
 * 页面章节：亲手把四根数据柱拉平 / 复式条形统计图：同一项目，两组并排比较 / 三关：算准平均数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-049";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-049-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-049-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
