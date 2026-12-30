/**
 * 普通区 · 位置（数对）
 * 学习内容：五年级位置与数对互动课件：直接在坐标格中依次标出指定位置。
 * 页面章节：在方格中依次标出 A、B、C / 顺序不能反：两个数对指向不同座位 / 三关：读懂数对顺序
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-073";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-073-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-073-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
