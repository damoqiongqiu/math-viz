/**
 * 苏教版 · 小数乘法（小数乘整数）
 * 学习内容：积的小数点点在哪？因数一共几位小数，积就几位——面积模型看明白。
 * 页面章节：用小数位计数器给积点小数点 / 用数轴和面积格子验证小数乘法 / 三关：整数积算准，小数点数准
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-dec-mul";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-dec-mul-0";

export default createContentPage(page, [runBehavior0]);
