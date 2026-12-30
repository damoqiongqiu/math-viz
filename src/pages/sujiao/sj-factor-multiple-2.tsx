/**
 * 苏教版 · 和的奇偶性
 * 学习内容：探究几个数相加时和的奇偶性的规律。
 * 页面章节：把方块摆成长方形，因数对就出现了 / 倍数特征与质数，在百数表上显形 / 把四块知识连成一张关系网 / 三关：因数、倍数、质数不混淆
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-factor-multiple-2";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-factor-multiple-2-0";

export default createContentPage(page, [runBehavior0]);
