/**
 * 拔高区 · 简单移位
 * 学习内容：简单移位互动专题：用座位轨道理解前后位置、移动格数以及插入删除造成的序号变化。
 * 页面章节：先分清谁动了、序号怎么变 / 座位移位轨道 / 三道位置变化 / 一句话带走
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-034";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-034-0";

export default createContentPage(page, [runBehavior0]);
