/**
 * 苏教版 · 简单的周期
 * 学习内容：红蓝红蓝……接下来是什么？找出重复的单元或每次变化的量。
 * 页面章节：把缺少的规律卡逐张补回去 / 三关：说出下一项
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-pattern";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-pattern-0";

export default createContentPage(page, [runBehavior0]);
