/**
 * 苏教版 · 1~6的表内除法
 * 学习内容：除法从平均分里长出来：每几个一组，能分几组。
 * 页面章节：把小果子公平地装进篮子 / 用口诀求商，看见乘除互逆 / 三关：先找总数，再判断怎么分
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-division-1";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-division-1-0";

export default createContentPage(page, [runBehavior0]);
