/**
 * 拔高区 · 长方体与正方体表面积
 * 学习内容：长方体与正方体表面积互动专题：封闭包装、无盖容器和正方体展开计算。
 * 页面章节：先数面，再列式 / 改变包装尺寸与开口方式 / 三份包装订单 / 实际题目中的减面检查
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-008";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-008-0";

export default createContentPage(page, [runBehavior0]);
