/**
 * 普通区 · 除数是一位数的除法
 * 学习内容：三年级除数是一位数的除法互动课件：从高位起逐位除，理解余数接下一位。
 * 页面章节：启动逐位除法传送带 / 三关：从高位逐位完成
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-017";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-017-0";

export default createContentPage(page, [runBehavior0]);
