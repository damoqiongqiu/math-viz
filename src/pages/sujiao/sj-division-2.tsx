/**
 * 苏教版 · 7~9的表内除法
 * 学习内容：用 7、8、9 的口诀反着想除法，乘除互相对应。
 * 页面章节：转动一个乘除法算式家族 / 点口诀对照表，再解决除法应用题 / 三关：给乘法家族补空位
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-division-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-division-2-0";

export default createContentPage(page, [runBehavior0]);
