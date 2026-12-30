/**
 * 拔高区 · 图解小学数学思维训练题
 * 学习内容：拔高区专题“图解小学数学思维训练题”，核心内容：拔高区：按能力闯关。
 * 页面章节：拔高区：按能力闯关
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-001";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-001-0";

export default createContentPage(page, [runBehavior0]);
