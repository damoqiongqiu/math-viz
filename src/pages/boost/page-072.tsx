/**
 * 拔高区 · 正、反比例应用题
 * 学习内容：正反比例应用题互动专题：正比例 y/x=k 过原点直线，反比例 x·y=k 双曲线，先判断关系再列式。
 * 页面章节：先分轨，再列式 / 拨动滑块，看直线与曲线 / 三道应用题，先判断再列式
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-072";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-072-0";

export default createContentPage(page, [runBehavior0]);
