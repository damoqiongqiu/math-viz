/**
 * 苏教版 · 数量关系的分析（一）
 * 学习内容：倍不是多几个，而是几份同样多；把“1份”和“几倍”摆出来。
 * 页面章节：用单位带把“几倍”铺开 / 同一根倍数条，三种问法 / 三关：先圈标准量，再找倍数
 * 组件职责：渲染课头、实验台与三关练习，并挂载 2 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-times-meaning-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-times-meaning-2-0";
import { run as runBehavior1 } from "../../content/behaviors/sujiao/sj-times-meaning-2-1";

export default createContentPage(page, [runBehavior0, runBehavior1]);
