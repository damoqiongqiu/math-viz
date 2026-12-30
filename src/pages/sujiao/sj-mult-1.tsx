/**
 * 苏教版 · 1~6的表内乘法
 * 学习内容：乘法就是几个几相加——点阵行×列，口诀是这么来的。
 * 页面章节：搭一块“几个几”的点阵 / 三关：从“几个几”到口诀
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-mult-1";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-mult-1-0";

export default createContentPage(page, [runBehavior0]);
