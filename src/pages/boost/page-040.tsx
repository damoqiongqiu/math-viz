/**
 * 拔高区 · 年龄问题
 * 学习内容：年龄问题互动专题：年龄差不变、几年后成几倍、由差与倍求年龄，用时间轴看清岁月里差恒定。
 * 页面章节：差不变，是唯一的锚 / 拨动时间轴，看差怎么守住 / 三道年龄题，逐级加难
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-040";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-040-0";

export default createContentPage(page, [runBehavior0]);
