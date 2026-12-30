/**
 * 拔高区 · 倍数问题
 * 学习内容：拔高区专题“倍数问题”，核心内容：先找到一份，再搭出几倍高。
 * 页面章节：三种倍数问法 / 倍数积木实验台 / 三道倍数挑战 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-004";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-004-0";

export default createContentPage(page, [runBehavior0]);
