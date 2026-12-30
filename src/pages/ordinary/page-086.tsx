/**
 * 普通区 · 运算定律
 * 学习内容：四年级运算定律互动课件：用平衡模型理解交换律、结合律和乘法分配律。
 * 页面章节：让等号两边始终保持平衡 / 三关：寻找可以凑整的搭档
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-086";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-086-0";

export default createContentPage(page, [runBehavior0]);
