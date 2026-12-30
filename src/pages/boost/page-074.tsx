/**
 * 拔高区 · 周期问题
 * 学习内容：周期问题互动专题：先找重复的一组（周期T），第N个用N÷T的余数定位——余r是第r个，余0是最后一个。
 * 页面章节：先找那重复的一组 / 拨动滑块，让灯串亮到第 N 个 / 三道周期题，都只问「第几个」
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-074";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-074-0";

export default createContentPage(page, [runBehavior0]);
