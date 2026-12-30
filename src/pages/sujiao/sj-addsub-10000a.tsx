/**
 * 苏教版 · 口算和估算
 * 学习内容：三位数加减先估算，再把相同数位对齐计算。
 * 页面章节：在开放数轴上分两步跳 / 三关：口算与估算各司其职
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-addsub-10000a";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-addsub-10000a-0";

export default createContentPage(page, [runBehavior0]);
