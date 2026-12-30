/**
 * 拔高区 · 圆与扇形面积
 * 学习内容：圆与扇形面积互动专题：整圆、扇形和圆环面积。
 * 页面章节：面积看覆盖范围，不是边界长度 / 调整半径与切片角度 / 三次面积切片 / 两个最容易混淆的平方
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-068";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-068-0";

export default createContentPage(page, [runBehavior0]);
