/**
 * 苏教版 · 可能性
 * 学习内容：一定、可能、不可能——摸球调数量，看可能性怎么变大变小。
 * 页面章节：预测“摸到蓝球”，再亲手摸 6 次 / 次数增多，实验频率会在理论可能性附近波动 / 三关：根据袋中组成判断
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-probability";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-probability-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-probability-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
