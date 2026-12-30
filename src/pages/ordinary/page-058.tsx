/**
 * 普通区 · 三位数乘两位数
 * 学习内容：四年级三位数乘两位数互动课件：逐步生成两个部分积并合并。
 * 页面章节：逐层展开部分积竖式 / 把长方形切成两块，看懂两个部分积为什么相加 / 三关：注意整十部分的位置
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-058";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-058-0";

export default createContentPage(page, [runBehavior0]);
