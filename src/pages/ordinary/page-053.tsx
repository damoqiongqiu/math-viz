/**
 * 普通区 · 认识时间
 * 学习内容：一年级认识时间互动课件：通过五分刻度钟面读取几时几分。
 * 页面章节：拨出一个“几时几分” / 认识一刻、半点和三刻 / 三关：数大格，读时刻
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-053";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-053-0";

export default createContentPage(page, [runBehavior0]);
