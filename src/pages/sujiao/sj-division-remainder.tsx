/**
 * 苏教版 · 有余数的除法
 * 学习内容：分不完会剩下余数，余数一定要比除数小。
 * 页面章节：把圆片装成尽可能多的完整组 / 三关：商和余数都要写完整
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-division-remainder";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-division-remainder-0";

export default createContentPage(page, [runBehavior0]);
