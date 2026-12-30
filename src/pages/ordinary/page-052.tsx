/**
 * 普通区 · 认识人民币
 * 学习内容：一年级认识人民币互动课件：通过收银托盘练习元角换算、凑钱和找零。
 * 页面章节：给商品凑出正好的钱 / 把元拆成角、把角拆成分，金额始终不变 / 三关：换算、合计与找零
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-052";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-052-0";

export default createContentPage(page, [runBehavior0]);
