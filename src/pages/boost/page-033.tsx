/**
 * 拔高区 · 假设解题
 * 学习内容：小学数学假设法互动专题：鸡兔同笼与票价问题中的全体假设、差额修正。
 * 页面章节：假设法，不是在“瞎猜” / 拨动数据，看修正怎样发生 / 三题递进，把方法装进脑子 / 会讲，才是真的会
 * 组件职责：渲染专题课头、规则讲解、实验台与三关练习，并挂载 1 个行为模块恢复交互。
 */
import { createContentPage } from "../../components/content/createContentPage";
import { page } from "../../content/pages/boost/page-033";
import { run as runBehavior0 } from "../../content/behaviors/boost/page-033-0";

export default createContentPage(page, [runBehavior0]);
