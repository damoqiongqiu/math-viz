/**
 * 普通区 · 打电话
 * 学习内容：五年级打电话互动课件：电话树、翻倍增长、最少时间与策略比较。
 * 页面章节：点一分钟，电话树就多长一层 / 同一批人，两种策略差多少分钟？ / 三关：反推最少分钟
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-021";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-021-0";

export default createContentPage(page, [runBehavior0]);
