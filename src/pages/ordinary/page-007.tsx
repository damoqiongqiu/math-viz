/**
 * 普通区 · 百分数（二）
 * 学习内容：六年级百分数二互动课件：用百分格理解折扣、增长率和利率中的基数乘百分率。
 * 页面章节：在一百格中查看生活百分率 / 折扣、成数、税率、利率：四件事一个道理 / 三关：先判断百分率表示哪一部分
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-007";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-007-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-007-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
