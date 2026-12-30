/**
 * 拔高区 · 等差求和
 * 学习内容：小学数学等差求和互动专题：用首尾配对、倒序叠加和奇数项中点理解等差数列求和。
 * 页面章节：搭桥前先核对三件事 / 首尾配对桥实验场 / 三座配对桥 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-011";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-011-0";

export default createContentPage(page, [runBehavior0]);
