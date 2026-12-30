/**
 * 普通区 · 观察物体（三）
 * 学习内容：五年级观察物体三互动课件：根据前视、侧视、上视搭建立体，并探索多种可能。
 * 页面章节：先看立体怎样搭，再从前面、右面和上面观察 / 同一组前视和上视，可能搭出不止一种立体 / 三关：先说方向，再读轮廓
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-036";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-036-0";

export default createContentPage(page, [runBehavior0]);
