/**
 * 苏教版 · 分数加法和减法
 * 学习内容：异分母为什么不能直接加？格子不一样大——先通分变成一样大再合。
 * 页面章节：把两把分数尺切成相同小格 / 同分母时，小格已经一样大，可以直接合 / 三关：通分以后再计算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-frac-addsub";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-frac-addsub-0";

export default createContentPage(page, [runBehavior0]);
