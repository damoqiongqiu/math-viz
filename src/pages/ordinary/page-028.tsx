/**
 * 普通区 · 分数的加法和减法
 * 学习内容：五年级分数加减法互动课件：用通分尺理解异分母分数先统一分数单位。
 * 页面章节：把两把分数尺切成相同小格 / 同分母时，小格已经一样大，可以直接合 / 三关：通分以后再计算
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-028";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-028-0";

export default createContentPage(page, [runBehavior0]);
