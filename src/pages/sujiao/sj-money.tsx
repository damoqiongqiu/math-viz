/**
 * 苏教版 · 欢乐购物街
 * 学习内容：在模拟购物中认识人民币，学会付钱和找钱。
 * 页面章节：给商品凑出正好的钱 / 把元拆成角、把角拆成分，金额始终不变 / 三关：换算、合计与找零
 * 组件职责：渲染课头、实验台与三关练习，并挂载 1 个行为模块恢复直接操作与三关判题。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/sujiao/sj-money";
import { run as runBehavior0 } from "../../content/behaviors/sujiao/sj-money-0";

export default createContentPage(page, [runBehavior0]);
