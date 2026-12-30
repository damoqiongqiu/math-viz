/**
 * 拔高区 · 找规律
 * 学习内容：小学数学找规律互动专题：观察相邻变化、隔项双轨与图形循环，并用回代检查规律。
 * 页面章节：规律观察所的三只抽屉 / 规律标本观察台 / 三份规律鉴定 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-071";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-071-0";

export default createContentPage(page, [runBehavior0]);
