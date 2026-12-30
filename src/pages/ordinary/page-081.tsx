/**
 * 普通区 · 因数与倍数
 * 学习内容：五年级因数与倍数互动课件：因数对、倍数特征、质数合数和百数表。
 * 页面章节：把方块摆成长方形，因数对就出现了 / 倍数特征与质数，在百数表上显形 / 把四块知识连成一张关系网 / 三关：因数、倍数、质数不混淆
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/ordinary/page-081";
import { run as runBehavior0 } from "../../content/behaviors/ordinary/page-081-0";

export default createContentPage(page, [runBehavior0]);
