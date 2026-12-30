/**
 * 普通区 · 条形统计图
 * 学习内容：四年级条形统计图互动课件：直接点击刻度搭出各类数据柱并比较数量。
 * 页面章节：按数据亲手搭起四根直条 / 数据变大时，让 1 格代表 2、5 或 10 / 三关：从柱高读取信息
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-064";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-064-0";
import { run as runBehavior1 } from "../../content/behaviors/ordinary/page-064-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
