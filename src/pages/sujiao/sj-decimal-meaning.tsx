/**
 * 苏教版 · 小数的意义和性质
 * 学习内容：从个位、十分位、百分位看小数的数位和计数单位。
 * 页面章节：在数位显微镜中搭一个小数 / 百格看意义，末尾添0面积不变 / 逐位比大小，小数点搬家看倍数 / 三关：看位值，也看末尾0
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-decimal-meaning";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-decimal-meaning-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-decimal-meaning-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
