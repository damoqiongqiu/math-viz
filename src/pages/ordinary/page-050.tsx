/**
 * 普通区 · 平行四边形和梯形
 * 学习内容：四年级平行四边形和梯形互动课件：直接选择边配对，判断平行边组数。
 * 页面章节：亲手点出图形中的平行边 / 边和角的性质，以及两种特殊梯形 / 同一条底上有无数条高，四边形家族层层包含 / 三关：按平行边组数判断
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-050";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-050-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-050-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
