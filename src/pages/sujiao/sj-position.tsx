/**
 * 苏教版 · 生活中的位置
 * 学习内容：在教室和生活中分清上下、前后、左右。
 * 页面章节：摆一摆，位置就说清楚了 / 三关，先找参照物再回答
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-position";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-position-0";

export default createContentPage(page, [runBehavior0]);
