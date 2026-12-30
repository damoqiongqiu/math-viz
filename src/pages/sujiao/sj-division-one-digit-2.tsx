/**
 * 苏教版 · 两、三位数除以一位数
 * 学习内容：从最高位开始一位一位分，余数必须小于除数。
 * 页面章节：启动逐位除法传送带 / 三关：从高位逐位完成
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-division-one-digit-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-division-one-digit-2-0";

export default createContentPage(page, [runBehavior0]);
