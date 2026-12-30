/**
 * 普通区 · 表内除法（一）
 * 学习内容：二年级表内除法一互动课件：通过平均分理解除法的两种含义。
 * 页面章节：把小果子公平地装进篮子 / 用口诀求商，看见乘除互逆 / 三关：先找总数，再判断怎么分
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-014";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-014-0";

export default createContentPage(page, [runBehavior0]);
