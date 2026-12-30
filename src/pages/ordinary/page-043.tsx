/**
 * 普通区 · 角的度量
 * 学习内容：四年级角的度量互动课件：在量角器刻度上选择角度，理解角的单位与分类。
 * 页面章节：在量角器弧线上读出角度 / 不只会量，还要亲手画一个指定角 / 三关：度数与角的分类
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-043";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-043-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-043-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
