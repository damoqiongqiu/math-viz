/**
 * 普通区 · 复式统计表
 * 学习内容：三年级复式统计表互动课件：把两组数据逐格填入同一张表并进行横向纵向比较。
 * 页面章节：把两个班的兴趣数据合进复式统计表 / 把两张单表合并，再用横纵合计检查 / 三关：横向纵向读表
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-032";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-032-0";

export default createContentPage(page, [runBehavior0]);
